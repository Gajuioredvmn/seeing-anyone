# 每個字是在第幾秒唸出來的（字卡和字幕照這個跳出來，才會跟聲音對上）
import sys,re,json,numpy as np; sys.path.insert(0,'/home/claude/g/voice'); import vt
PUN=r'[^\u4e00-\u9fffA-Za-z0-9]'
def body(t): return re.sub(PUN,'',t)
def tok(w,sr):
    r=vt.asr(); s=r.create_stream(); x=vt.to16(w,sr); x=np.concatenate([np.zeros(4800,'float32'),x,np.zeros(4800,'float32')]); s.accept_waveform(16000,x); r.decode_stream(s); q=s.result
    o=[]
    for k,t in zip(q.tokens,q.timestamps):
        k=re.sub(PUN,'',k)
        for i,c in enumerate(k if re.match('[\u4e00-\u9fff]',k) else ([k] if k else [])): o.append((c,t-.3))
    return o
def P(c): return vt.soft(vt.py(c,False))[0] if re.match('[\u4e00-\u9fff]',c) else c.lower()
def env(w,sr):
    h=int(sr*.01); n=len(w)//h; e=np.sqrt((w[:n*h].reshape(n,h)**2).mean(1)+1e-9); return np.convolve(e,np.ones(3)/3,'same')
def onsets(w,sr,text,off=.0):
    B=body(vt.T2S(text)); n=len(B); D=len(w)/sr
    if not n: return []
    e=env(w,sr); on=np.where(e>max(.004,e.max()*.10))[0]; a,b=(on[0]*.01,on[-1]*.01) if len(on) else (0,D)
    H=tok(w,sr); A=[P(c) for c in B]; Z=[P(c[0]) for c in H]; m=len(Z)
    # 對齊：聽到的字和台詞的字，讀音一樣就配在一起
    S=np.zeros((n+1,m+1))
    for i in range(1,n+1):
        for j in range(1,m+1):
            q=1 if A[i-1]==Z[j-1] else (.45 if A[i-1][:1]==Z[j-1][:1] or A[i-1][-2:]==Z[j-1][-2:] else .1); S[i,j]=max(S[i-1,j],S[i,j-1],S[i-1,j-1]+q)
    T=[None]*n; i,j=n,m
    while i and j:
        q=1 if A[i-1]==Z[j-1] else (.45 if A[i-1][:1]==Z[j-1][:1] or A[i-1][-2:]==Z[j-1][-2:] else .1)
        if abs(S[i,j]-(S[i-1,j-1]+q))<1e-9:
            if q>=.45: T[i-1]=H[j-1][1]+off
            i-=1;j-=1
        elif S[i,j]==S[i-1,j]: i-=1
        else: j-=1
    T[0]=a if T[0] is None or T[0]<a+.35 else T[0]
    # 沒配到的：在前後兩個字中間平均分
    K=[i for i in range(n) if T[i] is not None]+[n]; TT=T+[max(b,(T[K[-2]] or 0)+.12)]
    for p,q in zip(K,K[1:]):
        for i in range(p+1,q): T[i]=TT[p]+(TT[q]-TT[p])*(i-p)/(q-p)
    for i in range(1,n): T[i]=max(T[i],T[i-1]+.03)
    # 前面是停頓的字：移到真的發出聲音的那一刻
    lo=max(.004,e.max()*.12)
    for i in range(1,n):
        k=int(T[i]*100)
        if 0<k<len(e) and e[k]<lo:
            q=k; M=25 if i<n-1 else 14
            while q<len(e)-7 and e[q:q+6].min()<lo and q<k+M: q+=1
            if q<k+M and (i==n-1 or q*.01<T[i+1]-.03): T[i]=q*.01
    return [round(100*float(min(D,max(0,t)))) for t in T]
if __name__=='__main__':
    import soundfile as sf,subprocess
    V=json.load(open('/home/claude/g/a/voice.json')); L={x['id']:x for x in vt.lines()}; C={}; off=[]
    W={}
    for f in sorted({v['f'] for v in V.values()}):
        r=subprocess.run(f'ffmpeg -v error -i /home/claude/g/a/v_{f}.mp3 -ar 32000 -ac 1 -f f32le -',shell=True,capture_output=True).stdout; W[f]=np.frombuffer(r,'f4')
    ids=sys.argv[1:] or [k for k in V if k in L]
    for k in ids:
        v=V[k]; y=W[v['f']][int(v['s']*32000):int((v['s']+v['d'])*32000)]; h=tok(y,32000); e=env(y,32000); on=np.where(e>e.max()*.1)[0][0]*.01
        if h: off.append(h[0][1]-on)
        C[k]=onsets(y,32000,L[k]['text'])
        if sys.argv[1:]: print(k,v['d'],L[k]['text'],[(a,round(b,2)) for a,b in h],'\n  ',C[k])
    
    if not sys.argv[1:]:
        for k in C: V[k]['c']=C[k]
        json.dump(V,open('/home/claude/g/a/voice.json','w'),separators=(',',':'))
    print('好了',len(C))
