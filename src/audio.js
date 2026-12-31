// 聲音：配音（帶嘴型）、音效、配樂
export const A={ctx:null,B:{},P:{},V:{},S:{},M:{},SIM:false,vol:{m:.75,s:1,v:1},now:null,mus:null,mname:'',mute:0,ready:0};
const J=f=>fetch(f).then(r=>r.ok?r.json():{}).catch(()=>({}));
A.load=async()=>{[A.V,A.S,A.M]=await Promise.all([J('a/voice.json'),J('a/sfx.json'),J('a/music.json')]);A.ready=1;A.raw('sfx');A.raw('v_me')};
// 先抓檔案（不需要解鎖聲音），解鎖後才解碼
A.raw=n=>A.P[n]||(A.P[n]=fetch('a/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
A.buf=async n=>{if(A.B[n])return A.B[n];if(!A.ctx)return null;const b=await A.raw(n);if(!b)return null;if(A.B[n])return A.B[n];try{A.B[n]=await A.ctx.decodeAudioData(b.slice(0))}catch(e){}return A.B[n]};
A.keep=L=>{for(const k in A.B)if(k.startsWith('v_')&&!L.includes(k))delete A.B[k];return Promise.all(L.map(A.buf))};
A.unlock=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const x=A.ctx=new C();const c=x.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=5;c.connect(x.destination);A.g={};for(const k of['m','s','v']){A.g[k]=x.createGain();A.g[k].connect(c)}A.setVol();A.buf('sfx');A.buf('v_me');if(A.want)A.music(A.want);if(A.wantV)A.keep(A.wantV)}if(A.ctx.state!=='running')A.ctx.resume().catch(()=>{})};
A.setVol=()=>{if(!A.g)return;for(const k of['m','s','v'])A.g[k].gain.setTargetAtTime(A.mute?0:A.vol[k]*(k==='m'?.55:k==='s'?.8:1),A.ctx.currentTime,.03)};
A.voices=L=>{L=L.map(x=>'v_'+x);if(!L.includes('v_me'))L.push('v_me');A.wantV=L;L.forEach(A.raw);return A.keep(L)};
A.sfx=(n,o={})=>{if(A.SIM||!A.ctx)return;const s=A.S[n],b=A.B.sfx;if(!s||!b)return;const q=Array.isArray(s[0])?s[Math.random()*s.length|0]:s,x=A.ctx,g=x.createGain(),k=x.createBufferSource();k.buffer=b;k.playbackRate.value=(o.r||1)*(1+(o.j??.04)*(Math.random()*2-1));g.gain.value=o.v??1;k.connect(g);let e=g;if(o.p&&x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.p));g.connect(p);e=p}e.connect(A.g.s);k.start(x.currentTime+(o.at||0),q[0],q[1]);return k};
A.dur=id=>{const v=A.V[id];return v?v.d:Math.max(.5,(id.t||4)*.18)};
A.len=(id,text)=>{const v=A.V[id];return v?v.d:Math.min(4,.35+(text||'').replace(/[，。！？、…]/g,'').length*.19)};
// 說話：同一個人會蓋掉自己；o.r 音高
A.cur={};
A.say=(id,o={})=>{const v=A.V[id],who=o.who||(v&&v.w)||'me',d=A.len(id,o.text),t=performance.now()/1000;A.cur[who]={id,t:A.SIM?A.simT||0:t,d:d/(o.r||1),e:v&&v.e,r:o.r||1};if(A.SIM||!A.ctx||!v)return d;const b=A.B['v_'+v.f];const go=b=>{if(!b)return;const x=A.ctx,k=x.createBufferSource(),g=x.createGain();k.buffer=b;k.playbackRate.value=o.r||1;g.gain.value=o.v??1;let n=g;k.connect(g);if(o.tel){const f=x.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.7;const w=x.createGain();w.gain.value=1.5;g.connect(f);f.connect(w);n=w}if(o.echo){const dl=x.createDelay(1),fb=x.createGain();dl.delayTime.value=.17;fb.gain.value=.34;n.connect(dl);dl.connect(fb);fb.connect(dl);const og=x.createGain();og.gain.value=.5;dl.connect(og);og.connect(A.g.v)}n.connect(A.g.v);k.start(0,v.s,v.d);const c=A.cur[who];if(c){if(A.src&&A.src[who]&&A.src[who]!==k)try{A.src[who].stop()}catch(e){}(A.src=A.src||{})[who]=k}A.duck(d)};if(b)go(b);else A.buf('v_'+v.f).then(b=>{if(A.cur[who]&&A.cur[who].id===id)go(b)});return d/(o.r||1)};
A.hush=who=>{for(const w of who?[who]:Object.keys(A.cur)){delete A.cur[w];if(A.src&&A.src[w])try{A.src[w].stop()}catch(e){}}};
A.time=()=>A.SIM?A.simT||0:performance.now()/1000;
A.mouth=who=>{const c=A.cur[who];if(!c)return 0;const t=A.time()-c.t;if(t>c.d||t<0){if(t>c.d+.05)delete A.cur[who];return 0}if(c.e){const i=t*c.r*30|0;return Math.max(0,(c.e.charCodeAt(Math.min(i,c.e.length-1))-48)/9)}return .25+.5*Math.abs(Math.sin(t*15))};
A.talking=who=>{const c=A.cur[who];return!!c&&A.time()-c.t<c.d};
A.duck=d=>{if(!A.g||!A.mg)return;const g=A.mg.gain,t=A.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.5,t,.05);g.setTargetAtTime(1,t+d,.3)};
A.music=(n,o={})=>{A.want=n;if(!A.ctx||A.SIM)return;if(A.mname===n)return;A.mname=n;const x=A.ctx,old=A.mus;if(old){old.g.gain.setTargetAtTime(0,x.currentTime,.18);setTimeout(()=>{try{old.k.stop()}catch(e){}},900);A.mus=null}if(!n)return;A.buf('m_'+n).then(b=>{if(!b||A.mname!==n)return;for(const k in A.B)if(k.startsWith('m_')&&k!=='m_'+n)delete A.B[k];if(!A.mg){A.mg=x.createGain();A.mg.connect(A.g.m)}const k=x.createBufferSource(),g=x.createGain(),L=A.M[n];k.buffer=b;if(L&&L[1]){k.loop=true;k.loopStart=L[0];k.loopEnd=L[1]}g.gain.value=0;g.gain.setTargetAtTime(1,x.currentTime,.12);k.connect(g);g.connect(A.mg);k.start(0,L?L[0]:0);A.mus={k,g}})};
A.rate=r=>{if(A.mus)A.mus.k.playbackRate.setTargetAtTime(r,A.ctx.currentTime,.1)};
document.addEventListener('visibilitychange',()=>{if(!A.ctx)return;if(document.hidden)A.ctx.suspend().catch(()=>{});else A.ctx.resume().catch(()=>{})});
