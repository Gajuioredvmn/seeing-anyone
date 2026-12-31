// 聲音：配音（帶嘴型）、音效、配樂
export const A={ctx:null,B:{},P:{},V:{},S:{},M:{},SIM:false,vol:{m:.75,s:1,v:1},now:null,mus:null,mname:'',mute:0,ready:0};
const J=f=>fetch(f).then(r=>r.ok?r.json():{}).catch(()=>({}));
A.load=async()=>{[A.V,A.S,A.M]=await Promise.all([J('a/voice.json'),J('a/sfx.json'),J('a/music.json')]);A.ready=1;A.raw('sfx');A.raw('v_me')};
// 先抓檔案（不需要解鎖聲音），解鎖後才解碼
A.raw=n=>A.P[n]||(A.P[n]=fetch('a/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
// 人聲很長，用 24k 解開，記憶體省一半
A.dec=async(n,b)=>{const O=window.OfflineAudioContext;if(O&&n.startsWith('v_'))try{return await new O(1,1,24000).decodeAudioData(b.slice(0))}catch(e){}return A.ctx.decodeAudioData(b.slice(0))};
A.buf=async n=>{if(A.B[n])return A.B[n];if(!A.ctx)return null;const b=await A.raw(n);if(!b)return null;if(A.B[n])return A.B[n];try{A.B[n]=await A.dec(n,b)}catch(e){}return A.B[n]};
A.keep=L=>{for(const k in A.B)if(k.startsWith('v_')&&!L.includes(k))delete A.B[k];return Promise.all(L.map(A.buf))};
// 匯流：配樂和音效一組；人聲自己一組，主角的那條比較大聲；最後壓平、把尖峰磨圓，不會破音
A.unlock=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const x=A.ctx=new C(),cp=(th,r,a,rl)=>{const c=x.createDynamicsCompressor();c.threshold.value=th;c.ratio.value=r;c.attack.value=a;c.release.value=rl;return c},G=v=>{const g=x.createGain();g.gain.value=v;return g};const lim=cp(-2.5,20,.002,.08),c=cp(-12,5,.003,.2),cv=cp(-13,3,.004,.12),up=G(.88),pre=G(.5),sh=x.createWaveShaper(),cv_=new Float32Array(2049);for(let i=0;i<2049;i++){const v=(i/1024-1)*2,a=Math.abs(v);cv_[i]=a<.7?v:Math.sign(v)*(.7+.27*Math.tanh((a-.7)/.27))}sh.curve=cv_;lim.connect(pre);pre.connect(sh);A.out=sh;sh.connect(x.destination);c.connect(lim);cv.connect(up);up.connect(lim);A.g={};for(const k of['m','s','v'])A.g[k]=x.createGain();A.sd=G(1);A.g.s.connect(A.sd);A.sd.connect(c);A.g.m.connect(c);A.vo=G(1);A.vm=G(1.28);A.vo.connect(A.g.v);A.vm.connect(A.g.v);A.g.v.connect(cv);A.setVol();A.buf('sfx');A.buf('v_me');if(A.want)A.music(A.want);if(A.wantV)A.keep(A.wantV)}if(A.ctx.state!=='running')A.ctx.resume().catch(()=>{})};
A.setVol=()=>{if(!A.g)return;for(const k of['m','s','v'])A.g[k].gain.setTargetAtTime(A.mute?0:A.vol[k]*(k==='m'?.55:k==='s'?.8:1),A.ctx.currentTime,.03)};
A.voices=L=>{L=L.map(x=>'v_'+x);if(!L.includes('v_me'))L.push('v_me');A.wantV=L;L.forEach(A.raw);return A.keep(L)};
A.sfx=(n,o={})=>{if(A.SIM||!A.ctx)return;const s=A.S[n],b=A.B.sfx;if(!s||!b)return;const q=Array.isArray(s[0])?s[Math.random()*s.length|0]:s,x=A.ctx,g=x.createGain(),k=x.createBufferSource();k.buffer=b;k.playbackRate.value=(o.r||1)*(1+(o.j??.04)*(Math.random()*2-1));g.gain.value=o.v??1;k.connect(g);let e=g;if(o.p&&x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.p));g.connect(p);e=p}e.connect(A.g.s);k.start(x.currentTime+(o.at||0),q[0],q[1]);return k};
A.dur=id=>{const v=A.V[id];return v?v.d:Math.max(.5,(id.t||4)*.18)};
A.len=(id,text)=>{const v=A.V[id];return v?v.d:Math.min(4,.35+A.body(text).length*.19)};
// 每個字是第幾秒唸的（錄音時對好的）；沒有的話平均分
A.body=s=>(s||'').replace(/[^\u4e00-\u9fffA-Za-z0-9]/g,'');
A.cs=(id,text)=>{const v=A.V[id],n=A.body(text).length;if(v&&v.c&&v.c.length===n)return v.c.map(x=>x/100);const d=A.len(id,text);return Array.from({length:n},(_,i)=>d*.88*i/n)};
A.shown=(id,text,t)=>{const c=A.cs(id,text);let k=0;while(k<c.length&&c[k]<=t+.03)k++;if(k===c.length)return text.length;let i=0;for(;i<text.length;i++){if(A.body(text[i])){if(!k)break;k--}}return i};
A.tokOn=(T,id,text)=>{const c=A.cs(id,text),n=c.length;let p=0;return T.map(s=>{const k=A.body(s).length;if(!k)return p>0&&p<n?(c[p-1]+c[p])/2:p<n?Math.max(0,c[p]-.2):A.len(id,text)*.9;const o=c[Math.min(p,n-1)]??0;p+=k;return o})};
// 說話。時鐘從真的出聲那一刻開始算，字卡、字幕、嘴巴都看同一個時鐘；o.r 音高
A.cur={};A.src={};
A.time=()=>A.SIM?A.simT||0:A.hd?A.hdT:performance.now()/1000;
A.tick=dt=>{if(A.SIM)A.simT=(A.simT||0)+dt};
A.say=(id,o={})=>{const v=A.V[id],who=o.who||(v&&v.w)||'me',r=o.r||1,d=A.len(id,o.text)/r,now=A.time();A.cutOff(who);const c=A.cur[who]={id,t:now,t0:now,d,e:v&&v.e,r};if(A.SIM||!A.ctx||!v)return d;const go=b=>{if(!b||A.cur[who]!==c){if(!b)c.w=0;return}const x=A.ctx,play=off=>{const k=x.createBufferSource(),g=x.createGain();k.buffer=b;k.playbackRate.value=r;g.gain.value=o.v??1;let n=g;k.connect(g);const out=who==='me'?A.vm:A.vo;if(o.tel){const f=x.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.5;const w=x.createGain();w.gain.value=2.1;g.connect(f);f.connect(w);n=w}if(o.echo){const dl=x.createDelay(1),fb=x.createGain();dl.delayTime.value=.17;fb.gain.value=.34;n.connect(dl);dl.connect(fb);fb.connect(dl);const og=x.createGain();og.gain.value=.5;dl.connect(og);og.connect(out)}n.connect(out);k.start(0,v.s+off*r,Math.max(.01,v.d-off*r));A.src[who]={k,g,play,c}};c.w=0;if(A.hd){A.src[who]={play,c};c.t=A.hdT;return}play(0);c.t=A.time()+Math.max(0,Math.min(.25,x.outputLatency||x.baseLatency||0));A.duck(d,who==='me')};const b=A.B['v_'+v.f];if(b)go(b);else{c.w=1;A.buf('v_'+v.f).then(go)}return d};
// 唸到第幾秒；null＝沒有在唸這句
A.pos=(who,id)=>{const c=A.cur[who];if(!c||id&&c.id!==id)return null;const n=A.time();if(c.w){if(n-c.t0<1.6)return 0;c.w=0;c.t=n}return Math.max(0,n-c.t)};
A.left=who=>{const c=A.cur[who],p=A.pos(who);return p==null?0:Math.max(0,c.d-p)};
A.talking=who=>A.left(who)>0;
A.any=()=>Object.keys(A.cur).some(w=>!/^k\d/.test(w)&&A.talking(w));
A.cutOff=w=>{const s=A.src[w];if(!s)return;delete A.src[w];if(s.k)try{const t=A.ctx.currentTime;s.g.gain.setTargetAtTime(0,t,.016);s.k.stop(t+.09)}catch(e){}};
A.hush=who=>{for(const w of who?[who]:Object.keys(A.cur)){delete A.cur[w];A.cutOff(w)}};
A.others=()=>{for(const w of Object.keys(A.cur))if(w!=='me')A.hush(w)};
// 暫停：講到一半停住，回來從那裡接著講
A.hold=on=>{on=on?1:0;if(on===(A.hd||0)||A.SIM)return;if(on){A.hdT=A.time();A.hd=1;for(const w in A.src){const s=A.src[w];if(s.k)try{s.k.stop()}catch(e){}s.k=null}}else{const q=performance.now()/1000-A.hdT;A.hd=0;for(const w in A.cur){A.cur[w].t+=q;A.cur[w].t0+=q}for(const w in A.src){const s=A.src[w],p=A.pos(w);if(A.cur[w]===s.c&&p<s.c.d)s.play(p);else delete A.src[w]}}};
A.mouth=who=>{const c=A.cur[who];if(!c)return 0;const t=A.pos(who);if(c.w)return 0;if(t>c.d){if(t>c.d+.05)delete A.cur[who];return 0}if(c.e){const i=t*c.r*30|0;return Math.max(0,(c.e.charCodeAt(Math.min(i,c.e.length-1))-48)/9)}return .25+.5*Math.abs(Math.sin(t*15))};
// 有人講話，配樂讓開；主角講話，配樂和音效都讓開
A.duck=(d,me)=>{if(!A.ctx)return;const t=A.ctx.currentTime,q=(p,v)=>{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.04);p.setTargetAtTime(1,t+d,.25)};if(A.mg)q(A.mg.gain,me?.26:.42);if(A.sd)q(A.sd.gain,me?.42:.8)};
A.music=(n,o={})=>{A.want=n;if(!A.ctx||A.SIM)return;if(A.mname===n)return;A.mname=n;const x=A.ctx,old=A.mus;if(old){old.g.gain.setTargetAtTime(0,x.currentTime,.18);setTimeout(()=>{try{old.k.stop()}catch(e){}},900);A.mus=null}if(!n)return;A.buf('m_'+n).then(b=>{if(!b||A.mname!==n)return;for(const k in A.B)if(k.startsWith('m_')&&k!=='m_'+n)delete A.B[k];if(!A.mg){A.mg=x.createGain();A.mg.connect(A.g.m)}const k=x.createBufferSource(),g=x.createGain(),L=A.M[n];k.buffer=b;if(L&&L[1]){k.loop=true;k.loopStart=L[0];k.loopEnd=L[1]}g.gain.value=0;g.gain.setTargetAtTime(1,x.currentTime,.12);k.connect(g);g.connect(A.mg);k.start(0,L?L[0]:0);A.mus={k,g}})};
A.rate=r=>{if(A.mus)A.mus.k.playbackRate.setTargetAtTime(r,A.ctx.currentTime,.1)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)A.hold(1);if(!A.ctx)return;if(document.hidden)A.ctx.suspend().catch(()=>{});else A.ctx.resume().catch(()=>{})});
