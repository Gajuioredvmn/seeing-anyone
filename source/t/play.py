# python3 play.py js檔 [w h] ：在遊戲頁跑一段程式，shot(名字) 拍照，最後拼成 /tmp/sheet.jpg
import sys,base64,io; from playwright.sync_api import sync_playwright as P; from PIL import Image
w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (390,844); S=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); g=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=float(__import__("os").environ.get("DP","1.5")))
    g.on('console',lambda m:print('LOG',m.text[:300]) if 'Failed to load' not in m.text else None); g.on('pageerror',lambda e:print('ERR',str(e)[:900]))
    g.add_init_script('window.HOLD=1'); g.goto('http://127.0.0.1:8123/index.html'); g.wait_for_function('window.ready',timeout=20000)
    r=g.evaluate('(async()=>{const S_=window.S_=[];const shot=async n=>{S_.push([n,document.getElementById("c").toDataURL("image/jpeg",.88)])};T_.hold=1;T_.A.SIM=true;const U=T_.U;const st=n=>{for(let i=0;i<n;i++)T_.step(1/60)};'+open(sys.argv[1]).read()+'})()')
    for n,d in g.evaluate('window.S_'): S.append((n,Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))))
    if r is not None: print(r)
    b.close()
if S:
    n=len(S); c=min(n,5 if n>4 else n); H=max(i.size[1] for _,i in S); Wd=S[0][1].size[0]; k=min(1,2000/(c*Wd)); R=(n+c-1)//c; o=Image.new('RGB',(int(c*Wd*k),int(R*H*k)))
    for i,(_,im) in enumerate(S): o.paste(im.resize((int(im.size[0]*k),int(im.size[1]*k))),((i%c)*int(Wd*k),(i//c)*int(H*k)))
    o.save('/tmp/sheet.jpg',quality=88); print(o.size)
