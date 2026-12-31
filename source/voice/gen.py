import sys,os,time,json; sys.path.insert(0,'/home/claude/g/voice'); import vt,soundfile as sf
from importlib.machinery import SourceFileLoader as _S; cast=_S('gcast','/home/claude/g/voice/cast.py').load_module()
O='/home/claude/vo/out/'; os.makedirs(O,exist_ok=True); J=json.load(open(O+'log.json')) if os.path.exists(O+'log.json') else {}
N=int(sys.argv[1]) if len(sys.argv)>1 else 3; only=sys.argv[2].split(',') if len(sys.argv)>2 else None
def key(x): i=x['id']; return i
for rnd in range(N):
    L=vt.lines()
    for x0 in L:
        x=next((y for y in vt.lines() if y['id']==x0['id']),None)
        if not x: continue
        k=x['id']
        if only and x['who'] not in only and k not in only: continue
        R=J.setdefault(k,{}); lim=.12 if len(vt.py(x['text']))>4 else .3
        if any(v.get('t')==x['text'] and v['per']<=lim and v['ok'] for v in R.values()): continue
        s=str(101+rnd)
        if s in R and R[s].get('t')==x['text']: continue
        t0=time.time(); n=len(vt.py(x['text'])) or 2
        w,sr=vt.say(vt.spoken(f"({x['tone']}){x['text']}"),ref=cast.best(x['who']),seed=int(s),flow_steps=8,n=int(n*3.4+18)); f=f'{O}{k}_{s}.wav'; sf.write(f,w,sr)
        m=vt.meas(w,sr); h=vt.hear(w,sr); p=vt.per(x['text'],h[0]) if n>1 else 0; d=m['off']-m['on']; R[s]=dict(t=x['text'],per=round(p,2),dur=round(float(d),2),f0=float(m['f0']),h=h[0],ok=bool(d>.12*n and d<1.1*n+2.2 and m['off']<m['dur']-.02))
        json.dump(J,open(O+'log.json','w'),ensure_ascii=False); print(rnd,k,s,R[s]['per'],R[s]['dur'],R[s]['f0'],R[s]['ok'],h[0],round(time.time()-t0),flush=True)
print('done')
