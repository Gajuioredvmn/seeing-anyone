import sys,os,time,json,numpy as np; sys.path.insert(0,'/home/claude/g/voice'); import vt,soundfile as sf
from importlib.machinery import SourceFileLoader as _S; cast=_S('gcast','/home/claude/g/voice/cast.py').load_module()
from sex import sex
FEM={'gu','po','shen','ma','wang'}; RE={'gu','po','shen'}
from collections import defaultdict
def use(x): return {s:v for s,v in J.get(x['id'],{}).items() if v.get('t')==x['text'] and (x['who'] not in RE or int(s)>=1000)}
O='/home/claude/vo/out/'; J=json.load(open(O+'log.json')); L={x['id']:x for x in vt.lines()}; N=int(sys.argv[1]); F=defaultdict(list)
for k,x in L.items():
    for v in use(x).values():
        if v['f0']>0: F[x['who']].append(v['f0'])
M={w:float(np.median(f)) for w,f in F.items()}; REF=json.load(open('/home/claude/vo/ref/fit2.json'))
for w in RE:
    if len(F[w])<12: M[w]=REF[w]['42']['f0']*1.1
EXC={'san.hurt.2','san.ok.0','san.kids.0','bo.hurt.0','gu.stuff.0','shen.stuff.0','gu.hurt.0','shen.hurt.0','bo.cheers.0','bo.hurt.1','duo.hurt.0','me.shout.0'}
TN=['','低沉，平穩，清楚','自然，清楚','慢慢說，咬字清楚']
def score(x,v):
    n=len(vt.py(x['text'])) or 1; r=v['f0']/M[x['who']] if v['f0'] else 0; p=0 if x['id'] in EXC else v['per']*(3 if n>4 else 1.2)
    if x['who'] in FEM and 'm' in v: p0=(1.5 if v['m']>v['f'] and v['m']>.004 else 0)+(.7 if v['c']>.35 and v['c']>3*v['f'] else 0)
    else: p0=0
    return p0+(max(0,v['dur']-1.3)*2+max(0,len(v['h'])-8)*.3 if x['id'].startswith('san.hurt') else 0)+p+(0 if v['ok'] else 1)+max(0,.62-r)*4+max(0,r-1.55)*2.5+max(0,.12*n-v['dur'])*3
def bad(x):
    R=list(use(x).values()); return not R or min(score(x,v) for v in R)>(.62 if len(vt.py(x['text']))>4 else .7)
T=sorted([x for x in L.values() if bad(x)],key=lambda x:'gu shen po'.find(x['who'])%99); print('要重錄',len(T),flush=True)
for r in range(N):
    for x in T:
        if not bad(x): continue
        s=str(int(sys.argv[2])+r); k=x['id']; n=len(vt.py(x['text'])) or 2; tone=('女聲，'+[x['tone'],'自然，清楚',x['tone'],'高亮，咬字清楚'][r%4]) if x['who'] in FEM else (TN[(r+1)%4] or x['tone'])
        w,sr=vt.say(vt.spoken(f"({tone}){x['text']}"),ref=cast.best(x['who']),seed=int(s),flow_steps=6,n=int(n*3.4+20)); sf.write(f'{O}{k}_{s}.wav',w,sr); m=vt.meas(w,sr); h=vt.hear(w,sr); p=vt.per(x['text'],h[0]) if n>1 else 0; d=m['off']-m['on']
        q=sex(w,sr); v=dict(t=x['text'],**q,per=round(p,2),dur=round(float(d),2),f0=float(m['f0']),h=h[0],ok=bool(d>.12*n and d<1.1*n+2.2 and m['off']<m['dur']-.02)); J.setdefault(k,{})[s]=v; json.dump(J,open(O+'log.json','w'),ensure_ascii=False); print(">>",r,k,round(score(x,v),2),v['per'],round(v['f0']),h[0][:20],v['m'],v['f'],v['c'],flush=True)
print('剩',[x['id'] for x in T if bad(x)])
