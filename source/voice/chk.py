# 找出不像本人、太短、念錯的句子
import json,sys,numpy as np; sys.path.insert(0,'/home/claude/g/voice'); import vt
from collections import defaultdict
J=json.load(open('/home/claude/vo/out/log.json')); F=defaultdict(list); B=[]
for x in vt.lines():
    R=[(s,v) for s,v in J.get(x['id'],{}).items() if v.get('t')==x['text']]
    if not R: B.append((x['id'],'沒錄',x['text'])); continue
    F[x['who']].append((x,min(R,key=lambda r:r[1]['per']+(0 if r[1]['ok'] else 1))))
for w,L in F.items():
    f=np.array([r[1][1]['f0'] for r in L if r[1][1]['f0']>0]); m=np.median(f); print(w,len(L),'中位音高',round(m),'範圍',round(np.percentile(f,10)),round(np.percentile(f,90)))
    for x,(s,v) in L:
        n=len(vt.py(x['text'])) or 1; why=[]
        if v['f0'] and (v['f0']>m*1.75 or v['f0']<m*.56): why.append('音高%d'%v['f0'])
        if v['per']>(.21 if n>4 else .5): why.append('念錯')
        if v['dur']<.11*n: why.append('太短%.2f'%v['dur'])
        if why: B.append((x['id'],'、'.join(why),x['text'],v['h']))
print(len(B)); [print(' ',*b) for b in B]
json.dump([b[0] for b in B],open('/tmp/redo.json','w'))
