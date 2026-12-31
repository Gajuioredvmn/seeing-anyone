# 音效：全部用算的，合成一條 mp3
import numpy as np,json,subprocess,os,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter
SR=44100; rng=np.random.default_rng(7); T=lambda d:np.arange(int(SR*d))/SR
def bp(x,a,b,o=2): return sosfilt(butter(o,[max(20,a),min(b,SR*.45)],'bandpass',fs=SR,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'lowpass',fs=SR,output='sos'),x)
def hp(x,a,o=2): return sosfilt(butter(o,a,'highpass',fs=SR,output='sos'),x)
def ad(t,a,d): return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)
nz=lambda n:rng.standard_normal(n)
def norm(x,g=.8): x=np.asarray(x,float); return x/(np.abs(x).max()+1e-9)*g
def mixat(L,d): 
    o=np.zeros(int(SR*d)); 
    for at,x in L: i=int(at*SR); n=min(len(x),len(o)-i); o[i:i+n]+=x[:n]
    return o
def sweep(d,f0,f1,k=1): t=T(d); f=f0*(f1/f0)**((t/d)**k); return np.sin(2*np.pi*np.cumsum(f)/SR)
def modal(d,F,D,A): t=T(d); return sum(a*np.sin(2*np.pi*f*t+i)*np.exp(-t/q) for i,(f,q,a) in enumerate(zip(F,D,A)))
def click(d=.02,f=3000,q=.004): t=T(d); return bp(nz(len(t)),f*.6,f*1.6)*np.exp(-t/q)
# 竹木牌相碰
def clack(f=1500,d=.12): t=T(d); return modal(d,[f,f*2.32,f*3.9,f*5.6],[.018,.011,.007,.004],[1,.6,.4,.25])+click(d,4500,.003)*.8
def drum(f=90,d=.5,n=.5): t=T(d); return np.sin(2*np.pi*(f*t+f*.9*.03*(1-np.exp(-t/.03))*1.6))*np.exp(-t/(d*.3))+lp(nz(len(t)),900)*np.exp(-t/.03)*n
def gongs(f=170,d=2.6): 
    t=T(d); r=[1,1.48,1.93,2.41,2.93,3.6,4.3,5.2,6.4]; return sum(np.sin(2*np.pi*f*q*t*(1+.004*np.exp(-t/.4))+i*1.3)*np.exp(-t/(1.3/(1+i*.35)))*(1/(1+i*.4))*np.minimum(1,t/(.002+i*.012)) for i,q in enumerate(r))+bp(nz(len(t)),2000,9000)*np.exp(-t/.25)*.25
def smack(d=.3,b=130,br=1): t=T(d); return drum(b,d,.4)*.9+hp(nz(len(t)),1200)*np.exp(-t/.012)*1.1*br+bp(nz(len(t)),500,2200)*np.exp(-t/.035)*.9
def cracker(): t=T(.09); return hp(nz(len(t)),700)*np.exp(-t/.008)*1.2+np.sin(2*np.pi*190*t)*np.exp(-t/.015)*.5
def pluck(f,d=.6): 
    n=int(SR/f); b=nz(n); y=np.zeros(int(SR*d)); y[:n]=b; a=np.zeros(n+2); a[0]=1; a[n]=-.498; a[n+1]=-.498; return lfilter([1],a,y)
def whoosh(d,a,b,q=.5): t=T(d); f=a*(b/a)**(t/d); x=nz(len(t)); o=np.zeros(len(t)); s1=s2=0
def wh(d,a,b): 
    t=T(d); n=8; o=np.zeros(len(t)); x=nz(len(t))
    for i in range(n): c=a*(b/a)**(i/(n-1)); w=np.exp(-((t/d-i/(n-1))*n*.7)**2); o+=bp(x,c*.7,c*1.4)*w
    return o*np.sin(np.pi*t/d)**.6
S={}
S['tok']=[clack(f,.09)*.8 for f in(1250,1420,1600)]
S['clack']=[mixat([(0,clack(1300)),(.028,clack(1650)*.8),(.06,clack(1450)*.6)],.2),mixat([(0,clack(1500)),(.03,clack(1250)*.8),(.055,clack(1800)*.6)],.2)]
S['pick']=[mixat([(0,clack(2300,.05)),(.03,clack(2600,.05)*.6)],.1)]
S['pop']=[mixat([(0,sweep(.07,300,1300)*ad(T(.07),.004,.03)),(.045,click(.05,2600,.006)*.7),(.05,sweep(.08,1200,500)*np.exp(-T(.08)/.02)*.5)],.16),mixat([(0,sweep(.06,360,1500)*ad(T(.06),.004,.03)),(.04,click(.05,2900,.006)*.7)],.14)]
S['bloop']=[sweep(.16,260,720,.6)*ad(T(.16),.01,.05)+sweep(.16,520,1400,.6)*ad(T(.16),.01,.03)*.3]
S['ding']=[modal(.7,[1318,1976,2637,3951],[.24,.18,.12,.07],[1,.7,.35,.2])]
S['god']=[mixat([(0,gongs(330,1.2)*.7),(.0,drum(80,.5)),(.08,modal(.7,[1568,2349,3136],[.3,.2,.12],[1,.6,.4])*.6),(.16,modal(.7,[2093,3136,4186],[.3,.2,.12],[1,.6,.4])*.6)],1.2)]
S['bad']=[mixat([(0,sweep(.12,230,170)*ad(T(.12),.005,.06)+.5*np.sign(sweep(.12,230,170))*ad(T(.12),.005,.05)),(.13,sweep(.18,180,120)*ad(T(.18),.005,.08)+.5*np.sign(sweep(.18,180,120))*ad(T(.18),.005,.06))],.34)]
S['self']=[mixat([(0,sweep(.5,520,130)*ad(T(.5),.01,.25)),(.5,smack(.25,80,.5))],.8)]
S['slash']=[wh(.17,7000,1500)*1.0,wh(.15,8000,1800)]
S['whoosh']=[wh(.26,500,2600)]
S['swipe']=[wh(.18,1200,4200)]
S['smack']=[smack(.28,140),smack(.28,120),smack(.26,160)]
S['smack2']=[mixat([(0,smack(.4,85,1.2)*1.2),(.0,gongs(240,.8)*.28),(.02,cracker()*.6)],.8),mixat([(0,smack(.4,95,1.2)*1.2),(.01,gongs(280,.7)*.25)],.7)]
S['crk']=[cracker(),cracker()*.9,cracker()]
S['crack']=[mixat([(i*.045+rng.random()*.03,cracker()*(.5+rng.random()*.6)) for i in range(16)]+[(0,drum(70,.4)*.8)],1.0)]
S['hurt']=[mixat([(0,smack(.3,75,.6)),(.02,sweep(.3,420,120)*ad(T(.3),.01,.12)*.6)],.4)]
S['stuff']=[mixat([(0,sweep(.12,700,180)*ad(T(.12),.004,.05)),(.09,lp(nz(int(SR*.12)),900)*np.exp(-T(.12)/.03)*1.2),(.18,sweep(.1,160,240)*ad(T(.1),.01,.05)*.6)],.32)]
S['gong']=[gongs(150,2.6)]
S['stamp']=[mixat([(0,drum(130,.2,.7)),(0,click(.06,1800,.01)*.8)],.24)]
S['slide']=[bp(nz(int(SR*.24)),500,2600)*np.sin(np.pi*T(.24)/.24)**1.2*.7]
S['card']=[mixat([(0,wh(.09,2200,5200)*.8),(.07,click(.05,2400,.008))],.14),mixat([(0,wh(.08,2600,5600)*.8),(.06,click(.05,2700,.008))],.13)]
S['spit']=[mixat([(0,click(.04,3600,.006)),(.0,wh(.09,3000,1200)*.7)],.11)]
S['swat']=[mixat([(0,clack(1900,.08)),(0,wh(.07,2000,5000)*.6)],.12)]
S['tick2']=[mixat([(0,smack(.14,190,.9)*.7)],.16)]; S['tick']=[clack(1900,.05)*.6]
S['creep']=[mixat([(i*.11,pluck(f,.2)*.6) for i,f in enumerate((196,185,175,165))],.7)]
S['nose']=[mixat([(0,sweep(.1,420,820)*ad(T(.1),.005,.05)),(.08,sweep(.16,820,340)*ad(T(.16),.005,.07))],.26)]
S['inhale']=[wh(.9,350,2600)*np.linspace(.2,1,int(SR*.9))]
S['wind']=[wh(1.4,1400,260)]
S['push']=[drum(150,.12,.6),drum(165,.12,.6)]
S['cheers']=[mixat([(0,modal(.8,[2217,3322,4980,6100],[.25,.18,.1,.06],[1,.7,.5,.3])),(.012,modal(.7,[2350,3520,5200],[.22,.15,.09],[.8,.5,.4]))],.85)]
def bub(f,d=.05): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+t/d*.55))/SR)*np.exp(-t/(d*.32))
S['pour']=[mixat([(rng.random()*.42,bub(520+rng.random()*900,.03+rng.random()*.03)*(.25+rng.random()*.5)) for _ in range(46)]+[(0,bp(nz(int(SR*.46)),900,3800)*.16*np.sin(np.pi*T(.46)/.46)**.5)],.5)]
S['gulp']=[mixat([(0,bub(170,.13)*1.0),(.09,bub(235,.11)*.8),(.0,lp(nz(int(SR*.16)),500)*np.exp(-T(.16)/.05)*.35)],.26),mixat([(0,bub(150,.13)),(.1,bub(215,.12)*.8),(.0,lp(nz(int(SR*.16)),460)*np.exp(-T(.16)/.05)*.35)],.27)]
S['bat']=[mixat([(0,smack(.16,210,.8)),(0,clack(900,.1))],.2)]
S['charge']=[sweep(.9,180,900)*np.linspace(.2,.8,int(SR*.9))*.6]
S['shout']=[mixat([(0,drum(60,.6)),(0,gongs(200,1.0)*.3)],1.0)]
S['string']=[pluck(330,.5),pluck(392,.5)]; S['tie']=[mixat([(0,pluck(147,.4)),(.07,pluck(139,.4))],.5)]
S['snip']=[mixat([(0,wh(.07,6000,2500)),(.03,pluck(587,.3)*.7)],.34)]
S['glitch']=[np.sign(np.sin(2*np.pi*np.repeat(rng.choice([220,440,880,1320,660],14),int(SR*.022))*np.arange(14*int(SR*.022))/SR))*.4]
S['scr']=[bp(nz(int(SR*.07)),2500,6500)*np.sin(np.pi*T(.07)/.07)*.6]
S['rip']=[bp(nz(int(SR*.2)),1500,8000)*(rng.random(int(SR*.2))>.6)*np.exp(-T(.2)/.09)]
S['ring']=[mixat([(i*.13,modal(.12,[1174,1760],[.08,.06],[1,.6])) for i in range(4)],.6)]
S['mute']=[sweep(.09,900,300)*ad(T(.09),.003,.04)]
S['bell']=[mixat([(0,modal(1.1,[880,1760,2640],[.5,.3,.15],[1,.4,.2])),(.42,modal(1.2,[698,1396,2094],[.6,.3,.15],[1,.4,.2]))],1.7)]
S['crowd']=[lp(sum(np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*T(1)))*(1+.01*np.sin(2*np.pi*(4+i)*T(1))))/SR)*(1+.6*np.sin(2*np.pi*3*T(1)+i)) for i,f in enumerate((150,190,225,290,340,170))),1500)*np.sin(np.pi*T(1))**.7]
S['balloon']=[mixat([(0,sweep(.35,240,620,.7)*ad(T(.35),.05,.3)),(0,bp(nz(int(SR*.35)),700,2000)*.25*np.sin(np.pi*T(.35)/.35))],.4)]
S['warm']=[mixat([(i*.09,modal(1.2,[f,f*2],[.5,.25],[1,.25])*.7) for i,f in enumerate((523,659,784,1046))],1.7)]
S['wipe']=[bp(nz(int(SR*.12)),1800,4200)*np.sin(np.pi*T(.12)/.12)*.5]
S['fog']=[wh(.7,600,1500)*.6]; S['puff']=[lp(nz(int(SR*.4)),1200)*np.exp(-T(.4)/.09)]
O=[];p=.05;J={};O.append(np.zeros(int(SR*.05)))
G=dict(ding=.4,god=.75,tok=.42,pick=.35,tick=.3,scr=.3,wipe=.3,slide=.4,card=.45,spit=.45,crk=.5,gong=.8,smack=.75,smack2=.95,crack=.85,warm=.42,crowd=.6,bell=.5,wind=.6,inhale=.5,charge=.35,string=.4,creep=.5,fog=.35,puff=.6,whoosh=.45,slash=.6,cheers=.5)
for k,L in S.items():
    J[k]=[]
    for x in L:
        x=norm(x,G.get(k,.6)); n=min(len(x)//4,int(.012*SR)); x[-n:]*=np.linspace(1,0,n); J[k].append([round(p,4),round(len(x)/SR,4)]); O+=[x,np.zeros(int(SR*.06))]; p+=len(x)/SR+int(SR*.06)/SR
sf.write('/tmp/sfx.wav',np.concatenate(O),SR); subprocess.run('ffmpeg -v error -y -i /tmp/sfx.wav -ac 1 -b:a 96k /home/claude/g/a/sfx.mp3',shell=True); json.dump(J,open('/home/claude/g/a/sfx.json','w')); print(len(J),'種',round(p,1),'秒',os.path.getsize('/home/claude/g/a/sfx.mp3')//1000,'KB')
