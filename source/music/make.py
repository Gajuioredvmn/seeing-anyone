# 配樂：懷舊爵士＋電梯音樂。寫成 MIDI，用 FluidR3 音源算出來，首尾相接可循環
import mido,subprocess,numpy as np,json,os,soundfile as sf,random,sys
SR=44100; SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'; OUT='/home/claude/g/a/'
NN={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
Q={'m7':(0,3,7,10),'m6':(0,3,7,9),'7':(0,4,7,10),'M7':(0,4,7,11),'m':(0,3,7),'':(0,4,7),'m7b5':(0,3,6,10),'7b9':(0,4,10,13),'6':(0,4,7,9),'mM7':(0,3,7,11),'dim':(0,3,6,9),'m9':(0,3,10,14)}
def ch(s):
    r=s[:2] if len(s)>1 and s[1]=='b' else s[:1]; return NN[r],Q[s[len(r):]]
class Song:
    def __init__(s,bpm,bars,bt=4,swing=0): s.bpm=bpm; s.bars=bars; s.bt=bt; s.sw=swing; s.ev=[]; s.pg={}; s.vol={}; s.pan={}; s.r=random.Random(5)
    def inst(s,c,p,vol=100,pan=64,rev=40): s.pg[c]=p; s.vol[c]=(vol,pan,rev)
    def n(s,c,t,d,p,v):
        if s.sw: 
            b=int(t); f=t-b
            if abs(f-.5)<.01: t=b+.5+s.sw
        s.ev.append((c,max(0,t+s.r.uniform(-.012,.012)),d,int(p),int(max(1,min(127,v+s.r.uniform(-6,6))))))
    def mel(s,c,t,txt,v=90,oct=0,leg=.92):
        # 'G4:1 -:.5 C5:1.5'
        for w in txt.split():
            a,d=w.split(':'); d=float(d)
            if a!='-': 
                o=int(a[-1]); p=NN[a[:-1]]+12*(o+1)+12*oct; s.n(c,t,d*leg,p,v)
            t+=d
        return t
    def walk(s,c,ch_,v=92,lo=28,hi=48):
        prev=None
        for i,(name,b0,L) in enumerate(ch_):
            r,q=ch(name); nr=ch(ch_[(i+1)%len(ch_)][0])[0]; rt=lo+((r-lo)%12)
            if prev is not None and rt+12<=hi and abs(rt+12-prev)<abs(rt-prev): rt+=12
            tones=[rt,rt+q[1],rt+q[2],rt+(q[3] if len(q)>3 else 12)]; seq=[]
            for k in range(int(L)): seq.append(tones[[0,2,1,3][k%4]] if k<L-1 or L<2 else None)
            tgt=lo+((nr-lo)%12); 
            if seq and seq[-1] is None: 
                base=seq[-2] if len(seq)>1 else rt; c1=min([tgt+12*o+d for o in(0,1) for d in(-1,1)],key=lambda x:abs(x-base)); seq[-1]=c1
            for k,p in enumerate(seq): s.n(c,b0+k,.9,p,v+(6 if k%2==0 else 0))
            prev=seq[-1] if seq else rt
    def comp(s,c,ch_,pat,v=62,lo=55,leg=.4):
        for name,b0,L in ch_:
            r,q=ch(name)
            for t,d in pat:
                if t<L: 
                    for iv in q[1:]+( (14,) if len(q)>3 else ()): p=lo+((r+iv-lo)%12); s.n(c,b0+t,d,p,v)
    def drums(s,pat,v=70,fill=8):
        for b in range(s.bars):
            for p,t,vv in pat: s.n(9,b*s.bt+t,.2,p,v*vv)
    def render(s,name,part='',only=None,gain=.7):
        m=mido.MidiFile(ticks_per_beat=480); tk=mido.MidiTrack(); m.tracks.append(tk); tk.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm))); E=[]
        for c,(v,pn,rv) in s.vol.items(): E+=[(0,0,mido.Message('program_change',channel=c,program=s.pg[c])),(0,1,mido.Message('control_change',channel=c,control=7,value=v)),(0,1,mido.Message('control_change',channel=c,control=10,value=pn)),(0,1,mido.Message('control_change',channel=c,control=91,value=rv))]
        L=s.bars*s.bt; tot=L*2+4
        for c,t,d,p,v in s.ev:
            if only is not None and c not in only: continue
            for o in(0,L):
                a=int((t+o)*480); E.append((a,3,mido.Message('note_on',channel=c,note=p,velocity=v))); E.append((int((t+o+d)*480),2,mido.Message('note_off',channel=c,note=p,velocity=0)))
        E.sort(key=lambda x:(x[0],x[1])); now=0
        for a,_,ms in E: tk.append(ms.copy(time=a-now)); now=a
        f=f'/tmp/{name}{part}.mid'; m.save(f); subprocess.run(f'fluidsynth -ni -q -g {gain} -R 1 -C 0 -r {SR} -F /tmp/{name}{part}.wav {SF} {f}',shell=True,capture_output=True)
        x,_=sf.read(f'/tmp/{name}{part}.wav',dtype='float32'); T=L*60/s.bpm; pre=.15; i=int((T-pre)*SR); j=int((2*T+.3)*SR); y=x[i:j]
        if len(y)<j-i: y=np.pad(y,((0,j-i-len(y)),(0,0)))
        return y,[round(pre,4),round(pre+T,5)]
ML={}
def save(name,parts,s,loud=-17,br='96k'):
    for k,(only,rel) in parts.items():
        y,lp=s.render(name,k,only); rms=np.sqrt((y**2).mean())+1e-9; g=10**((loud+rel)/20)/rms; y=np.tanh(y*g*1.0); n=name+('_'+k if k else ''); sf.write('/tmp/o.wav',y,SR); subprocess.run(f'ffmpeg -v error -y -i /tmp/o.wav -b:a {br} {OUT}m_{n}.mp3',shell=True); print(n,round(lp[1]-lp[0],1),os.path.getsize(f'{OUT}m_{n}.mp3')//1000,'KB')
    ML[name]=lp
def prog(txt,bt=4):
    o=[];b=0
    for bar in txt.split('|'):
        c=bar.split(); L=bt/len(c)
        for x in c: o.append((x,b,L)); b+=L
    return o

P5='咚咚鏘'
# 五個音的主題：有、對、象、了、沒（問句往上）；答句往下
ASK='E4:.5 A4:.5 G4:.5 E4:.5 A4:1'; ANS='A4:.5 G4:.5 E4:.5 D4:.5 C4:1'
def bass(s,c,C,pat,lo=33):
    for n,b,L in C:
        r,q=ch(n); rt=lo+((r-lo)%12)
        for t,iv,d in pat:
            if t<L: s.n(c,b+t,d,rt+(q[iv] if iv>=0 else 12) if iv>=0 else rt+12,100)
def gongs_(s,every=8,v=70):
    for b in range(0,s.bars*s.bt,every): s.n(9,b,.2,52,v)
def title():
    s=Song(118,16); s.inst(0,32,112,60,30); s.inst(1,15,92,40,60); s.inst(2,111,72,72,60); s.inst(3,116,100,64,50); s.inst(4,45,70,84,40); s.vol[9]=(92,64,40); s.pg[9]=0
    C=prog('C|C|F|G|C|Am|Dm|G|C|C|F|G|Am|F|G|C'); bass(s,0,C,[(0,0,.9),(1.5,2,.4),(2,-1,.8),(3,2,.8)])
    for n,b,L in C:
        r,q=ch(n)
        for i in range(8): s.n(1,b+i*.5,.4,60+((r+q[[0,2,1,2][i%4]]-60)%12)+(12 if i%4==1 else 0),66 if i%2 else 80)
        for t in (1,3):
            for iv in q[:3]: s.n(4,b+t,.25,60+((r+iv-60)%12),70)
    A_='E4:.5 A4:.5 G4:.5 E4:.5 A4:2 G4:.5 A4:.5 C5:.5 A4:.5 G4:2 A4:.5 C5:.5 D5:.5 C5:.5 A4:1 G4:1 E4:.5 G4:.5 E4:.5 D4:.5 D4:2 E4:.5 A4:.5 G4:.5 E4:.5 A4:1 C5:1 D5:.5 E5:.5 D5:.5 C5:.5 A4:2 A4:.5 G4:.5 E4:.5 D4:.5 E4:1 G4:1 D4:.5 E4:.5 G4:.5 A4:.5 G4:2'
    B_='E5:.5 D5:.5 C5:.5 D5:.5 E5:2 E5:.5 G5:.5 E5:.5 D5:.5 C5:2 A4:.5 C5:.5 D5:.5 C5:.5 F5:1 E5:1 D5:1 C5:.5 A4:.5 G4:2 E4:.5 A4:.5 G4:.5 E4:.5 A4:1 C5:1 D5:.5 C5:.5 A4:.5 G4:.5 A4:2 A4:.5 G4:.5 E4:.5 D4:.5 G4:1 B4:1 C5:3 -:1'
    s.mel(2,0,A_,84,0); s.mel(2,32,B_,88,0); s.mel(1,0,A_,60,1); 
    for b in range(16):
        for t,v in ((0,96),(.75,60),(1.5,76),(2,90),(3,80),(3.5,64)): s.n(3,b*4+t,.4,36 if t in(0,2) else 43,v)
        for t in (1,3): s.n(9,b*4+t,.2,54,60)
        for t in (0,.5,1,1.5,2,2.5,3,3.5): s.n(9,b*4+t,.1,76 if t%1==0 else 77,46)
    gongs_(s,16,82); s.n(9,28,.2,52,60); s.n(9,60,.2,52,60); save('title',{'':(None,0)},s,-17)
def table():
    s=Song(98,16,4,.1); s.inst(0,45,108,58,40); s.inst(1,107,84,78,60); s.inst(2,75,80,50,70); s.inst(3,15,60,30,60); s.vol[9]=(64,64,40); s.pg[9]=0
    C=prog('Am7|Dm7|G|C|FM7|Em7|Am7|G|Am7|Dm7|G|C|FM7|Dm7|Em7|Am7'); bass(s,0,C,[(0,0,.8),(1.5,2,.4),(2.5,2,.4),(3,-1,.7)],40)
    for n,b,L in C:
        r,q=ch(n)
        for i,t in enumerate((.5,1,2,2.5,3.5)): s.n(3,b+t,.4,60+((r+q[(i*2)%len(q)]-60)%12),56)
    s.mel(1,0,'A4:.5 C5:.5 A4:1 G4:.5 A4:1.5 D5:.5 C5:.5 A4:1 G4:.5 E4:1.5 G4:.5 A4:.5 B4:1 D5:1 B4:1 C5:2 G4:2 A4:.5 G4:.5 E4:1 C5:1 A4:1 G4:.5 E4:.5 D4:1 E4:2 A4:1 C5:.5 D5:.5 E5:2 D5:.5 B4:.5 G4:1 A4:2',80)
    s.mel(2,32,'E5:1 D5:.5 C5:.5 A4:2 F4:.5 A4:.5 D5:1 C5:.5 A4:1.5 G4:1 A4:.5 B4:.5 D5:2 E5:1 D5:.5 C5:.5 G4:2 A4:1 C5:1 E5:1 D5:.5 C5:.5 D5:1 A4:1 F4:1 A4:1 G4:.5 A4:.5 B4:1 E4:1 G4:1 A4:3 -:1',78)
    s.drums([(76,0,.7),(77,.5,.4),(77,1.5,.5),(76,2,.6),(77,3,.5),(77,3.5,.4),(42,1,.4),(42,3,.4)],58); save('table',{'':(None,0)},s,-19,'80k')
def gu():
    s=Song(134,16); s.inst(0,33,112,60,20); s.inst(1,15,96,44,50); s.inst(2,111,70,78,50); s.inst(3,71,82,60,50); s.inst(4,11,50,90,60); s.vol[9]=(98,64,30); s.pg[9]=0
    C=prog('Am|Am|Dm|E7|Am|F|Dm|E7|Am|C|Dm|G|F|Dm|E7|Am'); bass(s,0,C,[(0,0,.4),(.75,0,.2),(1.5,2,.4),(2,-1,.4),(2.75,2,.2),(3.5,2,.4)])
    G_='A4:.25 A4:.25 C5:.5 A4:.25 A4:.25 E5:.5 D5:.25 C5:.25 A4:.5 G4:.5 A4:.5 '
    s.mel(1,0,'E4:.5 A4:.5 G4:.5 E4:.5 A4:1 -:1 A4:.25 B4:.25 C5:.25 D5:.25 E5:.5 D5:.5 C5:.5 A4:.5 A4:1 D5:.5 F5:.5 E5:.5 D5:.5 A4:1 -:1 G4:.5 Ab4:.5 B4:.5 D5:.5 E5:1 -:1 E4:.5 A4:.5 G4:.5 E4:.5 A4:1 C5:1 A4:.25 C5:.25 F5:.5 E5:.5 C5:.5 A4:1 C5:1 D5:.5 C5:.5 A4:.5 F4:.5 D4:1 F4:1 E4:.5 Ab4:.5 B4:.5 D5:.5 E5:1 -:1',90,0)
    s.mel(2,32,'A4:.5 C5:.5 E5:1 E5:.25 D5:.25 C5:.5 A4:1 G4:.5 C5:.5 E5:1 E5:.25 D5:.25 C5:.5 G4:1 F4:.5 A4:.5 D5:1 D5:.25 C5:.25 A4:.5 F4:1 G4:.5 B4:.5 D5:1 G5:1 D5:1 C5:.5 A4:.5 F4:.5 A4:.5 C5:1 F5:1 E5:.5 D5:.5 C5:.5 A4:.5 D5:2 B4:.5 Ab4:.5 E4:.5 Ab4:.5 B4:1 D5:1 A4:.5 G4:.5 E4:.5 D4:.5 A4:1 -:1',82)
    for b in range(8): s.mel(3,b*8+4,'-:2.5 E5:.25 E5:.25 E5:.5 -:.5',70)
    for n,b,L in C:
        r,q=ch(n)
        for t in (.5,1.5,2.5,3.5):
            for iv in q[1:3]: s.n(4,b+t,.2,64+((r+iv-64)%12),60)
    s.drums([(36,0,1),(38,1,.8),(36,1.5,.6),(36,2,.9),(38,3,.85),(36,3.5,.5)]+[(76 if i%3 else 77,i*.5,.6) for i in range(8)]+[(42,i*.5+.25,.35) for i in range(8)],84); gongs_(s,16,78); save('gu',{'':(None,0)},s)
def bo():
    s=Song(96,16,4,.16); s.inst(0,58,100,60,30); s.inst(1,110,88,48,70); s.inst(2,70,84,76,40); s.inst(3,24,62,84,40); s.inst(4,116,100,64,50); s.vol[9]=(74,64,40); s.pg[9]=0
    C=prog('Am|Am|Dm|Am|F|Dm|E7|Am|Am|G|F|E7|Dm|Am|E7|Am')
    for n,b,L in C:
        r,q=ch(n); rt=33+((r-33)%12); s.n(0,b,.7,rt,96); s.n(0,b+2,.7,rt+7 if rt<40 else rt-5,86)
        for t in(1,3):
            for iv in q[:3]: s.n(3,b+t,.3,57+((r+iv-57)%12),66)
        s.n(4,b,.5,36,86); s.n(4,b+2.5,.3,43,60)
    s.mel(2,0,'A2:1 C3:.5 D3:.5 E3:2 E3:.5 D3:.5 C3:.5 A2:.5 A2:2 D3:1 F3:.5 E3:.5 D3:2 C3:.5 A2:.5 G2:.5 E2:.5 A2:2 F2:1 A2:.5 C3:.5 F3:2 E3:.5 D3:.5 A2:.5 F2:.5 D3:2 E2:1 Ab2:1 B2:1 D3:1 C3:.5 B2:.5 A2:3',94,1)
    s.mel(1,32,'E4:1 A4:1.5 G4:.5 E4:1 D4:.5 E4:.5 G4:1 B4:2 A4:1 C5:1 A4:.5 G4:.5 F4:1 E4:2 Ab4:1 B4:1 D5:1.5 C5:.5 A4:1 F4:1 E4:.5 G4:.5 A4:1 C5:2 B4:1 Ab4:.5 F4:.5 E4:2 A4:3 -:1',84)
    s.drums([(77,0,.7),(76,1,.5),(77,2,.7),(76,3,.5),(76,3.5,.4),(54,1,.4),(54,3,.4)],64); gongs_(s,32,80); save('bo',{'':(None,0)},s,-18)
def shen():
    s=Song(120,16); s.inst(0,43,104,58,40); s.inst(1,40,86,46,60); s.inst(2,46,80,80,60); s.inst(3,21,62,74,40); s.inst(4,15,66,30,50); s.vol[9]=(80,64,40); s.pg[9]=0
    C=prog('Dm|Dm|Gm|A7|Dm|Bb|Gm|A7|Dm|C|Bb|A7|Gm|Dm|A7|Dm'); bass(s,0,C,[(0,0,.6),(1.5,2,.3),(2,-1,.5),(3,2,.5)])
    for n,b,L in C:
        r,q=ch(n)
        for t in(0,1.5,2.5):
            for iv in q[:3]: s.n(3,b+t,.25,58+((r+iv-58)%12),70)
        for i in range(4): s.n(2,b+2+i*.25,.5,62+((r+q[i%3]-62)%12)+(12 if i>1 else 0),60)
    s.mel(1,0,'D5:1.5 E5:.25 F5:.25 E5:.5 D5:.5 A4:1 D5:.5 F5:.5 A5:1.5 G5:.5 F5:1 G5:1.5 F5:.25 E5:.25 D5:.5 Bb4:.5 G4:1 A4:.5 Db5:.5 E5:1 G5:.5 F5:.5 E5:1 F5:1.5 E5:.5 D5:1 A4:1 Bb4:.5 D5:.5 F5:1.5 E5:.5 D5:1 G4:.5 Bb4:.5 D5:1 F5:.5 E5:.5 D5:1 Db5:2 A4:1 -:1',84)
    s.mel(4,32,'A4:.5 D5:.5 F5:.5 D5:.5 A5:1 F5:1 G4:.5 C5:.5 E5:.5 C5:.5 G5:1 E5:1 F4:.5 Bb4:.5 D5:.5 Bb4:.5 F5:1 D5:1 E5:.5 G5:.5 Bb5:.5 A5:.5 G5:1 E5:1 D5:.5 Bb4:.5 G4:1 D5:1 G5:1 F5:.5 E5:.5 D5:1 A4:1 D5:1 E5:.5 Db5:.5 A4:1 G4:1 E4:1 D4:3 -:1',88,0)
    s.drums([(36,0,.9),(38,2,.5),(38,3,.7),(38,3.5,.5),(75,0,.6),(75,1.5,.6),(75,2.5,.5),(54,1,.4),(54,3,.4)],72); gongs_(s,32,64); save('shen',{'':(None,0)},s)
def duo():
    s=Song(152,16); s.inst(0,58,96,60,20); s.inst(1,13,96,46,40); s.inst(2,74,82,78,40); s.inst(3,10,72,88,50); s.inst(4,45,70,34,30); s.vol[9]=(92,64,30); s.pg[9]=0
    C=prog('C|C|F|G|C|Am|Dm|G|F|G|Em|Am|Dm|G|C|C')
    for n,b,L in C:
        r,q=ch(n); rt=36+(r%12); rt=rt if rt<44 else rt-12; s.n(0,b,.4,rt,100); s.n(0,b+2,.4,rt+7 if rt<40 else rt-5,90)
        for t in(1,3):
            for iv in q[:3]: s.n(4,b+t,.25,60+((r+iv-60)%12),74)
    s.mel(1,0,'E4:.5 A4:.5 G4:.5 E4:.5 G4:1 -:1 E4:.5 A4:.5 G4:.5 E4:.5 C5:1 -:1 A4:.5 C5:.5 A4:.5 F4:.5 A4:1 C5:1 B4:.5 D5:.5 B4:.5 G4:.5 D5:1 -:1 E5:.5 D5:.5 C5:.5 D5:.5 E5:1 G5:1 E5:.5 D5:.5 C5:.5 A4:.5 E4:1 A4:1 F4:.5 A4:.5 D5:.5 C5:.5 A4:1 F4:1 G4:.5 A4:.5 B4:.5 D5:.5 G4:1 -:1',92,1)
    s.mel(2,32,'C5:1 A4:.5 F4:.5 C5:1 A4:1 D5:1 B4:.5 G4:.5 D5:1 B4:1 E5:.5 D5:.5 B4:.5 G4:.5 E5:1 G5:1 E5:.5 C5:.5 A4:.5 C5:.5 E5:2 D5:.5 F5:.5 A5:.5 F5:.5 D5:1 A4:1 G4:.5 B4:.5 D5:.5 G5:.5 F5:1 D5:1 E5:.5 D5:.5 C5:.5 D5:.5 E5:1 G5:1 C5:1 G4:1 C5:1 -:1',86)
    s.mel(3,32,'F5:.5 A5:.5 -:3 G5:.5 B5:.5 -:3 E5:.5 G5:.5 -:3 A5:.5 C6:.5 -:3 D5:.5 F5:.5 -:3 G5:.5 B5:.5 -:3 C6:.5 G5:.5 E5:.5 G5:.5 C6:1 -:3',70)
    s.drums([(36,0,1),(38,1,.7),(36,2,.9),(38,3,.7),(38,3.5,.5),(56,0,.35),(56,2,.3)]+[(42,i*.5,.5) for i in range(8)],80); save('duo',{'':(None,0)},s)
def po():
    s=Song(112,16,4,.06); s.inst(0,32,112,58,30); s.inst(1,21,86,46,50); s.inst(2,111,66,76,60); s.inst(3,26,64,86,40); s.inst(4,16,46,40,50); s.vol[9]=(90,64,40); s.pg[9]=0
    C=prog('Em|Em|Am|B7|Em|C|Am|B7|Em|D|C|B7|Am|Em|B7|Em'); bass(s,0,C,[(0,0,.6),(1.5,2,.3),(2,2,.5),(3,-1,.5)])
    for n,b,L in C:
        r,q=ch(n)
        for t in(.5,1,2.5,3): 
            for iv in q[:3]: s.n(3,b+t,.2,59+((r+iv-59)%12),70)
    s.comp(4,C,[(0,3.7)],44,57,.95)
    s.mel(1,0,'B4:.5 E5:.5 D5:.5 B4:.5 E5:2 G5:.5 E5:.5 D5:.5 B4:.5 E5:2 E5:.5 D5:.5 C5:.5 A4:.5 E5:1 C5:1 B4:.5 A4:.5 Gb4:.5 A4:.5 B4:2 B4:.5 E5:.5 G5:1 Gb5:.5 E5:.5 B4:1 C5:.5 E5:.5 G5:1 E5:2 A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 B4:1 Eb5:1 Gb5:1 A5:1',88)
    s.mel(2,32,'G5:.5 Gb5:.5 E5:1 B4:.5 D5:.5 E5:1 Gb5:.5 E5:.5 D5:1 A4:.5 B4:.5 D5:1 E5:.5 D5:.5 C5:1 G4:.5 A4:.5 C5:1 B4:.5 Eb5:.5 Gb5:1 B5:1 A5:1 G5:.5 E5:.5 C5:.5 E5:.5 A5:2 G5:.5 Gb5:.5 E5:.5 D5:.5 B4:2 Gb5:.5 Eb5:.5 B4:.5 A4:.5 Gb4:1 B4:1 E5:3 -:1',80)
    s.drums([(36,0,.9),(37,1,.7),(36,1.5,.5),(36,2,.8),(37,3,.7),(37,3.5,.5),(63,2.5,.5),(64,3,.5),(70,.5,.4),(70,1.5,.4),(70,2.5,.4),(70,3.5,.4)],78); gongs_(s,16,60); save('po',{'':(None,0)},s)
def san():
    s=Song(126,16); s.inst(0,33,116,60,20); s.inst(1,105,96,44,40); s.inst(2,29,46,80,40); s.inst(3,16,50,74,40); s.inst(4,106,84,60,40); s.vol[9]=(100,64,30); s.pg[9]=0
    C=prog('D|D|G|D|D|Bm|G|A7|D|D|G|D|Bm|G|A7|D'); bass(s,0,C,[(0,0,.45),(1,-1,.4),(1.5,0,.3),(2,0,.45),(3,-1,.4),(3.5,2,.3)])
    R_=[0,2,1,2,0,2,1,0]
    for n,b,L in C:
        r,q=ch(n)
        if b<32:
            for i in range(8): s.n(1,b+i*.5,.3,62+((r+q[R_[i]%len(q)]-62)%12)+(12 if i%4==3 else 0),84 if i%2==0 else 68)
        for t in(1,3):
            for iv in q[:3]: s.n(2,b+t,.2,57+((r+iv-57)%12),76)
    s.comp(3,C,[(0,3.8)],46,57,.95)
    s.mel(4,0,'-:2 Gb4:.5 B4:.5 A4:.5 Gb4:.5 A4:3 -:1 B4:.5 D5:.5 B4:.5 A4:.5 Gb4:1 E4:1 D4:3 -:1 -:2 Gb4:.5 B4:.5 A4:.5 Gb4:.5 D5:3 -:1 B4:.5 D5:.5 E5:.5 D5:.5 B4:1 A4:1 A4:1 G4:1 E4:1 -:1',92)
    s.mel(1,32,'Gb5:.5 E5:.5 D5:.5 E5:.5 Gb5:1 A5:1 Gb5:.5 E5:.5 D5:.5 B4:.5 A4:2 B4:.5 D5:.5 E5:.5 Gb5:.5 G5:1 E5:1 D5:.5 E5:.5 D5:.5 B4:.5 A4:2 B4:.5 D5:.5 Gb5:1 B5:.5 A5:.5 Gb5:1 G5:.5 Gb5:.5 E5:.5 D5:.5 B4:1 D5:1 E5:.5 Gb5:.5 G5:.5 E5:.5 Db5:1 A4:1 D5:3 -:1',90)
    s.drums([(36,0,1),(38,1,.95),(36,1.5,.6),(36,2,.9),(38,3,.95)]+[(42,i*.5,.55 if i%2 else .4) for i in range(8)]+[(46,3.5,.5)],86); save('san',{'':(None,0)},s)
def alls():
    s=Song(160,16); s.inst(0,33,112,60,20); s.inst(1,111,84,60,50); s.inst(2,61,86,80,50); s.inst(3,15,86,36,40); s.inst(4,116,112,64,40); s.vol[9]=(108,64,30); s.pg[9]=0
    C=prog('Am|Am|F|G|Am|C|Dm|E7|F|G|Am|Am|Dm|F|E7|Am'); bass(s,0,C,[(i*.5,0 if i%2==0 else -1,.35) for i in range(8)])
    for n,b,L in C:
        r,q=ch(n)
        for i in range(8): s.n(3,b+i*.5,.3,69+((r+q[i%3]-69)%12),76 if i%2==0 else 58)
        for t,p,v in((0,36,100),(.75,43,66),(1.5,43,80),(2,36,96),(2.5,43,60),(3,43,86),(3.5,43,70)): s.n(4,b+t,.3,p,v)
    A_='E4:.5 A4:.5 G4:.5 E4:.5 A4:1 A4:1 E4:.5 A4:.5 C5:.5 D5:.5 E5:1 D5:.5 C5:.5 A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 D5:.5 B4:.5 G4:1 B4:.5 D5:.5 G5:1 E5:.5 D5:.5 C5:.5 A4:.5 E5:1 A4:1 G4:.5 C5:.5 E5:1 G5:.5 E5:.5 C5:1 D5:.5 F5:.5 A5:1 F5:.5 D5:.5 A4:1 Ab4:.5 B4:.5 D5:.5 E5:.5 Ab5:1 -:1'
    B_='A4:.5 C5:.5 F5:1 F5:.5 E5:.5 C5:1 B4:.5 D5:.5 G5:1 G5:.5 F5:.5 D5:1 C5:.5 E5:.5 A5:2 G5:.5 E5:.5 D5:.5 C5:.5 A4:1 C5:1 E5:1 D5:1 F5:.5 A5:.5 F5:1 D5:1 C5:1 A4:.5 C5:.5 F5:1 A5:1 Ab5:1 E5:.5 D5:.5 B4:1 E5:1 A5:2 A4:1 -:1'
    s.mel(1,0,A_,90); s.mel(2,32,B_,92,0); s.mel(1,32,B_,72)
    s.drums([(36,0,1),(38,1,.9),(36,1.5,.6),(36,2,1),(38,3,.95),(38,3.75,.5),(52,2,.35)]+[(42,i*.5,.5) for i in range(8)],92); gongs_(s,8,86); save('all',{'':(None,0)},s,-16)
def ma():
    s=Song(70,16); s.inst(0,0,92,60,70); s.inst(1,110,60,48,90); s.inst(2,48,46,70,80); s.inst(3,73,66,74,80); s.vol[9]=(0,64,0); s.pg[9]=0
    C=prog('CM7|Em7|FM7|G|Am7|Em7|Dm7|G|CM7|Em7|FM7|G|Am7|FM7|Dm7 G|C')
    for n,b,L in C:
        r,q=ch(n); rt=36+(r%12); s.n(0,b,L*.95,rt,66)
        for i in range(int(L*2)): s.n(0,b+i*.5,.9,55+((r+q[[0,2,1,2,3 if len(q)>3 else 0,2,1,2][i%8]]-55)%12)+(12 if i in(3,5) else 0),46+(6 if i%2==0 else 0))
    s.comp(2,C,[(0,3.8)],38,55,.98)
    s.mel(0,0,'E5:1 A5:.5 G5:.5 E5:2 G5:1 E5:.5 D5:.5 B4:2 A4:1 C5:.5 D5:.5 E5:1.5 D5:.5 D5:3 -:1 C5:1 E5:.5 G5:.5 A5:2 G5:.5 E5:.5 D5:1 B4:2 A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 D5:3 -:1',72)
    s.mel(1,32,'E5:1 A5:.5 G5:.5 E5:2 G5:1 E5:.5 D5:.5 E5:2 A4:1 C5:.5 D5:.5 E5:1.5 D5:.5 G4:3 -:1 C5:1 E5:1 A5:1.5 G5:.5 E5:1 C5:1 A4:1 C5:1 D5:1.5 C5:.5 D5:1 G4:1 C5:3 -:1',66); s.mel(3,32,'-:4 -:2 B5:1 G5:1 -:4 -:2 D5:1 G5:1 -:4 -:2 C6:1 A5:1 -:4 -:4',52); save('ma',{'':(None,0)},s,-20,'80k')
def ba():
    s=Song(84,16,4,.08); s.inst(0,24,100,54,50); s.inst(1,22,66,74,80); s.inst(2,32,84,64,30); s.inst(3,48,36,64,80); s.vol[9]=(44,64,40); s.pg[9]=40
    C=prog('G|D|Em|C|G|D|C|D|G|D|Em|C|Am|C|D|G')
    for n,b,L in C:
        r,q=ch(n); rt=43+((r-43)%12); rt=rt-12 if rt>50 else rt; s.n(2,b,1.8,rt-12 if rt>45 else rt,74); s.n(2,b+2,1.6,(rt+7) if rt<44 else rt-5,64)
        for i,k in enumerate((0,2,1,2,-1,2,1,2)): s.n(0,b+i*.5,.8,(rt+12+(q[k] if k>=0 else 12)),76 if i%4==0 else 60)
    s.comp(3,C,[(0,3.8)],40,55,.98)
    s.mel(1,16,'B4:1 D5:.5 B4:.5 G4:2 A4:1 B4:.5 A4:.5 Gb4:2 E4:.5 G4:.5 C5:1 B4:1 G4:1 A4:3 -:1 B4:.5 E5:.5 D5:.5 B4:.5 D5:2 A4:1 D5:1 Gb5:2 E5:1 D5:.5 B4:.5 G4:2 C5:1 B4:.5 A4:.5 G4:2 A4:1 C5:1 E5:1.5 D5:.5 C5:1 E5:1 G5:2 Gb5:1 D5:1 A4:1 C5:1 G4:3 -:1',74)
    s.drums([(37,1,.5),(37,3,.5),(42,.5,.3),(42,1.5,.3),(42,2.5,.3),(42,3.5,.3)],44); save('ba',{'':(None,0)},s,-19,'80k')
def story():
    s=Song(92,8); s.inst(0,45,100,54,50); s.inst(1,107,72,74,60); s.vol[9]=(50,64,40); s.pg[9]=0
    C=prog('Am|G|F|G|Am|C|Dm|E7'); 
    for n,b,L in C:
        r,q=ch(n); rt=45+((r-45)%12); rt=rt-12 if rt>50 else rt; s.n(0,b,.4,rt,86); s.n(0,b+2,.4,rt+7,72)
        for t in(1,3):
            for iv in q[1:3]: s.n(0,b+t,.3,57+((r+iv-57)%12),58)
    s.mel(1,0,'E4:.5 A4:.5 G4:.5 E4:.5 A4:2 B4:.5 A4:.5 G4:1 D4:2 A4:.5 C5:.5 A4:.5 G4:.5 F4:2 G4:.5 A4:.5 B4:1 G4:2 C5:.5 B4:.5 A4:1 E4:2 G4:.5 E4:.5 G4:1 C5:2 D5:.5 C5:.5 A4:1 F4:2 E4:1 Ab4:1 B4:2',66); s.drums([(76,0,.5),(77,2,.4)],50); save('story',{'':(None,0)},s,-21,'64k')
def win():
    s=Song(118,8); s.inst(0,32,104,60,30); s.inst(1,15,92,40,50); s.inst(2,111,74,72,50); s.inst(3,45,70,84,40); s.vol[9]=(80,64,40); s.pg[9]=0
    C=prog('C|F|G|C|Am|F|G|C'); bass(s,0,C,[(0,0,.8),(2,2,.7),(3,-1,.6)])
    for n,b,L in C:
        r,q=ch(n)
        for t in(1,3):
            for iv in q[:3]: s.n(3,b+t,.25,60+((r+iv-60)%12),68)
    M='A4:.5 G4:.5 E4:.5 D4:.5 C4:1 G4:1 A4:.5 C5:.5 A4:.5 G4:.5 A4:2 B4:.5 D5:.5 B4:.5 A4:.5 G4:1 B4:1 C5:3 -:1 E5:.5 D5:.5 C5:.5 A4:.5 E5:1 C5:1 F5:.5 E5:.5 C5:.5 A4:.5 C5:2 D5:.5 E5:.5 D5:.5 B4:.5 G4:1 B4:1 C5:3 -:1'
    s.mel(1,0,M,86,1); s.mel(2,0,M,72); s.drums([(36,0,.8),(54,1,.5),(36,2,.7),(54,3,.5),(76,.5,.4),(77,1.5,.4),(76,2.5,.4),(77,3.5,.4)],70); gongs_(s,16,70); save('win',{'':(None,0)},s,-18,'80k')
if __name__=='__main__':
    for f in (title,table,gu,bo,shen,duo,po,san,alls,ma,ba,story,win): f()
    json.dump(ML,open(OUT+'music.json','w')); print(ML)
