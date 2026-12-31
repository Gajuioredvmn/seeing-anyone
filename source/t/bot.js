{const m=window.TMm;window.TMx=m.T;window.CHx=m.chOK}
// 模擬玩家：sk 0..1，反應、讀字、手滑都像人
window.gs=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return(u-3)/.707};
window.mkbot=(B,sk)=>{const L=B.L;let plan=null,cd=0;const J=s=>gs()*s,R=()=>(.95-.6*sk)*(1+.25*gs());
 const tap=(x,y)=>{B.down(x+J(7*(1.4-sk)),y+J(7*(1.4-sk)));B.up(B.ptr.x,B.ptr.y)};
 const drag=(a,b)=>{B.down(a[0],a[1]);for(let i=1;i<=5;i++)B.move(a[0]+(b[0]-a[0])*i/5,a[1]+(b[1]-a[1])*i/5,a[0]+(b[0]-a[0])*(i-1)/5,a[1]+(b[1]-a[1])*(i-1)/5);B.up(b[0],b[1])};
 return()=>{cd-=1/60;const S=B.S,A=B.act;if(cd>0||B.dead)return;
  if(A&&A.k!==undefined&&A.down&&A.k>.62&&Math.random()<.5){tap(B.x,B.L.CY+B.dy+B.R*B.fs*.16);cd=.18+.2*(1-sk);return}
  if(S&&(S.st==='live'||S.st==='say')){if(!plan||plan.S!==S){const best=B.best_(S);const rd=(.6+S.q.q.length*.13*(1.65-sk)+(best&&best.k!=='pick'?.45:0))*(1+.3*Math.abs(gs()))+(Math.random()>.45+sk*.55?1+1.6*Math.random():0);plan={S,at:S.t+Math.max(rd,S.dv*(sk>.8?.75:1)),w:Math.random()>.7+.3*sk}}
   const m=S.tm;if(S.who==='bo'&&B.boR&&S.st==='say')return;
   if(m&&m.q){if(plan.rq===undefined)plan.rq=Math.random()<.3*(1-sk)*(m.lv>1?1.2:1);if(plan.rq&&m.qt>.3){plan.rq=0;tap(200,L.PY)}cd=.12+.2*(1-sk);return}else if(m&&m.id==='bo')plan.rq=undefined;
   if(m&&m.id==='san'&&!plan.en){plan.en=1;plan.at+=.25+.9*(1-sk)*Math.random()}
   if(S.t<plan.at)return;
   if(m&&m.sh){const s=m.sh.find(s=>!s.go&&s.k>.6);if(s){tap(s.t_.x+s.x,s.t_.y+s.y);cd=.17+.26*(1-sk);return}if(m.n>0&&sk<.8)return}
   if(m&&m.th){const h=m.th.find(h=>!h.cut&&h.t>.1);if(h&&!(plan.tg===undefined&&(plan.tg=Math.random()<.22*(1-sk)))){const q=TMx.arc(S,h)[6+(gs()*1|0)]||[200,0];drag([q[0]+J(5),q[1]-34],[q[0]+J(5),q[1]+20]);cd=.24+.4*(1-sk);return}plan.tg=0}
   if(B.shd&&B.bowl.length&&!B.bowl.at(-1).h&&Math.random()<.12+.2*sk){const i=B.bowl.length-1;drag([B.bx(i),L.H-L.BOT-84],[200,L.CY]);cd=.3;return}
   {const j=S.tk.find(t=>t.jk&&!t.g&&t.a>.6);if(j){tap(j.x,j.y);cd=.18+.24*(1-sk);return}}const fg=S.tk.filter(t=>!t.g&&t.fog>.3);if(fg.length){drag([fg[0].x-20,fg[0].y],[fg[0].x+20,fg[0].y+4]);cd=.08;return}
   const ph=B.photos&&B.photos.filter(c=>!c.go);if(ph&&ph.length&&A){const c=ph[ph.length-1];drag([c.x,c.y],[c.x+60,c.y-10]);cd=.16+.14*(1-sk);return}
   if(plan.w){plan.w=0;const t=S.tk.filter(t=>!t.g&&t.on&&!t.mk);const q=t[Math.random()*t.length|0];if(q&&q.s!=='□'&&!S.o.scroll)tap(B.tx_(S,q),B.ty_(S,q));cd=R();return}
   const d=B.best_(S);if(!d){cd=.3;return}
   if(S.tk.some(t=>!t.on))return;
   if(d.k==='pick'){const t=S.tk.find(t=>d.rm.includes(t.i)&&!t.g);if(t)tap(t.x,t.y);cd=.16+.2*(1-sk)}
   else if(d.k==='cut'){const t=S.tk.find(t=>t.i===d.gaps[0]),x=B.tx_(S,t)+(t.s.length>1?.26+.74*t.s.length:1)*S.z/2,y=B.ty_(S,t);if(S.o.scroll&&(x>340-J(20)||x<30))return;drag([x+2+J(6*(1.3-sk)),y-S.z],[x-2+J(6*(1.3-sk)),y+S.z]);cd=.4}
   else if(d.k==='swap'){const a=S.tk.find(t=>t.i===d.i),b=S.tk.find(t=>t.i===d.n);drag([a.x,a.y],[b.x,b.y]);cd=.5}
   else if(d.k==='fill'){const o=S.of.find(o=>o.s===d.v);if(o&&o.on)tap(o.x,o.y);cd=.4}return}
  plan=null;
  if(A){const r=actBot(B,A,sk,tap,drag);if(r)cd=r}
  else if(B.bowl.length&&!B.bowl.at(-1).h&&(B.open>0||B.shd||B.bowl.at(-1).jk)&&Math.random()<(B.shd||B.bowl.at(-1).jk?.03+.03*sk:.05*sk)){const i=B.bowl.length-1;drag([B.bx(i),L.H-L.BOT-84],[200,L.CY]);cd=.3}
  else if(B.st==='inhale'&&B.balls>0&&Math.random()<.02*sk){drag([62,L.H-L.BOT-72],[200,L.CY]);cd=.5}}};
window.bot=(k,sk,o={})=>{const {Battle}=T_,L=T_.BL;T_.A.SIM=true;let res=null;const B=new Battle(k,L,{px:.3,mode:o.mode||'story',teach:0,ez:o.ez||0,spd:o.spd||1,heat:o.heat||1,done:w=>{res=w}});B.run(o.flow?o.flow(B):B.story());const f=mkbot(B,sk);let n=0;const N=60*600;while(res===null&&n++<N){B.step(1/60);f()}
 return{w:res,t:B.t|0,me:B.me,gods:B.gods,best:B.best,q:B.stat.q,ok:B.stat.ok,wr:B.stat.wrong,miss:B.miss,to:n>=N,early:B.stat.early,ch:CHx(k,B),rude:B.stat.rude||0,brk:B.stat.brk||0,pi:B.stat.pi||0,tug:B.stat.tug||0,en:B.stat.en||0,hp:B.hp|0,st:B.st}};
window.actBot=(B,A,sk,tap,drag)=>{const L=B.L,e=.03+.10*(1-sk);
 if(A.heart){const i=Math.random()<.5?0:1,y=A.ys()[i];tap(200,y);return .5}
 if(A.toast){const v=A.v,G=v.G,m=A.b_||(A.b_={ph:-1,want:.5+.42*sk+gs()*.08,rude:Math.random()<.22*(1-sk),fast:sk<.4&&Math.random()<.4});const go=(x,y)=>{const p=B.ptr,ox=p.x,oy=p.y;B.move(x,y,ox,oy)};if(m.ph!==v.ph){m.ph=v.ph;if(v.ph===1&&!m.up)B.down(G.x,G.y);if(v.ph===3){B.down(200,L.H-L.BOT-120);m.y=L.H-L.BOT-120}if(v.ph===5){B.down(200,L.PY+30);m.a=0}}
  if(v.ph===0){if(G.lv>=Math.min(.97,m.want)){m.up=0;B.down(G.x,G.y);m.ph=1}return .03}
  if(v.ph===1){const hr=v.his[1]-46*B.R/100,ty=hr+(m.rude?-16:13)+23*G.s,tx=v.his[0]+(17*G.s+16)*(G.y>hr+90?1.7:.8),p=B.ptr,st=5+9*sk,fx=tx-G.off[0],fy=ty-G.off[1],d=Math.hypot(fx-p.x,fy-p.y),k=Math.min(1,st/Math.max(1,d));if(m.rude&&v.low===0&&B.tst.back>0)m.rude=0;go(p.x+(fx-p.x)*k+gs()*1.5,p.y+(fy-p.y)*k+gs()*1.5);return .016}
  if(v.ph===3){m.y+=v.ck>0?6:v.th>(m.fast?.6:.3)?1.5:v.flow>.75&&!m.fast?0:-(2+2*sk);m.y=Math.max(L.H-L.BOT-120-L.H*.33,Math.min(L.H-L.BOT-120,m.y));go(200,m.y);return .016}
  if(v.ph===5){m.a+=9;go(200+m.a,L.PY+30+m.a*.2);if(m.a>150)B.up(0,0);return .02}return .05}
 if(A.L&&A.tap){const s=A.L.find(s=>s.t>.85+(s.e_=s.e_??gs()*e*1.8));if(s){tap(s.x,s.y);return .1+.1*(1-sk)}return 0}
 if(A.aim){const p=A.aim();if(!p)return 0;const k=Math.round((p.x+p.y)*3);if(A.k_===undefined||p.in>(A.pi||0)+.05){A.k_=gs()*e*1.5}A.pi=p.in;if(p.in<=A.k_){tap(p.x,p.y);A.pi=-9;return .25}return .001}
 if(A.hold){const h=A.hold();if(!h)return 0;if(!h.on){A.h_=gs()*e*1.6;B.down(200,L.PY);return .02}if(h.v>=h.z+A.h_){B.up(200,L.PY)}return .001}
 if(A.lines){const l=A.lines().sort((a,b)=>b.t-a.t)[0];if(l&&l.t>.3){drag([l.x,l.y-46],[l.x+8,l.y+46]);return .22+.3*(1-sk)}return 0}
 if(A.certs){const c=A.certs()[0];if(c){drag([c.x-70,c.y-30],[c.x+70,c.y+30]);return .22+.42*(1-sk)}return 0}
 if(A.wh){const l=A.wh().filter(w=>w.a>.18).sort((a,b)=>b.a-a.a)[0];if(l){tap(l.x,l.y);return .2+.4*(1-sk)}return 0}
 if(A.inTab===undefined&&A.up&&A.move&&!A.hitc&&B.frzT>0){let x=120+Math.random()*60,y=L.CY-40;B.down(x,y);for(let i=0;i<30;i++){B.move(x+i*4*(i%2?1:.2),y+i*3)}B.up(0,0);return .5}
 const src=A.src_??(A.src_=A.draw?A.draw.toString():'');
 if(src.includes("'唉'")){tap(200,L.PY);return .105+.07*(1-sk)+Math.abs(gs())*.02}
 return 0};
window.table=(L,N,sks,o={})=>{const out=[];for(const k of L)for(const sk of sks){let w=0,t=0,me=0,g=0,m=0,wr=0,to=0,q=0,er=0,best=0,ch=0,sp=0;for(let i=0;i<N;i++){const r=bot(k,sk,o);w+=!!r.w;t+=r.t;me+=r.me;g+=r.gods;m+=r.miss;wr+=r.wr;to+=r.to;q+=r.q;er+=r.early;best+=r.best;ch+=!!r.w&&r.ch;sp+=r.rude+r.brk+r.pi+r.tug+r.en}out.push(`${k} 技術${sk} 過關${Math.round(w/N*100)}% ${t/N|0}秒 面子${(me/N).toFixed(1)} 題${(q/N).toFixed(0)} 神回${(g/N).toFixed(1)} 連頂${(best/N).toFixed(1)} 漏${(m/N).toFixed(1)} 錯${(wr/N).toFixed(1)} 搶話${(er/N).toFixed(1)} 脾氣${(sp/N).toFixed(1)} 挑戰${Math.round(ch/N*100)}%${to?' 卡住'+to:''}`)}return out.join('\n')};
