# 切出要用的段落 → a/mo.json。每格 26 個數字（見 KEYS），15 格／秒
import numpy as np,json,base64; from bvh import upper
C={ # 名字:(檔,起,迄,循環)
'talkA':('19_08',1.0,6.2,1),'talkB':('19_08',5.6,10.4,1),'talkC':('19_08',10.2,17.0,1),'talkD':('18_09',0,1.9,1),
'angA':('18_10',1.0,6.6,1),'angB':('18_10',9.6,14.2,1),'angC':('19_10',.7,4.0,1),'angD':('19_10',5.4,8.6,1),'angE':('19_11',1.0,6.2,1),'angF':('19_11',8.6,12.6,1),'angG':('18_11',6.6,11.6,1),
'pound':('22_21',.1,3.1,0),'pound2':('23_21',.2,1.9,0),
'lauA':('13_14',5.6,11.4,1),'lauB':('13_15',5.8,12.2,1),'lauC':('13_16',.1,7.0,1),'lauD':('14_17',.9,7.6,1),'lauE':('14_19',13.6,22.6,1),'lauF':('79_70',1.0,5.2,0),'lauG':('80_44',.8,6.9,1),
'sip':('13_09',1.0,5.2,0),'gulp':('13_09',5.4,8.8,0),'chug':('79_33',1.9,4.6,0),'chug2':('80_29',2.6,8.2,0),
'soup':('79_42',.5,6.0,1),'soup2':('80_33',2.4,12.8,1),'dine':('79_12',1.4,7.2,1),'eat':('80_24',2.2,14.0,1),
'cryA':('79_72',.7,7.2,1),'cryB':('80_45',2.0,12.0,1),'phone':('79_36',1.4,3.1,0),'shrug':('141_21',.35,1.6,0),'wave':('141_16',.15,1.7,1),'gasp':('120_15',4.8,9.4,0),'shock':('120_16',4.5,9.0,0),
}
KEYS='e0x e0y e0z w0x w0y w0z f0x f0y f0z e1x e1y e1z w1x w1y w1z f1x f1y f1z u0 u1 lx lz tw hy hp hr'.split()
FPS=15; O={}; cache={}
for n,(f,a,b,lp) in C.items():
    if f not in cache: cache[f]=upper(f,30)
    o,fps=cache[f]; N=len(o['s0']); T=np.arange(a,b,1/FPS)*fps; T=T[T<N-1]
    g=lambda v:np.stack([np.interp(T,np.arange(N),v[:,i]) for i in range(v.shape[1])],1)
    rest0=np.median(o['s0'][:,1]);rest1=np.median(o['s1'][:,1]); m=g(o['m']); mm=np.median(o['m'],0); h=g(o['h'])
    h[:,0]-=np.median(h[:,0])*.75; h[:,1]-=np.median(o['h'][:,1]); h[:,2]-=np.median(h[:,2])*.6
    A=np.concatenate([g(o['e0']),g(o['w0']),g(o['f0'])*30,g(o['e1']),g(o['w1']),g(o['f1'])*30,g(o['s0'])[:,1:2]-rest0,g(o['s1'])[:,1:2]-rest1,(m[:,0:1]-mm[0]),(m[:,2:3]-mm[2]),g(o['tw'])*30,h*30],1)
    O[n]=dict(n=len(A),l=lp,d=base64.b64encode((np.clip(A,-300,300)*100).round().astype('<i2').tobytes()).decode())
    print(n,len(A),'手最高',round(max(A[:,4].max(),A[:,13].max())),'頭低',np.degrees(h[:,1].max()).round(),np.degrees(h[:,1].min()).round(),'傾',A[:,20].min().round(),A[:,20].max().round())
json.dump(dict(fps=FPS,k=KEYS,c=O),open('/home/claude/g/a/mo.json','w')); import os; print(os.path.getsize('/home/claude/g/a/mo.json')//1000,'KB')
