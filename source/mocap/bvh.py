# CMU 真人動作捕捉（BVH）→ 上半身關節位置。座標：以兩肩中點為原點，x 往畫面右，y 往上，z 往鏡頭；1 單位約 1 公分
import numpy as np,glob,os
D='/tmp/mocap/cmu-mocap/data/'
def rot(a,ax):
    c,s=np.cos(a),np.sin(a);o=np.zeros_like(a);i=np.ones_like(a)
    M={'X':[[i,o,o],[o,c,-s],[o,s,c]],'Y':[[c,o,s],[o,i,o],[-s,o,c]],'Z':[[c,-s,o],[s,c,o],[o,o,i]]}[ax]
    return np.stack([np.stack(r,-1) for r in M],-2)
def load(name):
    f=glob.glob(f'{D}**/{name}.bvh',recursive=True)[0]; L=open(f,errors='ignore').read().split('\n'); J=[];st=[];i=0;n=0
    while not L[i].startswith('MOTION'):
        t=L[i].split()
        if t and t[0] in('ROOT','JOINT'): J.append(dict(n=t[1],p=st[-1] if st else -1,ch=[])); cur=len(J)-1
        elif t and t[0]=='End': J.append(dict(n=J[st[-1]]['n']+'_e',p=st[-1],ch=[])); cur=len(J)-1
        elif t and t[0]=='{': st.append(cur)
        elif t and t[0]=='}': st.pop()
        elif t and t[0]=='OFFSET': J[cur]['o']=np.array(list(map(float,t[1:4])))
        elif t and t[0]=='CHANNELS': J[cur]['ch']=[(c,n+k) for k,c in enumerate(t[2:])]; n+=int(t[1])
        i+=1
    ft=float(L[i+2].split()[-1]); A=np.array([list(map(float,l.split())) for l in L[i+3:] if l.strip()]); A=A[1:]
    P={};R={}
    for k,j in enumerate(J):
        r=np.tile(np.eye(3),(len(A),1,1)); o=np.tile(j.get('o',np.zeros(3)),(len(A),1))
        for c,q in j['ch']:
            if c.endswith('position'): o[:,'XYZ'.index(c[0])]+=A[:,q]
            else: r=r@rot(np.radians(A[:,q]),c[0])
        if j['p']<0: P[k]=o;R[k]=r
        else: P[k]=P[j['p']]+np.einsum('nij,nj->ni',R[j['p']],o); R[k]=R[j['p']]@r
    N={j['n']:k for k,j in enumerate(J)}
    return {n:P[k] for n,k in N.items()},{n:R[k] for n,k in N.items()},ft
def smooth(x,w):
    w=max(1,int(w)|1); k=np.hanning(w+2)[1:-1]; k/=k.sum(); p=w//2; return np.apply_along_axis(lambda v:np.convolve(np.pad(v,p,'edge'),k,'valid'),0,x)
def upper(name,fps=20):
    P,R,ft=load(name); M=(P['LeftArm']+P['RightArm'])/2; H=P['Hips']; sh=P['LeftArm']-P['RightArm']; hp=P['LeftUpLeg']-P['RightUpLeg']
    f=np.arctan2(-(sh[:,2]*.6+hp[:,2]),(sh[:,0]*.6+hp[:,0])); f=np.unwrap(f); fs=smooth(f[:,None],2.2/ft)[:,0]  # 面向，慢慢轉的部分拿掉
    c,s=np.cos(-fs),np.sin(-fs)
    def loc(v): return np.stack([v[:,0]*c+v[:,2]*s,v[:,1],-v[:,0]*s+v[:,2]*c],-1)
    ua=np.linalg.norm(P['LeftForeArm']-P['LeftArm'],axis=1).mean()+np.linalg.norm(P['RightForeArm']-P['RightArm'],axis=1).mean(); k=59/ua
    o={}
    for n,S in(('0','Right'),('1','Left')):
        o['s'+n]=loc(P[S+'Arm']-M)*k; o['e'+n]=loc(P[S+'ForeArm']-P[S+'Arm'])*k; o['w'+n]=loc(P[S+'Hand']-P[S+'Arm'])*k; h=loc(P[S+'HandIndex1_e']-P[S+'Hand']); o['f'+n]=h/np.linalg.norm(h,axis=1,keepdims=True)
    o['m']=loc(M-H)*k; o['hd']=loc(P['Head_e']-M)*k
    F=np.einsum('nij->nij',R['Head']); fz=loc(F[:,:,2]); fx=loc(F[:,:,0])
    o['h']=np.stack([np.arctan2(fz[:,0],fz[:,2]),np.arcsin(np.clip(-fz[:,1],-1,1)),np.arctan2(fx[:,1],np.hypot(fx[:,0],fx[:,2]))],-1)  # 轉、低、歪
    o['tw']=(f-fs)[:,None]
    st=max(1,round(1/ft/fps)); return {q:smooth(v,.05/ft)[::st] for q,v in o.items()},1/ft/st
