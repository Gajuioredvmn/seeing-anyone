// 脾氣：每個人混在普通問題裡的難法，還有挑戰、辣度、翻臉
import {D,INK,RED,GOLD,TEAL,CREAM,PI,TAU,cl,mix,sm,eo,ei,back,rnd,pick,shp,cut,box,elp,dot,tx,tw,F1,F2,FK,at,alpha,burst,fill,pol,curl,seedAt} from './ink.js';
import {A} from './audio.js';
import {tile,wid} from './tile.js';
// 每個人自己的挑戰：n 要幾次；沒有 n 的是「一次都不能」
export const CH={
 gu:{s:'搶在她講完前頂 4 次',h:'搶話',k:'early',n:4},
 bo:{s:'一次都沒插嘴',h:'不插嘴',k:'rude'},
 shen:{s:'打破 3 張獎狀',h:'破獎狀',k:'brk',n:3},
 duo:{s:'把「屁」丟回去 4 次',h:'還他屁',k:'pi',n:4},
 po:{s:'一次都沒被紅線絆到',h:'不被絆',k:'tug'},
 san:{s:'看著英文補對 4 次',h:'懂英文',k:'en',n:4},
 all:{s:'神回 5 次',h:'神回',k:'god',n:5},
};
const val=(B,c)=>c.k==='god'?B.gods:B.stat[c.k]||0;
export const chOK=(k,B)=>{const c=CH[k];return !c||(c.n?val(B,c)>=c.n:!val(B,c))};
// 辣度：1 小辣（原本的故事）2 中辣 3 大辣
export const HOT=[null,{n:'小辣',spd:1,hp:1},{n:'中辣',spd:1.14,hp:1.08},{n:'大辣',spd:1.3,hp:1.16}];
// 同樣的辣，每個人辣的程度要分開調
const HK={gu:[1.06,1,1],bo:[1.26,1.27,1.36],shen:[1.12,1.16,1.32],duo:[1.18,1.32,1.85],po:[.94,1.02,1.08],san:[1.15,1.08,1.24]};
export const hspd=(k,h)=>HOT[h].spd*(HK[k]?HK[k][h-1]:1);
export const chili=(x,y,z,on=1,r=0)=>at(x,y,r,z,()=>{shp([[-6,-16],[8,-14],[13,-2],[7,14],[-10,24],[-2,10],[-7,-2]],on?'#e8321c':'#b9ad94',3.2);cut([[1,-15],[4,-24]],5,on?'#4f9a4a':'#8f8468',.8,.4);if(on)cut([[4,-9],[7,1],[4,9]],2.6,CREAM,.3,.1)});
// 英文單字：三叔撂的
export const EN={'不':'NOT','很':'VERY','最':'THE BEST','有夠':'SUPER','比我':'THAN ME','好':'SO','從不':'NEVER','太':'TOO','就':'JUST','真的':'REALLY','要':'WILL','再也不':'NEVER AGAIN','越來越':'MORE & MORE'};
// 第一次遇到，會停下來講一次
const SAY={gu:'殼蓋住字了，點一下撥掉！',bo:'大伯最討厭插嘴，手先放開',shen:'獎狀擋著！拿碗裡的字丟她',duo:'他亂加字！把「屁」也夾掉',po:'紅線綁住了，先劃斷它！',san:'他撂英文！看不懂就等它翻面'};
const Qs=['gu','bo','shen','duo','po','san'];
const note=(B,s,y,k=1)=>{const w=tw(s,21,F2)+34;alpha(k,()=>at(200,y+Math.sin(B.rt*8)*2,-.015,1,()=>{shp(box(-w/2,-19,w,38),'#ffe14a',4.2,{pol:1});tx(s,0,0,21,{c:'#7a1410'})}))};
const midX=S=>S.tk.filter(t=>!t.g);
const learn=(B,id)=>{const c=B.o.tch;if(c)c['t_'+id]=1};
const fresh=(B,id)=>B.mode==='story'&&B.o.tch&&!B.o.tch['t_'+id];
// 殼：剖開的瓜子
const husk=(x,y,z,r,k=1)=>at(x,y,r,z/60*k,()=>{for(const s of[-1,1])at(s*9,0,s*.34,1,()=>{shp([[0,-36],[13,-14],[14,10],[0,34],[-14,10],[-13,-14]],'#2f2420',4);cut([[-6,-20],[-8,12]],5,CREAM,.5,.4);cut([[5,-22],[7,14]],4,'#8a7a68',.5,.4)});for(const[a,b,q]of[[-30,-22,3],[31,-12,2.4],[-26,24,2.6],[27,26,3.2]])dot(a,b,q,q,'#d8efe8')});
// 裱框的獎狀，拿在胸前
export const frame1=(s,hp,sk=0)=>{shp(box(-78,-46,156,92),'#c98a3a',5,{pol:1});shp(box(-68,-37,136,74),'#fff4cf',3,{pol:1});D.g.strokeStyle='#c8301f';D.g.lineWidth=2.4;D.g.strokeRect(-62,-31,124,62);tx('獎　狀',0,-19,13,{c:'#7a4a24',f:F1});tx(s,0,5,s.length>4?18:27,{c:'#b3201a',f:F1});dot(48,20,9,9,RED);tx('印',48,20,9,{c:CREAM});
 if(sk>0){cut([[-30,-40],[-18,-12],[-34,8],[-14,38]],4,INK,.5,.3);cut([[-18,-12],[6,-18],[20,-34]],3,INK,.5,.2)}if(sk>1){cut([[40,-40],[24,-8],[42,12],[30,38]],4,INK,.5,.3);cut([[24,-8],[-6,2]],3,INK,.5,.2)}
 cut([[-60,30],[-20,-34]],10,'#ffffff55',.3,.3)};
const AW=['全勤第一名','孝順獎','數學滿分','跑步冠軍','模範兒子','優等'];
export const T={
 CH,HOT,
 lv(B){const h=B.heat;return cl((h>=3?2:1)+(B.ph?1:0)+(B.rage?1:0)+(B.cold?1:0)-(B.warm_?1:0),1,3)},
 // 這一題要不要發作
 roll(B){const id=B.id;if(!Qs.includes(id)||B.mode==='show')return 0;const n=B.tq=(B.tq||0)+1,h=B.heat;if(B.choke){B.choke=0;return 0}if(B.warm_&&!B.rage&&n%2)return 0;if(n<2&&h<3&&!B.rage)return 0;return B.rage||h>=3||(h===2||B.ph?n%3!==0:n>=3&&n%2===1)?this.lv(B):0},
 // 發問之前先演一段
 *pre(B,lv){if(B.id==='shen'&&!B.shd){B.shd={hp:lv,max:lv,s:AW[(B.aw=((B.aw??-1)+1))%AW.length],t:0,sh:0};B.set('photo');A.sfx('stamp');B.sh=4;B.bark('tr');yield*B.hear(.8);
   if(lv<2||B.aw%2===0||!B.bowl.length){B.bark('award',{who:'jie'});A.sfx('creep');const G=lv>1?['糗','糗']:['糗'];for(const s of G){if(B.bowl.length>=4)B.bowl.shift();const b={s,k:'shen',h:1};B.bowl.push(b);B.throw_({s,k:'shen'},430,B.L.PY+40,()=>{b.h=0;A.sfx('bloop')},()=>[B.bx(Math.max(0,B.bowl.indexOf(b))),B.L.H-B.L.BOT-84],.36,90);yield .16}yield*B.hear(.4)}
   if(fresh(B,'shen')){B.shT=1;let t=0;B.act={step(dt){t+=dt},draw(){const q=(B.rt*.7)%1,u=sm(cl(q*1.5)),i=B.bowl.length-1;if(i<0)return;const x0=B.bx(i),y0=B.L.H-B.L.BOT-84;for(let k=0;k<9;k++)dot(mix(x0,B.x,k/9),mix(y0,B.L.CY+B.R*1.8,k/9),3.4,3.4,'#ffe14a');tile(B.bowl[i].s,B.bowl[i].k,mix(x0,B.x,u),mix(y0,B.L.CY+B.R*1.8,u),40,{sh:0});note(B,SAY.shen,B.L.PY-6);tx('堂哥偷塞給你的',200,B.L.PY+30,16,{f:FK,c:CREAM,s:INK,sw:4})}};yield()=>!B.shd||t>12;B.act=null;learn(B,'shen');yield .5}
   B.set('idle')}},
 begin(B,S,lv){const id=S.who;S.tm={id,lv,t:0,on:1};const m=S.tm,L=S.tk.filter(t=>t.s!=='□');const best=B.best_(S);m.key=best&&best.k==='pick'?S.tk.filter(t=>best.rm.includes(t.i)):[];m.new=fresh(B,id);
  if(id==='gu'){m.sh=[];m.n=lv;m.w=.12;m.wave=lv>2?1:0}
  else if(id==='bo'){const W=[[],[[.5,1.45]],[[.35,1.3],[2.6,3.4]],[[.25,1.2],[2,2.9],[4.3,5]]][lv];m.win=W;m.lt=0;B.boR=1}
  else if(id==='duo'){m.n=lv;m.w=.1}
  else if(id==='po'){m.th=[];const R=L.filter(t=>!m.key.includes(t)),k=m.key[0]||L[0];const far=R.slice().sort(()=>Math.random()-.5);if(far[0])m.th.push({a:k,b:far[0],t:-.1});if(lv>1&&far[1])m.th.push({a:far[1],b:lv>2?k:far[2]||far[0],t:-.35});m.re=lv>2?1:0;A.sfx('tie',{at:S.dv*.9})}
  else if(id==='san'&&S.of){m.en=1;S.of.forEach((o,i)=>{o.en=EN[o.s];o.eo=lv>1?i*.7:0;o.ew=1})}else S.tm=null},
 step(B,S,dt){const m=S.tm;if(['scold','spit','fart','line'].includes(B.st)&&B.stT>.95&&!B.act&&(S.st==='live'||S.st==='say'))B.set(S.st==='live'?'wait':'say');
  if(S.st==='live'&&S.o.tr!==undefined&&!S.slw&&S.ft>S.T*.56&&!B.act){S.slw=1;B.sn=(B.sn||0)+1;if(B.sn%2===1&&!B.hold){B.bark('slow',{soft:1});if(S.who==='gu'&&B.heat>1){S.ft+=S.T*.1;B.say('催！',330,B.L.PY-B.S.z,{z:26,c:'#ff9d7a',L:.7})}}}
  if(B.shd){const s=B.shd;s.sh=Math.max(0,s.sh-dt*4);if(S.st==='live'&&B.ph&&S.ft>S.T*.5){B.hp=Math.min(B.max,B.hp+B.max*.012*dt);s.w=(s.w||0)-dt;if(s.w<=0){s.w=.7;B.say('面子 +',B.x+rnd(-70,70),B.L.CY-40,{z:19,c:'#ffe14a',L:.7})}}}
  if(!m)return;m.t+=dt;const live=S.st==='live',go=live||S.st==='say';
  if(m.new&&live&&!S.tfz&&(m.id==='gu'?m.sh.some(s=>s.k>=1):m.id==='duo'?S.tk.some(t=>t.jk):m.id==='po'?m.t>.4:m.id==='san'))S.tfz=1;
  if(m.id==='gu'){if(live){m.w-=dt;if(m.w<=0&&m.n>0){m.w=.34;m.n--;const C=midX(S).filter(t=>t.on&&!m.sh.some(s=>s.t_===t&&!s.go));const t=(m.sh.length%2===0&&m.key.find(k=>C.includes(k)))||pick(C);if(t){m.sh.push({t_:t,k:0,x:rnd(-5,5),y:rnd(-4,4),r:rnd(-.5,.5)+(Math.random()<.5?PI/2:0),fx:B.x+10,fy:B.L.CY+42});A.sfx('spit');if(m.sh.length===1){B.set('spit');if((B.gun=(B.gun||0)+1)%2)B.bark('tr',{quiet:1,soft:1})}}}
     if(m.n===0&&m.wave&&!m.sh.some(s=>!s.go)){m.wave=0;m.n=2;m.w=.5}}
    for(const s of m.sh){if(s.go){s.vy+=1400*dt;s.gx+=s.vx*dt;s.gy+=s.vy*dt;s.r+=s.vr*dt}else{const a=s.k;s.k=Math.min(1,s.k+dt*5.5);if(a<1&&s.k>=1){A.sfx('tick2');B.sh=Math.max(B.sh,2.5)}if(!go)this.flick(B,S,s,rnd(-1,1))}}if(S.tfz&&!m.sh.some(s=>!s.go)&&m.n===0){S.tfz=0;learn(B,'gu')}}
  else if(m.id==='bo'){if(live&&!S.tfz)m.lt+=dt;const w=m.win.find(w=>m.lt>=w[0]&&m.lt<w[1]),q=live&&(!!w||m.q&&A.talking('bo'));if(q&&!m.q){m.q=1;m.qt=0;B.set('hush');A.sfx('inhale',{v:.5});B.bon=(B.bon||0)+1;B.bark('tr',{quiet:1,soft:1})}if(m.q){m.qt+=dt;m.qe=Math.max(w?w[1]-m.lt:0,A.left('bo'))}if(!q&&m.q){m.q=0;m.go=.5;if(live){B.set('wait');A.sfx('ding',{v:.35,r:.8})}if(m.new){m.new=0;learn(B,'bo')}}m.go=Math.max(0,(m.go||0)-dt)}
  else if(m.id==='duo'){if(live&&m.n>0){m.w-=dt;if(m.w<=0){m.w=.3;m.n--;const L=midX(S),i=S.tk.indexOf(pick(L))+(Math.random()<.5?1:0);const t={s:'屁',i:500+m.n,jk:1,x:B.x+30,y:B.L.CY+50,tx:0,ty:0,on:1,r:rnd(-.1,.1),rj:rnd(6),v:0,a:.2};S.tk.splice(i,0,t);S.T+=.35;B.lay(S);A.sfx('bloop',{r:.7});A.sfx('puff',{v:.6});B.set('fart');for(let j=0;j<4;j++)B.part({k(q,u){alpha(1-u,()=>curl(q.x,q.y,8+u*8,1,4,'#a9b04a',q.a,1.2))},x:200+rnd(-60,60),y:B.L.PY-40,vx:rnd(-40,40),vy:rnd(-70,-20),l:.7,va:2});if(m.n===0||m.lv===1)B.bark('tr',{quiet:1,soft:1})}}if(S.tfz&&!m.n&&!S.tk.some(t=>t.jk&&!t.g)){S.tfz=0;learn(B,'duo')}}
  else if(m.id==='po'){for(const h of m.th){const a=h.t;h.t+=dt;if(a<0&&h.t>=0&&go){A.sfx('string');if(h===m.th[0]){B.set('line');B.bark('tr',{quiet:1,soft:1})}}if(h.cut)h.cut+=dt;h.sh=Math.max(0,(h.sh||0)-dt*4)}if(S.tfz&&!m.th.some(h=>!h.cut)){S.tfz=0;learn(B,'po')}
    if(m.re&&live&&!m.th.some(h=>!h.cut)){m.rw=(m.rw??.75)-dt;const k=m.key.find(t=>!t.g);if(m.rw<=0&&k){m.re=0;const o=midX(S).filter(t=>t!==k);if(o.length){m.th.push({a:k,b:pick(o),t:0});A.sfx('tie');B.say('再綁！',200,B.L.PY-100,{z:28,c:'#ff9d7a',L:.7})}}}}
  else if(m.id==='san'&&S.of){const lv=m.lv,P=[0,2.1,1.9,1.7][lv],f=[0,.6,.7,.8][lv];if(live&&!m.sd){m.sd=1;B.glit=.35;A.sfx('glitch',{v:.5});if((B.sgn=(B.sgn||0)+1)%3===1)B.bark('tr',{quiet:1,soft:1})}for(const o of S.of){const q=((S.t-S.dv*.5+o.eo)%P+P)%P/P,to=q<f?1:0;o.ew+=cl(to-o.ew,-dt*9,dt*9)}if(S.tfz&&m.t>S.dv+3.2){S.tfz=0;learn(B,'san')}}},
 flick(B,S,s,d,vx,vy){if(s.go)return;s.go=1;s.gx=s.t_.x+s.x;s.gy=s.t_.y+s.y;s.vx=vx||(d>=0?1:-1)*rnd(260,520);s.vy=vy||rnd(-420,-240);s.vr=rnd(-12,12);A.sfx('swat',{v:.8})},
 // 回傳 1＝這一下被脾氣吃掉了
 down(B,S,x,y){const m=S.tm,near=Math.abs(y-B.L.PY)<(S.rows>1?S.z+30:S.z*.8+18);
  if(S.who==='bo'&&B.boR&&near&&!B.act&&S.o.tr!==undefined){const talk=S.st==='say'&&S.t<S.dv*.95,q=m&&m.q&&m.qt>.24;if(talk||q){if(m&&m.new){B.say('先聽他講完',200,B.L.PY-88,{z:28,L:.8});return 1}if(S.rud===(talk?'s':m.qe))return 1;const id=talk?'s':'q'+m.win.findIndex(w=>m.lt<w[1]);if(S.rud===id)return 1;S.rud=id;this.rude(B,S);return 1}}
  if(!m)return 0;
  if(m.sh){for(const s of m.sh)if(!s.go&&s.k>.5&&Math.abs(x-B.tx_(S,s.t_)-s.x)<S.z*.52&&Math.abs(y-B.ty_(S,s.t_)-s.y)<S.z*.56){this.flick(B,S,s,s.t_.x-200);B.sweep=1;return 1}}
  if(m.th&&(S.st==='live'||S.st==='say')){for(const h of m.th)if(!h.cut&&h.t>.1){const p=this.arc(S,h);if(p.some(q=>Math.hypot(q[0]-x,q[1]-y)<20)&&y<B.L.PY-S.z*.46){this.snip(B,S,h,x,y);return 1}}}
  return 0},
 rude(B,S){B.stat.rude=(B.stat.rude||0)+1;S.ft+=S.T*.26;S.err=.4;B.combo=0;B.sh=8;B.flash=.3;B.fc='#ff4a30';if(B.heat>2)B.hurt(1);if(B.st!=='chew')B.set('scold');A.sfx('smack2',{v:.8});if(B.gs)B.gs.react('w',1.2);B.say(S.st==='say'?'插嘴！重講！':'插嘴！',200,S.st==='say'?B.L.PY+(S.rows>1?S.z:S.z*.5)+78:B.L.PY-88,{z:S.st==='say'?38:44,c:'#ff7a5a',L:1.1});if(S.st==='say')S.rw=1;B.bark('rude',{now:1})},
 // 劃過去：掃殼、剪線
 move(B,S,x,y,ox,oy){const m=S.tm;if(!m)return 0;
  if(m.sh&&B.sweep){for(const s of m.sh)if(!s.go&&s.k>.5&&Math.hypot(x-s.t_.x,y-s.t_.y)<S.z*.5){this.flick(B,S,s,x-ox)}return 1}
  if(m.th&&m.th.some(h=>!h.cut)){if(B.hold&&(B.hold.k!=='tok'||this.tied(S,B.hold.t)))return 0;for(const h of m.th){if(h.cut||h.t<.1)continue;const p=this.arc(S,h);for(let i=1;i<p.length;i++)if(X(p[i-1],p[i],[ox,oy],[x,y])){this.snip(B,S,h,x,y);if(B.hold&&B.hold.k==='tok'){B.hold.t.x=B.hold.x;B.hold.t.y=B.hold.y;B.hold=null}B.ptr.cut=1;return 1}}return B.hold?0:1}
  return 0},
 up(B){B.sweep=0},
 snip(B,S,h,x,y){h.cut=.001;h.cx=x;h.cy=y;A.sfx('snip');B.sh=3;B.say('剪！',x,y-30,{z:26,L:.5});B.part({k:'burst',x,y,r:26,l:.16,c:CREAM,n:8});S.tm.cn=(S.tm.cn||0)+1},
 tied(S,t){const m=S.tm;return m&&m.th&&m.th.find(h=>!h.cut&&h.t>-.05&&(h.a===t||h.b===t))},
 tug(B,S,t,h){h.sh=1;B.stat.tug=(B.stat.tug||0)+1;if(!S.tfz)S.ft+=S.T*.1;S.err=.3;B.combo=0;A.sfx('string',{r:.7});A.sfx('bad',{v:.5});B.sh=4;const o=h.a===t?h.b:h.a;o.y-=26;o.x+=(t.x-o.x)*.25;B.say('綁住了！',200,B.L.PY+S.z*.5+64,{z:28,c:'#ff9d7a',L:.8});if((B.tgn=(B.tgn||0)+1)%2)B.bark('tug',{soft:1})},
 arc(S,h){const z=S.z,ax=h.a.x,bx=h.b.x,ya=h.a.y-z*.44,yb=h.b.y-z*.44,H=30+Math.min(26,Math.abs(ax-bx)*.14),p=[];for(let i=0;i<=12;i++){const u=i/12;p.push([mix(ax,bx,u),mix(ya,yb,u)-Math.sin(u*PI)*H+(h.sh?Math.sin(u*PI*3+h.t*60)*6*h.sh:0)])}return p},
 // 擋一下：回傳還剩多少傷害
 shield(B,d,n,o={}){const s=B.shd;if(!s)return d;s.hp-=n;s.sh=1;A.sfx(s.hp>0?'clack':'crack',{r:s.hp>0?.7:1});const y=B.L.CY+B.R*1.96;if(s.hp>0){B.say('擋住了！',B.x+rnd(-20,20),y-6,{z:30,c:'#ffe14a',L:.8});B.part({k:'burst',x:B.x,y,r:34,l:.16,c:CREAM,n:8});B.sh=4;return 0}
  B.shd=null;B.stat.brk=(B.stat.brk||0)+1;A.sfx('rip');B.say('破！',B.x,y-10,{z:50,c:'#ffe14a',L:.9});B.sh=9;for(let i=0;i<22;i++)B.part({x:B.x+rnd(-70,70),y:y+rnd(-30,30),vx:rnd(-300,300),vy:rnd(-380,-40),g:760,c:pick(['#fff4cf','#c98a3a','#c8301f']),r:rnd(4,9),l:rnd(.5,1)});if(B.gs)B.gs.react('w',1.2);if(!o.quiet){B.set('hit');B.hb=1;B.bark('brk')}return d*(o.keep??.5)},
 draw(B,S){const m=S.tm,L=B.L,z=S.z;if(!m)return;const go=S.st==='live'||S.st==='say';
  if(m.sh)for(const s of m.sh){if(s.go){if(s.gy<L.H+60)husk(s.gx,s.gy,z,s.r)}else{const t=s.t_,k=eo(s.k),h=B.hold&&B.hold.t===t;if(t.g)continue;const X=mix(s.fx,B.tx_(S,t)+s.x,k),Y=mix(s.fy,B.ty_(S,t)+s.y,k)-Math.sin(s.k*PI)*26;husk(X,Y,z,s.r+(1-s.k)*9,mix(.3,1,s.k))}}
  if(m.id==='bo'&&S.st==='live'){if(m.q){const k=back(cl(m.qt/.2)),h=(S.rows>1?S.z*2+34:S.z+26),g=D.g;g.globalAlpha=.62*cl(m.qt*5);g.fillStyle='#1a0a08';g.fillRect(-10,L.PY-h/2,420,h);g.globalAlpha=1;at(200,L.PY,-.02,k,()=>{tx('還有',-24,0,46,{f:F1,c:CREAM,s:INK,sw:12});for(let i=0;i<=(m.qt*4|0)%3;i++)dot(42+i*19,12,8.5,8.5,INK),dot(42+i*19,12,5.5,5.5,CREAM)});const q=cl(m.qe/.95);cut([[200-120*q,L.PY+h/2-7],[200+120*q,L.PY+h/2-7]],7,'#ff8a4a',1,1);if(m.new||(B.bon||0)<4)note(B,m.new?SAY.bo:'他舉手指，先別動',L.PY-h/2-26)}else if(m.go>0)tx('換你！',200,L.PY-(S.rows>1?z+42:z*.5+40)-(.5-m.go)*20,30,{c:'#ffe14a',s:INK,sw:8})}
  if(m.id==='bo'&&m.new&&S.st==='say')note(B,SAY.bo,L.PY-(S.rows>1?z+34:z*.5+44));
  if(m.th)for(const h of m.th){if(h.t<0||!go&&!h.cut)continue;const p=this.arc(S,h),n=p.length;if(h.cut){const u=h.cut*2.2;if(u>1)continue;alpha(1-u,()=>{const k=(n/2)|0,f=q=>[q[0],q[1]+u*u*110];cut(p.slice(0,k).map(f),9,INK,.8,.3);cut(p.slice(0,k).map(f),5,'#e8321c',.8,.3);cut(p.slice(k+1).map(f),9,INK,.3,.8);cut(p.slice(k+1).map(f),5,'#e8321c',.3,.8)});continue}
   const k=cl(h.t*5),q=p.slice(0,Math.max(2,Math.ceil(n*k)));for(const t of[h.a,h.b]){const x=B.tx_(S,t),y=B.ty_(S,t);cut([[x+z*.05,y-z*.48],[x+z*.02,y],[x+z*.05,y+z*.5]],7,INK,.9,.9);cut([[x+z*.05,y-z*.48],[x+z*.02,y],[x+z*.05,y+z*.5]],4,'#e8321c',.9,.9)}
   cut(q,11,INK,.9,.9);cut(q,6.4,'#e8321c',.9,.9);cut(q.map(a=>[a[0],a[1]-1.6]),1.8,'#ff9d8a',.9,.9);
   if(k>=1)for(const t of[h.a,h.b]){const x=B.tx_(S,t),y=B.ty_(S,t)-z*.46;for(const s of[-1,1])shp([[0,0],[s*15,-10],[s*17,4]],'#e8321c',3);dot(x,y,0,0,RED);at(x,y,0,1,()=>{for(const s of[-1,1])shp([[0,0],[s*15,-10],[s*18,3],[s*8,6]],'#e8321c',3);dot(0,0,5,5,'#ff6a4a')})}}
  if(S.tfz&&S.st==='live')note(B,SAY[m.id],m.id==='san'?L.PY+z*.5+124:m.id==='po'?L.PY+z*.5+66:L.PY-z*.5-52);
  else if(!B.o.tch&&0)note(B,'')},
 // 三叔：選項翻面
 opt(o,x,y,z,r,v){const e=o.ew,sx=Math.max(.06,Math.abs(e*2-1));if(e<.5||!o.en)return tile(o.s,'me',x,y,z,{r,v,sx});tile('　　','san',x,y,46,{r,v,sx,sy:1});at(x,y,r,[sx,1],()=>{const L=o.en.split(' ');if(L.length>2)L.splice(0,2,L[0]+' '+L[1]);const q=Math.min(L.length>1?17:23,...L.map(l=>70/tw(l,1,F2)));L.forEach((l,i)=>tx(l,0,(i-(L.length-1)/2)*q*1.06+1,q,{c:'#f4fbff',f:F2}))})},
 // 抬頭：挑戰做到哪了
 hud(B,x,y){const c=CH[B.k];if(!c||B.mode!=='story')return;const v=val(B,c),ok=c.n?v>=c.n:!v,s=c.h+(c.n?' '+Math.min(v,c.n)+'/'+c.n:''),w=tw(s,14,F2)+38;if(c.n&&ok&&!B.chd){B.chd=1;A.sfx('god',{v:.6});B.say('挑戰達成！',200,B.L.TY+30,{z:34,c:'#9fe0b0',L:1.4})}if(!c.n&&!ok&&!B.chf){B.chf=1}
  at(x-w/2,y,.012,1,()=>{shp(box(-w/2,-12,w,24),INK,0,{pol:1});shp(box(-w/2+4,-8,16,16),ok&&c.n?'#4f9a4a':!c.n&&!ok?'#6a5a4a':c.n?'#8a5a2a':'#4f9a4a',0,{pol:1});if(ok)cut([[-w/2+7,0],[-w/2+11,4],[-w/2+18,-6]],3,CREAM,.8,.5);else if(!c.n){cut([[-w/2+7,-4],[-w/2+17,5]],3,CREAM,.8,.8);cut([[-w/2+17,-4],[-w/2+7,5]],3,CREAM,.8,.8)}tx(s,-w/2+26,0,14,{c:ok?'#bfe6c8':c.n?'#ffd8a0':'#b9a690',al:'left'})})},
 // 翻臉：剩兩成五
 *rage(B){B.rage=1;B.set({bo:'scold',duo:'shout'}[B.id]||'say');B.zoom=1.22;B.zx=B.x;B.zy=B.L.CY;B.flash=.5;B.fc='#ff4a30';A.sfx('gong',{r:1.5});A.sfx('crack',{v:.6});B.banner={t:0,s:'翻臉了！',k:B.id};if(B.gs)B.gs.react('w',2);B.bark('rage',{big:1});B.sh=9;if(B.id==='bo')B.drunk=1;yield*B.hear(1.4,.15);B.banner=null;B.set('idle')},
};
const X=(a,b,c,d)=>{const q=(p,q_,r)=>(q_[0]-p[0])*(r[1]-p[1])-(q_[1]-p[1])*(r[0]-p[0]);return q(a,b,c)*q(a,b,d)<0&&q(c,d,a)*q(c,d,b)<0};
