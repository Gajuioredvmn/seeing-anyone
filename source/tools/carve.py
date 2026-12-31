# 刀刻字：把粗宋/粗黑的外框削成稜角
import sys,math,random
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
import os,re,glob
R='/home/claude/g/'
class Flat(BasePen):
    def __init__(s,gs,n=6): super().__init__(gs); s.c=[]; s.n=n
    def _moveTo(s,p): s.c.append([p])
    def _lineTo(s,p): s.c[-1].append(p)
    def _curveToOne(s,a,b,c):
        p=s.c[-1][-1]
        for i in range(1,s.n+1): t=i/s.n;u=1-t; s.c[-1].append((u**3*p[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0],u**3*p[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]))
    def _qCurveToOne(s,a,c):
        p=s.c[-1][-1]
        for i in range(1,s.n+1): t=i/s.n;u=1-t; s.c[-1].append((u*u*p[0]+2*u*t*a[0]+t*t*c[0],u*u*p[1]+2*u*t*a[1]+t*t*c[1]))
    def _closePath(s): pass
    def _endPath(s): pass
def dp(P,e):
    if len(P)<3: return P
    a,b=P[0],P[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1e-9; k,m=0,0
    for i in range(1,len(P)-1):
        d=abs((P[i][0]-a[0])*dy-(P[i][1]-a[1])*dx)/L if L>1e-6 else math.hypot(P[i][0]-a[0],P[i][1]-a[1])
        if d>m: k,m=i,d
    return dp(P[:k+1],e)[:-1]+dp(P[k:],e) if m>e else [a,b]
def carve(c,e,j,rng,up):
    P=[p for i,p in enumerate(c) if i==0 or math.hypot(p[0]-c[i-1][0],p[1]-c[i-1][1])>.5]
    if len(P)>2 and math.hypot(P[0][0]-P[-1][0],P[0][1]-P[-1][1])<1: P=P[:-1]
    if len(P)<3: return P
    k=max(range(len(P)),key=lambda i:(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2); A=dp(P[:k+1],e); B=dp(P[k:]+[P[0]],e); Q=A[:-1]+B[:-1]
    # 長邊中間補一刀，讓直線微微不直
    O=[]; n=len(Q)
    for i in range(n):
        a,b=Q[i],Q[(i+1)%n]; O.append((a[0]+rng.uniform(-j,j),a[1]+rng.uniform(-j,j))); L=math.hypot(b[0]-a[0],b[1]-a[1])
        if L>up*.22:
            t=rng.uniform(.35,.65); nx,ny=-(b[1]-a[1])/L,(b[0]-a[0])/L; w=rng.uniform(-1,1)*j*1.5; O.append((a[0]+(b[0]-a[0])*t+nx*w,a[1]+(b[1]-a[1])*t+ny*w))
    return O
def build(src,out,name,chars,e=.013,j=.0055,w=None):
    f=TTFont(src)
    if w and 'fvar' in f: f=instantiateVariableFont(f,{'wght':w})
    o=subset.Options(); o.layout_features=[]; o.hinting=False; o.name_IDs=[]; o.notdef_outline=True; s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f)
    gs=f.getGlyphSet(); up=f['head'].unitsPerEm; rng=random.Random(5); G={}
    for g in f.getGlyphOrder():
        p=Flat(gs); gs[g].draw(p); t=TTGlyphPen(None)
        for c in p.c:
            q=carve(c,e*up,j*up,rng,up)
            if len(q)<3: continue
            q=[(round(x),round(y)) for x,y in q]; t.moveTo(q[0]); [t.lineTo(x) for x in q[1:]]; t.closePath()
        G[g]=t.glyph()
    if 'glyf' in f: 
        for g in G: f['glyf'][g]=G[g]
    have=set(f.getBestCmap()); miss=''.join(c for c in chars if ord(c) not in have and c.strip())
    f.flavor='woff2'; f.save(out); print(name,len(chars),os.path.getsize(out)//1000,'KB 缺',miss)
def chars():
    t=''.join(open(f,encoding='utf8').read() for f in glob.glob(R+'src/*.js'))+(open(R+'index.html',encoding='utf8').read() if os.path.exists(R+'index.html') else '')
    return set(c for c in t if ord(c)>126)|set(map(chr,range(32,127)))|set('０１２３４５６７８９、，。！？…──・「」～□')
if __name__=='__main__':
    C=chars(); build(R+'tools/f/NS.ttf',R+'a/carve.woff2','刀刻宋',C,w=900); build(R+'tools/f/SS.ttf',R+'a/carveb.woff2','刀刻黑',C,w=900,e=.016,j=.007)
    # 內文
    f=TTFont(R+'tools/f/WK.ttf'); o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; o.name_IDs=[]; s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in C]); s.subset(f); subset.save_font(f,R+'a/kai.woff2',o); print('楷',os.path.getsize(R+'a/kai.woff2')//1000,'KB')
