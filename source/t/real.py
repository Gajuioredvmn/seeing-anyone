# 真的開聲音、照真實時間跑：python3 real.py 關 秒 ；用 MediaRecorder 錄下混音，看有沒有破音、語音有沒有被蓋住
import sys,base64,subprocess; from playwright.sync_api import sync_playwright as P
k,T=sys.argv[1],float(sys.argv[2])
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); g=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=1)
    bad=[]; g.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' else None); g.on('pageerror',lambda e:print('ERR',str(e)[:900])); g.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    g.goto('http://127.0.0.1:8123/index.html'); g.wait_for_function('window.ready',timeout=20000); g.mouse.click(200,30); g.wait_for_timeout(1200)
    print(g.evaluate('''async([k,T])=>{const A=T_.A,U=T_.U;const x=A.ctx;const d=x.createMediaStreamDestination();
      window.TMm=await import('/src/temper.js');const s=await(await fetch('t/bot.js')).text();(0,eval)(s);const R=k0=>{const n=x.createGain();return n};
      // 三軌分開錄
      const rec={},ch={};for(const q of['m','s','v']){const dd=x.createMediaStreamDestination();A.g[q].connect(dd);const r=new MediaRecorder(dd.stream,{audioBitsPerSecond:96000});ch[q]=[];r.ondataavailable=e=>ch[q].push(e.data);r.start(500);rec[q]=r}
      if(k==='title'){await new Promise(r=>setTimeout(r,T*1000))}
      else if(T_.STG.includes?.(k)||k.length<5&&!/[0-9]/.test(k)&&k!=='op'){U.go('tip',k);await new Promise(r=>setTimeout(r,900));U.scr.down?.();await new Promise(r=>setTimeout(r,900));let f=null,B=null;const t0=performance.now();while(performance.now()-t0<T*1000){await new Promise(r=>requestAnimationFrame(r));const c=U.scr;if(c&&c.S!==undefined&&c.L){if(B!==c){B=c;const q=mkbot(c,.6);let l=performance.now(),a=0;f=()=>{const n=performance.now();a+=(n-l)/1000;l=n;let i=0;while(a>1/60&&i++<8){q();a-=1/60}}}f()}}}
      else{U.go('story',k,()=>{});const t0=performance.now();while(performance.now()-t0<T*1000){await new Promise(r=>setTimeout(r,100));const c=U.scr;if(c.t>c.d+.4&&c.tap)c.tap()}}
      const out={};for(const q in rec){await new Promise(r=>{rec[q].onstop=r;rec[q].stop()});const b=new Blob(ch[q]);out[q]=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})}
      window.O=out;return JSON.stringify({st:x.state,bufs:Object.keys(A.B).map(n=>n+':'+A.B[n].duration.toFixed(0)),hp:U.scr.hp,mb:Object.values(A.B).reduce((a,b)=>a+b.length*b.numberOfChannels*4/1e6,0)|0})}''',[k,T]))
    for q in 'msv': open(f'/tmp/r_{q}.webm','wb').write(base64.b64decode(g.evaluate(f'window.O.{q}')))
    if bad: print('404',set(bad))
    b.close()
import numpy as np
def rd(q): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'/tmp/r_{q}.webm','-f','f32le','-ac','1','-ar','24000','-'],capture_output=True).stdout,np.float32)
a={q:rd(q) for q in 'msv'}; n=min(map(len,a.values())); a={q:v[:n] for q,v in a.items()}
fr=lambda v:np.sqrt((v[:n//2400*2400].reshape(-1,2400)**2).mean(1)+1e-9); r={q:fr(v) for q,v in a.items()}; vo=r['v']>.01
db=lambda x:round(float(20*np.log10(x+1e-9)),1)
print('長',round(n/24000,1),'人聲佔',round(float(vo.mean()),2),'| 說話時 人聲',db(np.median(r['v'][vo])) if vo.any() else None,'音樂',db(np.median(r['m'][vo])) if vo.any() else None,'音效最大',db(r['s'].max()),'| 沒說話時音樂',db(np.median(r['m'][~vo])),'混音峰值',round(float(np.abs(sum(a.values())).max()),2))
