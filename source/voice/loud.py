# 人聲處理：手機喇叭放不出低頻，低沉的聲音聽起來就小聲。把每個人咬字的那一段補到一樣亮，再壓平、拉到一樣響
import numpy as np
from scipy.signal import butter,sosfilt,lfilter
def bq(kind,f,g,Q,sr):
    A=10**(g/40); w=2*np.pi*f/sr; a=np.sin(w)/2/Q; c=np.cos(w)
    if kind=='peak': b=[1+a*A,-2*c,1-a*A]; d=[1+a/A,-2*c,1-a/A]
    else: s=2*np.sqrt(A)*a; b=[A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)]; d=[(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s]
    return np.array(b)/d[0],np.array(d)/d[0]
def act(y,sr):
    h=int(sr*.02); n=max(1,len(y)//h); e=np.sqrt((y[:n*h].reshape(n,h)**2).mean(1)+1e-12); return e,e>e.max()*.16
def lv(y,sr,m=None):
    e,a=act(y,sr); a=a if m is None else m[:len(e)]; return 10*np.log10((e[a]**2).mean()+1e-12)
def phone(y,sr): return sosfilt(butter(3,[420,6500],'band',fs=sr,output='sos'),y)
def pres(y,sr): return sosfilt(butter(2,[1300,4600],'band',fs=sr,output='sos'),y)
def comp(y,sr,th=-20,ra=3.2):
    e=np.abs(y); at,rl=np.exp(-1/(sr*.003)),np.exp(-1/(sr*.07)); h=16; n=len(y)//h+1; p=np.pad(e,(0,n*h-len(e))).reshape(n,h).max(1); g=np.zeros(n); v=0; at,rl=at**h,rl**h
    for i,x in enumerate(p): v=x+(v-x)*(at if x>v else rl); g[i]=v
    d=20*np.log10(g+1e-6); k=np.where(d>th,(th-d)*(1-1/ra),0); return y*10**(np.interp(np.arange(len(y)),np.arange(n)*h+h/2,k)/20)
def voc(y,sr,who,quiet=False):
    y=np.asarray(y,'f8'); low={'me':115,'bo':95,'ba':95,'san':100,'jie':110}.get(who,150); y=sosfilt(butter(2,low,'high',fs=sr,output='sos'),y); _,m=act(y,sr)
    if m.sum()<2: return y.astype('f4')
    want={'me':-9.5,'bo':-11.5,'ba':-12,'ma':-11,'jie':-11}.get(who,-10.5)
    for _ in range(3):
        d=want-(lv(pres(y,sr),sr,m)-lv(y,sr,m))
        if d<.5: break
        d=min(d,7); b,a=bq('peak',2500,d,.7,sr); y=lfilter(b,a,y); b,a=bq('peak',320,-min(3,d*.35),.8,sr); y=lfilter(b,a,y)
    y=y*10**((-17-lv(y,sr,m))/20); y=comp(y,sr)
    t=(-20.5 if quiet else -17)+(1.2 if who=='me' else 0); y=y*10**((t-lv(phone(y,sr),sr,m))/20)
    return np.where(np.abs(y)>.72,np.sign(y)*(.72+.26*np.tanh((np.abs(y)-.72)/.26)),y).astype('f4')
