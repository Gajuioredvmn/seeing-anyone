# 真的開聲音跑一場，錄下人聲，再用語音辨識對：字卡跳出來的時間，跟真的唸到那個字的時間差多少。python3 sync.py 關 秒
import sys,base64,subprocess,json,re,numpy as np; from playwright.sync_api import sync_playwright as P
sys.path.insert(0,'/home/claude/g/voice')
k,T=sys.argv[1],float(sys.argv[2])
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); g=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.6)
    g.on('pageerror',lambda e:print('ERR',str(e)[:900]))
    g.goto('http://127.0.0.1:8123/index.html'); g.wait_for_function('window.ready',timeout=30000); g.mouse.click(200,30); g.wait_for_timeout(1500)
    ev=g.evaluate('''async([k,T])=>{const A=T_.A,U=T_.U,x=A.ctx;window.TMm=await import('/src/temper.js');const s=await(await fetch('t/bot.js')).text();(0,eval)(s);const ds=x.createMediaStreamDestination();A.g.v.connect(ds);const {Battle}=await import('/src/battle.js');
      const ch=[],r=new MediaRecorder(ds.stream,{audioBitsPerSecond:128000});r.ondataavailable=e=>ch.push(e.data);let t0=0;await new Promise(q=>{r.onstart=()=>{t0=performance.now();q()};r.start(500)});
      const E=[],LN=[],S0=A.say;A.say=(id,o)=>{const d=S0(id,o);LN.push([(performance.now()-t0)/1000,(o&&o.who)||'me',id,d]);return d};U.fight(k,{});const seen=new WeakSet(),sp=new WeakSet();let B=null,q=null,l=0,a=0,fr=0;
      while(performance.now()-t0<T*1000){await new Promise(r=>requestAnimationFrame(r));fr++;const c=U.scr;if(!(c instanceof Battle))continue;if(B!==c){B=c;q=mkbot(c,.7);l=performance.now();a=0}const n=performance.now(),t=(n-t0)/1000;a+=(n-l)/1000;l=n;let i=0;while(a>1/60&&i++<8){q();a-=1/60}
        const S=c.S;if(S&&S.tk){for(const z of S.tk){if(z.on&&!z.jk&&!z.mk&&!seen.has(z)){seen.add(z);if(S.st==='say')E.push([t,z.s,'字卡'])}if((S.st==='win')&&!z.g&&!z.mk&&z.sp!=null&&!sp.has(z)&&(A.pos(S.mw,S.mid)??-1)>=z.sp){sp.add(z);E.push([t,z.s,'主角'])}}}}
      r.requestData();await new Promise(q=>{r.onstop=q;r.stop()});const b=new Blob(ch);window.O=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)});return{E,LN,fr,lat:[x.baseLatency,x.outputLatency]}}''',[k,T])
    open('/tmp/sync.webm','wb').write(base64.b64decode(g.evaluate('window.O'))); b.close()
w=np.frombuffer(subprocess.run('ffmpeg -v error -i /tmp/sync.webm -ar 32000 -ac 1 -f f32le -',shell=True,capture_output=True).stdout,'f4'); print('錄到',round(len(w)/32000,1),'秒 畫面',ev['fr'],'格 延遲',ev['lat'])
import align
R={'字卡':[],'主角':[]}; cut=[]
L=sorted(ev['LN']); 
for i,(t,who,id,d) in enumerate(L):
    nx=[q for q in L[i+1:] if q[1]==who]; e=t+d
    if nx and nx[0][0]<e-.1: cut.append((who,id,round(nx[0][0]-t,1),round(d,1)))
    seg=w[max(0,int((t-.05)*32000)):int((min(e,nx[0][0] if nx else 1e9)+.35)*32000)]
    E=[x for x in ev['E'] if t-.05<=x[0]<=e+.2 and ((x[2]=='主角')==(who=='me'))]
    if len(E)<2 or len(seg)<8000: continue
    H=align.tok(seg,32000); used=0
    for et,c,kd in E:
        for j in range(used,len(H)):
            if align.P(H[j][0][0])==align.P(align.vt.T2S(c)[0]): R[kd].append(et-(t-.05+H[j][1])); used=j+1; break
for kd,v in R.items():
    if v: print(kd,len(v),'個字，比聲音晚',np.percentile(v,[10,50,90]).round(2),'秒')
print('被自己下一句蓋掉',cut[:12])
