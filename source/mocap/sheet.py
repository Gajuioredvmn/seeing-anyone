import sys,numpy as np; from PIL import Image,ImageDraw,ImageFont; from bvh import upper
N=[a for a in sys.argv[2:]]; W=16; C=92; im=Image.new('RGB',(W*C+70,len(N)*C),'#fff'); d=ImageDraw.Draw(im)
for r,a in enumerate(N):
    q=a.split(':'); o,fps=upper(q[0]); n=len(o['s0']); a0,a1=(float(q[1])*fps,float(q[2])*fps) if len(q)>2 else (0,n-1); d.text((2,r*C+4),q[0],fill='#000'); d.text((2,r*C+18),f'{n/fps:.0f}s',fill='#a00')
    for i in range(W):
        f=int(min(n-1,a0+(a1-a0)*i/(W-1))); cx,cy=70+i*C+C/2,r*C+C*.42; k=.62; P=lambda v:(cx+v[0]*k,cy-v[1]*k); hd=o['hd'][f]
        d.line([P(o['s0'][f]),P(o['s1'][f])],fill='#888',width=3); d.line([P((0,0)),P(-o['m'][f])],fill='#ccc',width=2)
        x,y=P(hd*.75); d.ellipse([x-7,y-9,x+7,y+9],outline='#000'); h=o['h'][f]; d.line([x,y,x+np.sin(h[0])*9,y+np.sin(h[1])*9],fill='#d00',width=2)
        for s,c in(('0','#06c'),('1','#0a4')):
            S=o['s'+s][f];E=S+o['e'+s][f];T=S+o['w'+s][f];G=T+o['f'+s][f]*12; d.line([P(S),P(E),P(T)],fill=c,width=3); d.line([P(T),P(G)],fill='#f80',width=3)
im.save(sys.argv[1],quality=80)
