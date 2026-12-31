# 把 悶忍急忘嗯 拆成部件（依輪廓位置分組），輸出 SVG 路徑
import sys,json,random; sys.path.insert(0,'/home/claude/g/tools'); from carve import *
f=TTFont(R+'tools/f/SS.ttf'); f=instantiateVariableFont(f,{'wght':900}); gs=f.getGlyphSet(); cm=f.getBestCmap(); up=f['head'].unitsPerEm; rng=random.Random(3)
def conts(c):
    p=Flat(gs); gs[cm[ord(c)]].draw(p); return p.c
def bb(c): xs=[p[0] for p in c]; ys=[p[1] for p in c]; return [round(min(xs)),round(min(ys)),round(max(xs)),round(max(ys))]
if len(sys.argv)>1:
    for c in '悶忍急忘嗯': print(c,[(i,bb(k)) for i,k in enumerate(conts(c))])
else:
    G=json.load(open(R+'tools/parts.json')); O={}
    for c,g in G.items():
        C=conts(c); O[c]={}
        for n,ix in g.items():
            d=''; B=[bb(C[i]) for i in ix]
            for i in ix:
                q=carve(C[i],.014*up,.006*up,rng,up); d+='M'+'L'.join(f'{x/up*100:.1f} {(0.88-y/up)*100:.1f}' for x,y in q)+'Z'
            O[c][n]=dict(d=d,b=[round(min(b[0] for b in B)/up*100),round((.88-max(b[3] for b in B)/up)*100),round(max(b[2] for b in B)/up*100),round((.88-min(b[1] for b in B)/up)*100)])
    s='// 由 tools/parts.py 產生：爸爸那一關拆得開的字\nexport const PARTS='+json.dumps(O,ensure_ascii=False,separators=(',',':'))+';\n'; open(R+'src/parts.js','w').write(s); print(len(s))
