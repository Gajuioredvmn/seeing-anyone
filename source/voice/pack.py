# 挑最好的一次、修頭尾、統一音量、嘴型；依關卡合成 mp3
import sys,json,os,subprocess,re,numpy as np,soundfile as sf; sys.path.insert(0,'/home/claude/g/voice'); import vt,align,loud,snap
from collections import defaultdict
O='/home/claude/vo/out/'; J=json.load(open(O+'log.json')); W=defaultdict(list); V={}; miss=[]; bad=[]; SR=32000
ME={'gu_l0m0','gu_l0r0'}
def grp(x):
    i,w=x['id'],x['who']
    m=re.search(r'\.(?:s|h|c)_(\w+)\.',i)
    if m: return m.group(1)
    if i.startswith('me.toast'): return 'bo'
    if re.match(r'(gu|bo|shen|duo|po|san)\.help',i): return 'all'
    if i in ME or i.startswith('me.'): return 'me'
    if i.startswith('x_') or re.match(r'(op|gu|bo|shen|duo|po|san|all|ma|ba|end)\d?\.\d',i): return 'st'
    m=re.match(r'(gu|bo|shen|duo|po|san|all)_',i)
    if m: return m.group(1)
    if re.match(r'(ma_|mine|fin_|dad)',i) or i.startswith('ma.'): return 'home'
    b=i.split('.')[0]; return {'jie':'shen'}.get(b,b)
FORCE=json.load(open('/home/claude/g/voice/force.json')) if os.path.exists('/home/claude/g/voice/force.json') else {}
RATE={'nar':1}
from redo_ex import EXC
FF=defaultdict(list)
for x in vt.lines():
    for s_,v in J.get(x['id'],{}).items():
        if v.get('t')==x['text'] and v['f0']>0 and (x['who'] not in ('gu','po','shen') or int(s_)>=1000): FF[x['who']].append(v['f0'])
MM={w:float(np.median(f)) for w,f in FF.items()}
for x in vt.lines():
    R={s:v for s,v in J.get(x['id'],{}).items() if v.get('t')==x['text'] and os.path.exists(f"{O}{x['id']}_{s}.wav")}
    if x['who'] in ('gu','po','shen'): R={k_:v_ for k_,v_ in R.items() if int(k_)>=1000}
    FM=x['who'] in ('gu','po','shen','ma','wang')
    if not R: miss.append(x['id']); continue
    n=len(vt.py(x['text'])) or 1
    def sc(s): v=R[s]; cps=n/max(.2,v['dur']); r_=v['f0']/MM[x['who']] if v['f0'] else 0; return ((1.5 if v['m']>v['f'] and v['m']>.004 else 0)+(.7 if v['c']>.35 and v['c']>3*v['f'] else 0) if FM and 'm' in v else 0)+(max(0,v['dur']-1.3)*2+max(0,len(v['h'])-8)*.3 if x['id'].startswith('san.hurt') else 0)+max(0,.62-r_)*4+max(0,r_-1.55)*2.5+ (0 if v['ok'] else 1.2)+(0 if x['id'] in EXC else v['per']*(4 if n>4 else 1.5))+max(0,cps-8.2)*.5+max(0,2-cps)*.6
    s=FORCE.get(x['id']); s=s if s in R else min(R,key=sc); W[grp(x)].append((x,s,n))
    if x['id'] not in EXC and R[s]['per']>(.2 if n>4 else .5): bad.append((x['id'],x['text'],R[s]['h'],R[s]['per'],R[s]['dur']))
tot=0
for w,L in W.items():
    Y=[];p=0
    for x,s,n in L:
        y,sr=sf.read(f"{O}{x['id']}_{s}.wav",dtype='float32'); y=y if y.ndim==1 else y.mean(1); m=vt.meas(y,sr); a=max(0,int((m['on']-.05)*sr)); b=min(len(y),int((m['off']+.07)*sr)); y=snap.snap(y[a:b],sr,x)
        r=n/max(.2,len(y)/sr); at=1.0; lo={'po':2.9,'ba':2.2,'gong':2.6,'ma':3.0,'bo':3.0}.get(x['who'],3.5)
        if n>4 and r<lo: at=min(1.2,lo/r)
        if r>7.4 and n>3: at=max(.86,7.4/r)
        at*=1 if y is None or re.search('哽咽|落寞|真心|內心|溫柔|獨白|感動|慢慢',x['tone']) else snap.FAST.get(x['who'],1); at=min(at,1.25)
        sf.write('/tmp/pk.wav',y,sr); out=subprocess.run(f'ffmpeg -v error -i /tmp/pk.wav -af "highpass=f=70,atempo={at:.3f}" -ar {SR} -ac 1 -f f32le -',shell=True,capture_output=True).stdout; y=np.frombuffer(out,'f4').copy()
        y=loud.voc(y,SR,x['who'],bool(re.search('小聲|輕聲|氣音|悄悄',x['tone'])))
        k=min(200,len(y)//4); y[:k]*=np.linspace(0,1,k); y[-k*4:]*=np.linspace(1,0,k*4)
        hh=SR//30; E=[np.sqrt((y[i:i+hh]**2).mean()) for i in range(0,len(y),hh)]; pk=np.percentile(E,92)+1e-6; q=''.join(chr(48+int(min(9,v/pk*8+.3))) for v in E)
        V[x['id']]=dict(w=x['who'],f=w,s=round(p/SR,3),d=round(len(y)/SR,3),e=q,c=align.onsets(y,SR,x['text'])); gap=np.zeros(int(SR*.12),'f4'); Y+=[y,gap]; p+=len(y)+len(gap)
    Y=np.concatenate(Y); sf.write('/tmp/pk2.wav',Y,SR); f=f'/home/claude/g/a/v_{w}.mp3'; subprocess.run(f'ffmpeg -v error -y -i /tmp/pk2.wav -ac 1 -b:a 56k {f}',shell=True); tot+=os.path.getsize(f); print(w,len(L),'句',round(len(Y)/SR),'秒',os.path.getsize(f)//1000,'KB')
json.dump(V,open('/home/claude/g/a/voice.json','w'),separators=(',',':')); print('缺',len(miss),'總',tot//1000,'KB'); print('可疑',len(bad)); [print(' ',*b) for b in bad]
