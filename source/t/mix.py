import sys,base64,subprocess,numpy as np; from playwright.sync_api import sync_playwright as P
k,T=sys.argv[1],float(sys.argv[2])
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); g=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=.6)
    g.goto('http://127.0.0.1:8123/index.html'); g.wait_for_function('window.ready',timeout=30000); g.mouse.click(200,30); g.wait_for_timeout(1500)
    r=g.evaluate('''async([k,T])=>{const A=T_.A,U=T_.U,x=A.ctx;window.TMm=await import('/src/temper.js');const s=await(await fetch('t/bot.js')).text();(0,eval)(s);const {Battle}=await import('/src/battle.js');
      const an=x.createAnalyser();an.fftSize=2048;A.out.connect(an);const bf=new Float32Array(2048);U.fight(k,{});let B=null,q=null,l=0,a=0;const R=[];const t0=performance.now();
      while(performance.now()-t0<T*1000){await new Promise(r=>requestAnimationFrame(r));an.getFloatTimeDomainData(bf);let m=0,e=0;for(const v of bf){m=Math.max(m,Math.abs(v));e+=v*v}const w=A.talking('me')?'me':Object.keys(A.cur).some(w=>w!=='me'&&A.talking(w))?'他':'-';R.push([w,m,Math.sqrt(e/2048)]);
        const c=U.scr;if(!(c instanceof Battle))continue;if(B!==c){B=c;q=mkbot(c,.7);l=performance.now();a=0}const n=performance.now();a+=(n-l)/1000;l=n;let i=0;while(a>1/60&&i++<8){q();a-=1/60}}
      return R}''',[k,T]); b.close()
d=lambda v:round(float(20*np.log10(np.median(v)+1e-9)),1)
for w in ['me','他','-']:
    L=[q for q in r if q[0]==w]; print({'me':'主角講話','他':'對方講話','-':'沒人講話'}[w],len(L),'格 音量',d([q[2] for q in L]),'最大',round(max(q[1] for q in L),2),'超過 1 的格',sum(q[1]>1 for q in L))
