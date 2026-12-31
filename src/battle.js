// 對戰：一句話 → 一排字卡 → 夾、斷、換、補 → 頂回去
import {D,INK,RED,GOLD,TEAL,CREAM,PAPER,NAVY,PI,TAU,cl,mix,sm,eo,ei,back,elas,rnd,pick,shp,cut,box,elp,dot,tx,tw,wrap,F1,F2,FK,at,alpha,rays,burst,fill,boil,clip,pol,rim,curl,seedAt,mc,vol,tube,puff,blob} from './ink.js';
import {Q,BARK,strip,toks,reactId} from './data.js';
import {A} from './audio.js';
import {FOE,poseOf} from './foe.js';
import {lit,held} from './light.js';
import {Guests} from './guest.js';
import {person,leanOver} from './fig.js';
import {EX,E0,toward} from './face.js';
import {head} from './face.js';
import {tile,wid} from './tile.js';
import {emoOf,emote} from './play.js';
// 這些台詞本來就有自己的動作
const NOEM=new Set(['stuff','seed','near','ult','rude','sigh','cup','cheers','miss','pour','low','high','ahh','bottom','empty','left','choke','photo','wall','why','whyend','steal','stink','huh','heard','loud','line','freeze','back','heart','hr','tr','lose','rage','p2']);
import {bg,tableTop} from './set.js';
import {DISH,bowl,ball,seedp} from './prop.js';
import {ACT,cue} from './acts.js';
import {photo} from './photo.js';
import {T as TM,HOT,hspd} from './temper.js';
import {fitWho} from './lay.js';
import {Feast,IT,sticks,bite} from './feast.js';
import {hand} from './hand.js';
import {heart,side,gab} from './heart.js';
export const W=400;
const PUN='，？！。、';
// 每一題先算好：每個答案要怎麼動手
export function decode(q){if(q._d)return q._d;const T=toks(q.q),orig=T.join('');return q._d=q.a.map((a,j)=>{const raw=a[0],body=strip(raw);
  if(q.o){const v=q.o.find(x=>orig.replace('□',x)===body);return{j,k:'fill',v}}
  if(body===orig){const g=[];let i=0,n=0,acc=0;for(const ch of raw){if(PUN.includes(ch)){g.push(acc)}else acc++}const cum=[];T.forEach(t=>{n+=t.length;cum.push(n)});return{j,k:'cut',gaps:g.map(c=>cum.indexOf(c)).filter(c=>c>=0&&c<T.length-1)}}
  if([...body].sort().join('')===[...orig].sort().join('')){for(let i=0;i<T.length;i++)for(let k=i+1;k<T.length;k++){const U=[...T];[U[i],U[k]]=[U[k],U[i]];if(U.join('')===body)return{j,k:'swap',i,n:k}}}
  // 夾：由右往左貪心
  const bt=T.slice(),rm=[];let rest=body;for(let i=bt.length;i--;){if(rest.endsWith(bt[i])){rest=rest.slice(0,-bt[i].length)}else rm.push(i)}return{j,k:'pick',rm:rm.reverse(),bad:rest.length>0}})}
const subseq=(T,body)=>{let r=body;for(const t of T)if(r.startsWith(t))r=r.slice(t.length);return !r};
export class Battle{
 constructor(id,L,o={}){this.id=id;this.L={...L};this.fit(id);this.o=o;this.F=FOE[id];this.mode=o.mode||'story';this.hp=this.hpS=this.max=this.F.hp*(o.hpk||1)*HOT[o.heat||1].hp;this.maxMe=o.me||5;this.me=o.meHp||this.maxMe;this.bowl=[];this.balls=o.balls??3;this.combo=0;this.best=0;this.good=0;this.gods=0;this.t=0;this.rt=0;this.co=[];this.fx=[];this.pop=[];this.S=null;this.act=null;this.hold=null;this.ptr={x:300,y:L.H-L.BOT-190,dn:0,c:0};this.e=EX();this.em=EX();this.st='idle';this.stT=0;this.arms=null;this.ph=0;this.drunk=0;this.stop=0;this.slow=0;this.sh=0;this.zoom=1;this.zx=200;this.zy=L.CY;this.flash=0;this.bub=null;this.stuck=[];this.rest=0;this.dead=0;this.miss=0;this.found=[];this.doo=[];this.tipS=null;this.say_=0;this.ez=o.ez||0;this.heat=o.heat||1;this.spd=(o.spd||1)*hspd(id,this.heat);this.deck={};this.x=200;this.xT=200;this.px=o.px||2;this.k=id;this.lies=[];this.stat={q:0,ok:0,wrong:0,early:0};this.meHit=0;this.gx=0;this.mp=0;this.par={x:0,y:0};this.myArm=myArm;this.cue_=(s,k)=>cue(this,s,k);this.cam={z:1,x:200,y:this.L.CY,tz:1,p:0};if(id!=='ma'&&id!=='duo'){this.gs=new Guests(id,this.L,this.px);this.ft=new Feast(id,this.L,this.px)}}
 get n(){return this.F.n}
 // 換人坐：大小、頭的高度跟著換
 fit(id){const q=fitWho(id,this.L);this.R=q.R;this.L.CY=q.CY}
 // ---- 小工具 ----
 run(g){this.co.push({g,w:0});return this}
 bark(k,o={}){const w=o.who||this.id,L=(BARK[w]||{})[k];if(!L)return 0;const m=this['b_'+w+k]=o.i??((this['b_'+w+k]??(Math.random()*L.length|0))+1)%L.length,id=`${w}.${k}.${m}`;const tx=L[m][0],S=this.S;if(!NOEM.has(k))o={...o,tone:L[m][1]};const go=()=>{const d=A.say(id,{text:tx,who:w,...this.vo(w)});if(!o.quiet)this.talk(tx,w,d,o);return d};
  // 題目唸到一半不可以被自己的其他話蓋掉；主角還在講，就等他講完再接
  if(!o.now&&S&&S.st==='say'&&w===S.who&&A.talking(w)&&A.pos(w,S.vid)!=null)return 0;
  if(o.soft&&(A.talking(w)||this.qd))return 0;
  if(!o.now&&w!=='me'){const O=()=>Object.keys(A.cur).filter(x=>(x!==w||S&&S.mid&&A.cur[x].id===S.mid)&&!/^k\d/.test(x)&&A.left(x)>.05),q=Math.max(0,...O().map(A.left));if(q){if(o.soft)return 0;this.qd=(this.qd||0)+1;this.run((function*(B){yield()=>!O().length;B.qd--;go()})(this));return q+A.len(id,tx)+.05}}
  return go()}
 // 照語氣演：正在挨打就等打完那一下，正在做招式就不搶
 feel(tone){const n=emoOf(tone);if(!n||this.act&&!this.act.cam_)return;this.emo_={n,vr:(this.evn=(this.evn||0)+1)&1};if(['idle','wait','laugh','say','emo','aside'].includes(this.st)){this.emo=this.emo_;this.emo_=null;this.st='';this.set('emo')}}
 // 等大家把話講完；m 至少等多久
 *hear(m=.3,g=.06){yield m;yield()=>!A.any()&&!this.qd;yield g}
 vo(w){return w==='san'?{tel:1}:{}}
 talk(s,w,d,o={}){
  if(w===this.id&&o.tone)this.feel(o.tone);if(w==='me'&&o.tone)this.meE={n:emoOf(o.tone),t:0,d:d+.3};
  const c=A.cur[w],id=c&&c.id;if(w==='me'){this.meB={s,w,id,t:0,d:d+.35,vd:d};return}this.bub={s,w,id,t:0,d:d+.45,vd:d,big:o.big};if(w!==this.id&&this.gs&&this.gs.w.includes(w)){this.bub.g=this.gs.w.indexOf(w);this.gs.talk(w,d+.3)}}
 set(st){if(this.st!==st){this.st=st;this.stT=0}}
 say(s,x,y,o={}){this.pop.push({s,x:cl(x,20+(o.z||30)*s.length*.42,380-(o.z||30)*s.length*.42),y,t:0,L:o.L||.95,z:o.z||30,c:o.c||'#ffe14a',r:o.r??rnd(-.1,.1),vy:o.vy??-24,s2:o.s2})}
 part(o){if(this.fx.length<240)this.fx.push({x:200,y:300,vx:0,vy:0,g:0,l:.6,t:0,r:5,c:CREAM,k:'bit',a:rnd(6),va:rnd(-8,8),...o})}
 face(){const L=this.L;return[this.x,L.CY]}
 // ---- 題目 ----
 draw1(list,key){let d=this.deck[key];if(!d||!d.length){const n=list.length,o=[...Array(n).keys()];for(let i=n;i>1;){const j=Math.random()*i--|0;[o[i],o[j]]=[o[j],o[i]]}const f=o.findIndex(i=>list[i].first);if(f>0&&!this.deck[key+'_']){const[x]=o.splice(f,1);o.unshift(x)}else if(this.deck[key+'_']&&o[0]===this.lastQ&&n>1)o.push(o.shift());
   if(this.o.seen)o.sort((a,b)=>list[a].first&&!this.deck[key+'_']?-1:list[b].first&&!this.deck[key+'_']?1:(this.o.seen(key,a)-this.o.seen(key,b)));
   this.deck[key+'_']=1;d=this.deck[key]=o}const i=d.shift();this.lastQ=i;return i}
 *ask(q,b,o={}){const who=q.who||this.id,T=toks(q.q),dv=A.len(b+'q',q.q);const F=this.F;const phk=this.ph?1:0;
  const S=this.S={q,b,who,o,dv:Math.max(.55,dv),dc:decode(q),t:0,ft:0,wt:0,st:'say',err:0,pen:0,T:(o.T||(mix(F.T[0],F.T[1],phk?1:cl((1-this.hp/this.max)*1.1))*(this.rage?.9:1))+Math.max(0,T.length-6)*.22)*(1+this.ez*.35)/this.spd,k:(o.style||who),res:null,n:T.length,row:o.row||0,z:60};
  S.vid=b+'q';S.on=A.tokOn(T,S.vid,q.q);S.tk=T.map((s,i)=>({s,i,x:this.x,y:this.L.CY+50,tx:0,ty:0,on:0,r:rnd(-.05,.05),rj:rnd(6),v:i+(b.length*3)%5,a:0}));this.lay(S);this.stat.q++;
  if(q.o){S.of=q.o.map((s,i)=>({s,i,x:200,y:this.L.PY+150,tx:200+(i-1)*(o.ow||92),ty:this.L.PY+96,r:rnd(-.06,.06),on:0,v:i+2}));for(let i=S.of.length;i>1;){const j=Math.random()*i--|0;[S.of[i].tx,S.of[j].tx]=[S.of[j].tx,S.of[i].tx]}}
  if(o.tr)TM.begin(this,S,o.tr);this.set(o.pose||'say');A.say(S.vid,{who,text:q.q,...this.vo(who)});if(o.pre)o.pre(S);
  while(S.st!=='done')yield 0;if(this.S===S)this.S=null;return S.res}
 lay(S){const A_=S.tk.filter(t=>!t.g),w=A_.reduce((s,t)=>s+(t.mk?.62:wid(t.s)),0),PY=this.L.PY;if(S.o.scroll){let x=0;for(const t of A_){t.tx=x+(t.mk?.31:wid(t.s)/2)*S.z;t.ty=PY;x+=(t.mk?.62:wid(t.s))*S.z}S.w=x;return}
  let rows=[A_];if(w>8.4){// 斷點不可以剛好在換行的地方
    const bad=new Set();for(const d of S.dc)if(d.k==='cut')d.gaps.forEach(g=>bad.add(g));let best=0,bs=1e9;for(let i=1;i<A_.length;i++){const l=A_.slice(0,i).reduce((s,t)=>s+wid(t.s),0),c=Math.abs(l-w/2)+(bad.has(A_[i-1].i)?4:0);if(c<bs){bs=c;best=i}}rows=S.brk?[A_.filter(t=>t.i<=S.brk),A_.filter(t=>t.i>S.brk)]:[A_.slice(0,best),A_.slice(best)];if(!S.brk)S.brk=A_[best-1].i;rows=rows.filter(r=>r.length)}
  const mw=Math.max(...rows.map(r=>r.reduce((s,t)=>s+(t.mk?.62:wid(t.s)),0)));S.z=Math.min(S.o.zmax||72,372/mw);S.rows=rows.length;rows.forEach((r,j)=>{let x=200-r.reduce((s,t)=>s+(t.mk?.62:wid(t.s)),0)*S.z/2;for(const t of r){const k=(t.mk?.62:wid(t.s))*S.z;t.tx=x+k/2;t.ty=PY+(j-(rows.length-1)/2)*(S.z+13);t.row=j;x+=k}})}
 cur(S){return S.tk.filter(t=>!t.g&&!t.mk&&!t.jk).map(t=>t.s).join('')}
 best_(S){return S.dc.filter(d=>S.q.a[d.j][1]>0&&!d.bad&&(d.k==='pick'?!S.tk.some(t=>t.g&&!t.jk&&!d.rm.includes(t.i)):S.tk.every(t=>!t.g||t.jk))).sort((a,b)=>S.q.a[b.j][1]-S.q.a[a.j][1])[0]}
 wrong(S,s,x,y){this.stat.wrong++;S.err=.36;S.ft+=S.T*(this.tipS?0:.17);A.sfx('bad',{v:.7});this.say(s,x??200,(y??this.L.PY)-52,{z:26,c:'#fff',L:.7});this.combo=0;this.sh=3}
 // 答對（或自爆）
 good1(S,d){A.others();if(['say','ult','shout'].includes(this.st))this.set('wait');const re=this.ph&&d.k==='pick'&&!S.re&&!S.soft&&['gu','duo','po'].includes(this.id)&&S.q.a[d.j][1]>1&&this.k!=='all'&&!(S.o.k&&S.o.k<1)&&Math.random()<.36;if(re)return this.putBack(S);const a=S.q.a[d.j],tier=a[1],early=S.st==='say'&&S.t<S.dv*.96&&!this.tipS,q=1-S.ft/S.T;if(early&&this.id==='gu'&&tier)this.choke=1;if(this.id==='bo'&&this.boR&&!S.rud&&!early&&tier&&q>.55&&!S.soft)S.bon=1.3;S.early=early;S.res={tier,j:d.j,early,q};S.j=d.j;S.st=tier?'win':'self';S.wt=0;S.o_=a[4]||{};
  for(const t of S.tk){t.on=1;t.a=1}
  if(d.k==='swap'){}else{}
  // 標點卡
  const raw=a[0];if(d.k==='cut'||PUN.includes(raw[raw.length-1])){const out=[];let L=S.tk.filter(t=>!t.g),i=0,acc='';for(const ch of raw){if(PUN.includes(ch)){out.push({s:ch,mk:1,i:900+out.length,x:(L[i-1]||L[0]).x+20,y:this.L.PY-30,tx:0,ty:0,on:1,r:0,rj:0,v:0,a:1,row:0})}else{acc+=ch;if(L[i]&&acc===L[i].s){out.push(L[i]);acc='';i++}}}if(i===L.length)S.tk=[...out,...S.tk.filter(t=>t.g)]}
  if(S.o.scroll){S.o={...S.o,scroll:0};S.brk=0}this.lay(S);this.tipS=null;
  const who=S.o_.f?S.who:'me',id=S.b+'m'+d.j;S.md=A.say(id,{who,text:raw,...(who!=='me'?this.vo(who):{})});S.mw=who;S.mid=id;{const V=S.tk.filter(t=>!t.g),o=A.tokOn(V.map(t=>t.s),id,raw);V.forEach((t,i)=>t.sp=t.mk?o[i-1]??0:o[i])}if(who==='me')this.meB=tier===3?null:{s:raw.replace(/。$/,''),w:'me',id,t:0,d:S.md+.35,vd:S.md,big:1};this.mpT=who==='me'?S.md+.4:0;
  if(this.o.onFound&&this.o.onFound(S.b,d.j,tier)){this.found.push([S.b,d.j]);S.newf=1}
  if(!tier){A.sfx('self');this.combo=0;this.say('自爆！',200,this.L.PY-70,{z:44,c:'#c9c0b0'});return}
  if(S.soft){A.sfx('ding',{v:.4,r:.7});return}
  this.combo++;this.best=Math.max(this.best,this.combo);this.good++;this.stat.ok++;if(tier===3)this.gods++;if(early)this.stat.early++;
  if(this.good%4===0&&this.balls<3){this.balls++;this.say('貢丸 +1',66,this.L.H-this.L.BOT-130,{z:18,c:CREAM})}
  if(this.combo%8===0&&this.me<this.maxMe){this.me++;this.say('面子 +1',334,this.L.H-this.L.BOT-140,{z:20,c:'#9fe0b0'})}
  A.sfx('ding',{r:1+Math.min(7,this.combo)*.06});A.sfx('clack',{at:.03});this.sh=4;this.flash=.35;
  const z=tier===3?58:tier===2?44:32,lb=tier===3?'神回！':tier===2?'頂回去！':'閃過';this.say(lb,200,tier===3?this.L.PY+(S.rows>1?112:84):this.L.PY-(S.rows>1?112:84),{z,c:tier===3?'#ffe14a':CREAM,L:1.05,vy:-10});if(S.bon===1.3)this.say('聽完再頂 ×1.3',290,this.L.PY-(S.rows>1?150:122),{z:20,c:'#bfe6e0',L:1.1});if(early){this.say(this.choke?'搶話！她噎到了':'搶話 ×1.5',this.choke?276:300,this.L.PY-(S.rows>1?150:122),{z:22,c:'#ff9d7a',L:1.1});}
  if(this.combo>1)this.say(this.combo+' 連頂',94,this.L.PY-(S.rows>1?150:122),{z:22,c:'#ffd0a0',L:1.1});if(S.newf&&this.mode==='story')this.say('語錄 +1',338,this.L.PY+(S.rows>1?96:62),{z:17,c:'#bfe6e0',L:1.2});
  if(tier===3){this.cutin={t:0,s:raw.replace(/。$/,''),k:S.o_.f?S.who:'me',w:who,id,d:Math.max(.95,S.md+.24),vd:S.md};A.sfx('god')}}
 // 耍賴：把夾掉的字放回來
 putBack(S){S.re=1;const G=S.tk.filter(t=>t.g&&!t.jk),t=G[G.length-1];for(const q of G){q.g=0;q.x=this.x;q.y=this.L.CY+40;q.a=.3}if(this.bowl.length&&this.bowl.at(-1).s===t.s)this.bowl.pop();this.fly=(this.fly||[]).filter(f=>f.ball);this.lay(S);S.st='live';S.t=Math.max(S.t,S.dv+.1);S.ft=Math.max(S.T*.3,Math.min(S.ft,S.T*.42));A.sfx('stamp');A.sfx('nose',{at:.05});this.set('inhale');this.sq=.6;this.say('「'+t.s+'」我放回來！',200,this.L.PY-(S.rows>1?112:84),{z:29,c:'#ff9d7a',L:1});S.bon=1.5}
 lose1(S){// 引信燒完
  S.st='boom';S.wt=0;if(this.gs)this.gs.react('l',1.6);this.miss++;A.sfx('crack');A.hush('me');this.hurt(1);this.combo=0;for(const t of S.tk)if(!t.g){t.vx=rnd(-120,120);t.vy=rnd(180,420);t.va=rnd(-5,5)}for(let i=0;i<26;i++)this.part({x:rnd(60,340),y:this.L.PY+rnd(-20,30),vx:rnd(-260,260),vy:rnd(-320,40),g:600,c:pick(['#d2301d','#ffd84a',CREAM]),r:rnd(3,7),l:rnd(.4,.9)})}
 hurt(n=1){if(this.mode==='show'||this.dead)return;buzz(40);this.me=Math.max(0,this.me-n);this.meHit=1;this.flash=.6;this.fc='#ff4a30';this.sh=12;A.sfx('hurt');this.bark('hurt',{who:'me'});if(this.me<=0&&!this.dead){this.dead=2;this.co=[];this.qd=0;this.run(this.ending(0))}}
 dmg(d,o={}){if(this.dead)return;if(d>7)buzz(18);d*=this.st==='chew'||this.open>0?1.5:1;d*=1+Math.min(.5,(this.combo-1)*.05)*(this.combo>1);this.hp=Math.max(0,this.hp-d);const[x,y]=o.at||this.face();this.sh=5+d*.5;if(this.gs)this.gs.react(d>13?'w':'l',d>13?1.5:.9);this.hv=(this.hv||0)+1;this.stop=o.stop??Math.min(.13,.03+d*.005);A.sfx(d>13?'smack2':'smack',{v:cl(.5+d*.04)});this.gx=pick([-1,1])*cl(d/14,.4,1);this.sq=1;
  this.part({k:'burst',x,y:y+8,r:34+d*2.6,l:.2,c:d>13?'#ffe14a':CREAM,n:9});for(let i=0;i<4+d*.6;i++)this.part({x,y,vx:rnd(-300,300),vy:rnd(-320,60),g:720,c:pick(['#d2301d','#ffd84a',CREAM]),r:rnd(3,7),l:rnd(.4,.8)});
  if(this.hp<=0&&this.mode!=='all'){this.dead=1;this.co=[];this.S=null;this.act=null;this.run(this.ending(1))}}
 hit(d,o={}){this.set(o.st||'hit');if(!o.quiet)this.hb=1;this.dmg(d,o)}
 // 結束
 *ending(w){this.qd=0;this.S=null;this.act=null;this.tipS=null;A.hush();if(w){this.slow=.9;this.zoom=1.5;this.zx=this.x;this.zy=this.L.CY;this.set('hit');A.sfx('gong');A.music('');yield 1.15;this.zoom=1.18;this.set('lose');this.bark('lose',{big:1,now:1});yield*this.hear(1.5,.45)}else{A.music('');this.set('laugh');A.sfx('gong',{r:.7});yield .7;this.bark('win',{big:1,now:1});yield*this.hear(.6,.3);this.bark('lose',{who:'me'});yield*this.hear(.6,.45)}this.over=1;this.o.done&&this.o.done(!!w,this)}
 // ---- 主流程 ----
 *story(){const F=this.F,L=Q[this.id];let nq=0;this.o.intro!==0&&(yield*this.intro());let i=0;while(!this.dead){const pat=F.pat[this.ph];for(const s of pat){if(this.dead)return;
    if(!this.ph&&this.hp<=this.max*.5){this.ph=1;yield*this.phase2();break}
    if(this.id==='gu'&&this.stat.ok===2&&this.o.tch&&!this.o.tch.ball){this.o.tch.ball=1;yield*this.teachBall()}
    if(s==='q'){yield*this.oneT(L.list,`${this.id}_l`);nq++;if(!this.rage&&!this.dead&&(nq===3||nq===8))yield*side(this,nq===3?0:1);else if(!this.rage&&!this.dead&&(nq===5||nq===11||nq>11&&nq%6===5))yield*gab(this)}else if(ACT[s]&&!(this.rage&&s==='ult'))yield*ACT[s](this);if(!this.hrt&&!this.dead&&this.hp<=this.max*.74){this.hrt=1;yield*heart(this)}
    if(!this.ph&&this.hp<=this.max*.5){this.ph=1;yield*this.phase2();break}if(!this.rage&&this.ph&&this.hp<=this.max*.25&&!this.dead)yield*TM.rage(this)}}}
 *oneT(L,key){const lv=TM.roll(this);if(lv)yield*TM.pre(this,lv);return yield*this.one(L,key,{tr:lv})}
 // 教一次：張嘴的時候塞貢丸
 *teachBall(){const L=this.L;this.forceOpen=1;this.set('say');let t=0,w=0;const b0=this.balls=Math.max(1,this.balls);this.act={step:dt=>{t+=dt;w-=dt;if(w<=0&&this.st!=='chew'){this.set('say');w=this.bark('idle')+.35}},draw:()=>{if(this.st==='chew')return;const q=(this.rt*.6)%1,u=sm(cl(q*1.4)),x=mix(62,200,u),y=mix(L.H-L.BOT-80,L.CY+34,u)-Math.sin(u*PI)*30;for(let i=0;i<9;i++){const k=i/9;dot(mix(62,200,k),mix(L.H-L.BOT-80,L.CY+34,k)-Math.sin(k*PI)*30,3.4,3.4,'#ffe14a')}if(!this.hold)ball(x,y,15);const s='她嘴巴開著！把貢丸丟進去',wd=tw(s,21,F2)+32;at(200,L.PY+6,-.02,1,()=>{shp(box(-wd/2,-20,wd,40),'#ffe14a',4.4,{pol:1});tx(s,0,0,21,{c:'#7a1410'})});tx('講到一半塞住，那句就不算',200,L.PY+44,16,{f:FK,c:CREAM,s:INK,sw:4})}};
  yield()=>this.st==='chew'||t>14;this.act=null;this.forceOpen=0;if(this.st==='chew'){yield .5;this.say('碗裡的字，也可以拖去打她',200,L.PY+20,{z:21,c:CREAM,L:2.2,vy:-6});yield()=>this.st!=='chew'}this.set('idle');yield .3}
 *intro(){this.set('say');this.bark(this.heat>1?'again':'start');yield*this.hear(.5,.2)}
 *phase2(){this.set('inhale');A.sfx('gong',{r:1.3});this.banner={t:0,s:'認真了！',k:this.id};this.bark('p2',{big:1});this.sh=6;yield*this.hear(1.5,.2);this.banner=null}
 *one(list,key,o={}){const i=this.draw1(list,key),q=list[i],b=key+i;if(q.first&&this.o.teach&&!this.taught){this.taught=1;o={...o,teach:1};this.tipS=1}
  const S0=this.ask(q,b,o);let r=S0.next();while(!r.done){yield r.value;r=S0.next()}yield*this.after(q,b,r.value);return r.value}
 // 反應
 *after(q,b,res){if(!res||res.stuff)return;const who=q.who||this.id;if(res.boom){this.set('laugh');this.bark('ok',{who:this.o.barkWho||who});yield*this.hear(.8,.1);this.set('idle');yield .1;return}
  const a=q.a[res.j],rid=reactId(b,q,res.j);let d=.6;if(a[2]){if(A.any()||this.qd)yield*this.hear(0);d=A.say(rid,{who,text:a[2],...this.vo(who)});this.talk(a[2],who,d,{tone:a[3]})}if(res.tier===0){this.set('laugh')}this.open=d;yield*this.hear(.5,0);if(who==='bo'&&res.tier&&this.boR&&!this.rage&&(this.cm=(this.cm||0)+1)===2){this.bark('calm');yield*this.hear(.3)}if(this.st!=='chew')this.set('idle');this.open=0;const gd=res.tier===3&&this.k!=='all'&&!this.rage&&!this.dead&&(this.gq=(this.gq||0)+1)%3===2;if(gd){this.bark('good',{who:'me'});yield*this.hear(.3,0)}yield this.rage?.03:.08}
 // ---- 每一格 ----
 step(dt0){this.rt+=dt0;let dt=dt0;if(this.stop>0){this.stop-=dt0;dt=0}else if(this.slow>0){this.slow-=dt0;dt=dt0*.3}this.t+=dt;this.stT+=dt;if(this.emo_&&this.st==='hit'&&this.stT>1.05){if(A.left(this.id)>.7){this.emo=this.emo_;this.set('emo')}this.emo_=null}if(this.st==='emo'&&this.stT>.45&&!A.talking(this.id))this.set(this.S&&this.S.st==='live'?'wait':'idle');if(this.meE&&(this.meE.t+=dt)>this.meE.d)this.meE=null;this.dt=dt;A.tick(dt0);
  for(const c of[...this.co]){c.w-=dt;if(c.w>0||(c.f&&!c.f()))continue;c.f=null;const r=c.g.next();if(r.done){const i=this.co.indexOf(c);if(i>=0)this.co.splice(i,1)}else if(typeof r.value==='function')c.f=r.value;else c.w=r.value||0}
  this.stepS(dt);if(this.id==='po')this.stepPhoto(dt0);if(this.act&&this.act.step)this.act.step(dt);
  if(this.doo.length){if(this.frzT)this.dooT=0;else if((this.dooT=(this.dooT||0)+dt0)>7){this.doo=[];this.dooT=0}}
  if(this.glit>0&&!this.frzT)this.glit=Math.max(0,this.glit-dt0);
  for(let i=this.fx.length;i--;){const p=this.fx[i];p.t+=dt0;if(p.t>p.l){this.fx.splice(i,1);continue}p.vy+=p.g*dt0;p.x+=p.vx*dt0;p.y+=p.vy*dt0;p.a+=p.va*dt0}
  for(let i=this.pop.length;i--;){const p=this.pop[i];p.t+=dt0;p.y+=p.vy*dt0;if(p.t>p.L)this.pop.splice(i,1)}
  for(let i=this.stuck.length;i--;){const p=this.stuck[i];p.t+=dt0;if(p.t>p.l)this.stuck.splice(i,1)}
  for(const k of['bub','meB']){const b=this[k];if(!b)continue;b.t+=dt0;vis(b);if(b.t>b.d&&!(b.id&&A.pos(b.w,b.id)!=null&&A.talking(b.w)))this[k]=null}if(this.cutin){vis(this.cutin);if((this.cutin.t+=dt0)>this.cutin.d)this.cutin=null}if(this.banner)this.banner.t+=dt0;
  if(this.shd)this.shd.t+=dt0;if(this.rage&&!this.dead&&(this.pf=(this.pf||0)-dt0)<0){this.pf=.34;const s=this.pfs=-(this.pfs||1),R=this.R;this.part({k(q,u){alpha((1-u)*.9,()=>{curl(q.x,q.y,7+u*11,1,5.4,INK,q.a,1.25);curl(q.x,q.y,7+u*11,1,2.8,CREAM,q.a,1.25)})},x:this.x+s*R*.95,y:this.L.CY-R*.3,vx:s*rnd(30,60),vy:rnd(-70,-40),l:.75,va:s*2})}if(this.gs)this.gs.step(dt0);this.mpT=Math.max(0,(this.mpT||0)-dt0);this.mp+=((this.mpT>0?1:0)-this.mp)*Math.min(1,dt0*16);
  this.sh=Math.max(0,this.sh-dt0*34);this.flash=Math.max(0,this.flash-dt0*3.4);if(this.flash<=0)this.fc=null;this.zoom+=((this.dead===1?this.zoom:1)-this.zoom)*Math.min(1,dt0*5);this.hpS+=(this.hp-this.hpS)*Math.min(1,dt0*6);this.meHit=Math.max(0,this.meHit-dt0*1.1);this.gx*=Math.exp(-dt0*9);this.sq=Math.max(0,(this.sq||0)-dt0*4);this.x+=(this.xT-this.x)*Math.min(1,dt0*9);this.hb=Math.max(0,(this.hb||0)-dt0*2);
  // 表情
  const v=A.mouth(this.id),P=poseOf(this.id,this.st,this.stT+(['idle','wait','say'].includes(this.st)?this.rt*0+this.t:0),v,this);this.P=P;toward(this.e,{...P.e,hb:Math.sin(this.rt*22)*this.hb*1.2},dt0,this.st==='hit'?26:13);const T=P.a;if(!this.arms)this.arms=T.map(a=>({...a}));else T.forEach((a,i)=>{const o=this.arms[i];if(a.off||o.off||o.x===undefined)this.arms[i]={...a};else{const k=1-Math.exp(-dt0*(this.st==='hit'?30:this.stT<.3?15:24)),n={...a};for(const q of['x','y','ex','ey','z'])if(a[q]!==undefined)n[q]=mix(o[q]??a[q],a[q],k);if(a.dir!=null){const d0=o.dir??a.dir,d=Math.atan2(Math.sin(a.dir-d0),Math.cos(a.dir-d0));n.dir=d0+d*k}this.arms[i]=n}});const sh=P.sh||[0,0];this.shd_=this.shd_||[0,0];for(const i of[0,1])this.shd_[i]+=((sh[i]||0)-this.shd_[i])*Math.min(1,dt0*16);
  if(P.slam&&!this.slam_&&this.ft){this.ft.bump(P.slam,this.x);this.sh=Math.max(this.sh,P.slam*5)}this.slam_=P.slam||0;
  if(P.fx&&!this.fx_)this.part({k(q,u){seedp(q.x,q.y,1.5,q.a)},x:this.x+P.fx.x*this.R/100,y:this.L.CY+P.fx.y*this.R/100,vx:rnd(-50,-20),vy:rnd(-60,-20),g:520,va:12,l:.42});this.fx_=P.fx||0;
  this.look(dt0);this.camStep(dt0);this.hm=(this.hm||0)+((this.hmT||0)-(this.hm||0))*Math.min(1,dt0*3.4);if(this.pal&&(this.pal.t+=dt0)>this.pal.d)this.pal=null;if(this.ft){this.ft.calm=!!this.act;this.ft.step(dt0)}
  {const q=this.spr=this.spr||{ti:[0,0],ya:[0,0],pi:[0,0],ln:[0,0]},hd=this.st==='hit',K=hd?420:190,C=hd?21:17,go=(n,to)=>{const z=q[n];let d=Math.min(dt0,.034);for(let i=0;i<2;i++){z[1]+=((to-z[0])*K-z[1]*C)*d/2;z[0]+=z[1]*d/2}return z[0]};this.e.ti=go('ti',P.e.ti||0);this.e.ya=go('ya',P.e.ya||0);this.e.pi=go('pi',P.e.pi||0);this.lean=go('ln',P.lean||0);this.e.hb+=cl(q.ti[1]*.22+q.ya[1]*.12,-1.4,1.4)}
  const mv=A.mouth('me'),h=1-this.me/this.maxMe,S=this.S,hot=S&&S.st==='live'&&S.ft/S.T>.62;toward(this.em,this.meE&&this.meE.n?EX({...emote(this.meE.n,'me',this.meE.t,mv,this,0).e,mo:mv*.9}):this.meHit>.15?EX({hp:0,el:.1,er:.1,ba:-.8,te:1,mw:1.3,red:.6,sh:this.meHit,ti:-.1}):S&&S.st==='win'?EX({el:.7,er:.9,ba:.5,br:.3,mc:.9,mo:mv*.8,pi:.1,ti:.06}):hot?EX({el:1.3,er:1.3,br:.7,ba:-.6,te:1,sw:1,sh:.25}):EX({el:1-h*.2,er:1-h*.2,ly:-.4,lx:cl((this.ptr.x-300)/200,-1,0),ba:-h*.6,mc:.25-h*.7,sw:h>.6?.8:0,mo:mv*.8}),dt0);
  const p=this.ptr,rx=394,ry=this.L.H-this.L.BOT-232;if(!p.dn&&!this.hold){p.x+=(rx+Math.sin(this.rt*1.3)*4-p.x)*Math.min(1,dt0*6);p.y+=(ry+Math.sin(this.rt*1.7)*3-p.y)*Math.min(1,dt0*6)}p.c+=((p.dn?1:0)-p.c)*Math.min(1,dt0*24);if(this.hold){const h=this.hold;h.x+=(p.x-h.x)*Math.min(1,dt0*28);h.y+=(p.y-14-h.y)*Math.min(1,dt0*28)}if(this.trail){this.trail.forEach(q=>q[2]+=dt0);while(this.trail.length&&this.trail[0][2]>.16)this.trail.shift()}
  for(const f of[...this.fly||[]]){f.t+=dt0/f.d;if(f.t>=1){this.fly.splice(this.fly.indexOf(f),1);f.end&&f.end()}}
 }
 stepS(dt){const S=this.S;if(!S)return;
  // 發問：S.t 就是他唸到第幾秒。被插嘴的話，等他罵完，從頭再講一次
  if(S.st==='say'&&S.rw){S.t=0;if(!A.any()){S.rw=0;S.tk.forEach(t=>{if(!t.g)t.on=0});this.set(S.o.pose||'say');A.say(S.vid,{who:S.who,text:S.q.q,...this.vo(S.who)})}}
  else{const p=S.st==='say'?A.pos(S.who,S.vid):null;if(p!=null)S.t=p;else S.t+=dt}
  if(S.st!=='done')TM.step(this,S,dt);S.err=Math.max(0,S.err-dt);S.tk.forEach((t,i)=>{if(!t.on&&!S.rw&&S.t>=(S.on[t.i]??0)-.03){t.on=1;t.a=0;t.x=this.x;t.y=this.L.CY+46;A.sfx('tok',{v:S.o.slam?.5:.3,r:S.o.slam?.7:.9+i*.03});if(S.o.slam)this.sh=Math.max(this.sh,2.6)}if(t.on&&!t.g&&S.st!=='boom'){t.a=Math.min(1,t.a+dt*6);const k=1-Math.exp(-dt*(S.st==='win'?22:15));const dx=this.ph&&S.k==='duo'&&S.st==='live'?Math.sin(S.t*2.6)*Math.max(0,(392-S.z*(S.tk.filter(t=>!t.g).length+.2))/2-2):0;t.x+=(t.tx+dx-t.x)*k;t.y+=(t.ty-t.y)*k}});if(S.of)for(const o of S.of){if(S.t>S.dv*.5){o.on=1;if(!o.h){o.x+=(o.tx-o.x)*Math.min(1,dt*14);o.y+=(o.ty-o.y)*Math.min(1,dt*14)}}}
  if(S.st==='say'){if(!S.rw&&S.t>=S.dv+.05){S.st='live';if(this.st==='say'||S.o.pose&&this.st===S.o.pose)this.set('wait')}}
  else if(S.st==='live'){if(S.o.scroll){S.sx-=S.o.scroll*dt;if(S.sx+S.w<-10)this.lose1(S)}else{if(this.pals&&this.pals.length&&!S.hlp&&S.ft>S.T*.68&&!this.pal){const i=this.pals.findIndex(p=>p!==S.who);if(i>=0){const p=this.pals.splice(i,1)[0];S.hlp=1;S.ft=S.T*.18;A.sfx('slide');const d=this.bark('help',{who:p});this.pal={id:p,t:0,d:d+.6};if(this.bub)this.bub.g=0;this.say('幫你擋一下！',200,this.L.PY-64,{z:28,c:'#9ff0b0',L:1.2})}}const f=this.tipS||this.frz||S.tfz||S.tm&&S.tm.q?0:1;S.ft+=dt*f;if(S.of&&this.ph&&!S.sw_&&S.ft>S.T*.34){S.sw_=1;this.glit=.5;A.sfx('glitch',{v:.6});const a=S.of[0].tx;S.of[0].tx=S.of[1].tx;S.of[1].tx=S.of[2].tx;S.of[2].tx=a}if(S.ft>=S.T)this.lose1(S)}}
  else if(S.soft&&S.st==='win'){S.wt+=dt;if(S.wt>Math.max(1.2,S.md||1)+.2&&!(S.mw&&A.pos(S.mw,S.mid)!=null&&A.talking(S.mw)))S.st='done'}
  else if(S.st==='win'||S.st==='self'){S.wt+=dt;const on=S.wt<S.md+2.4&&A.pos(S.mw,S.mid)!=null&&A.talking(S.mw);if(S.wt>(S.st==='self'?.75:.6)&&!on&&!S.fl){S.fl=1;S.f0=S.wt;S.tk.forEach(t=>{t.fx=t.x;t.fy=t.y});A.sfx('whoosh')}if(S.fl&&S.wt>S.f0+.2){this.impact(S)}}
  else if(S.st==='boom'){S.wt+=dt;for(const t of S.tk)if(t.vx!==undefined){t.vy+=900*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.r+=t.va*dt}if(S.wt>.75){S.res={boom:1};S.st='done'}}}
 impact(S){S.st='done';if(S.res.tier===0){this.hurt(1);return}const a=S.res,base=[0,5,9,14][a.tier]*(S.o.k||1),d=base*(S.bon||1)*(a.early?1.5:1)*(a.q>.7&&!a.early?1.15:1);S.tk.filter(t=>!t.g&&!t.mk).slice(-3).forEach((t,i)=>this.stuck.push({s:t.s,k:'win',x:rnd(-50,50),y:rnd(-60,50),r:rnd(-.6,.6),t:0,l:1+i*.15,z:26}));if(S.o.noDmg){this.set('hit');this.hb=1;this.sh=6;A.sfx('smack');return}if(this.shd){const r=TM.shield(this,d,a.tier===3?9:1,{quiet:1,keep:a.tier===3?1:.6});if(!r)return;this.hit(r);return}this.hit(d)}
 // ---- 手指 ----
 rowY(S,j){return this.L.PY+(j-((S.rows||1)-1)/2)*(S.z+13)}
 down(x,y){const p=this.ptr;p.dn=1;p.sx=p.x=x;p.sy=p.y=y;p.t=this.rt;this.trail=[[x,y,0]];if(this.dead)return;if(this.act&&this.act.down&&this.act.down(x,y))return;const L=this.L,S=this.S;
  if(S&&(S.st==='live'||S.st==='say')&&TM.down(this,S,x,y))return;
  if(S&&(S.st==='live'||S.st==='say')){let b=null,bd=1e9;for(const t of S.tk){if(t.g||!t.on||t.mk)continue;const w=wid(t.s)*S.z/2+3,h=S.z/2+4,X=this.tx_(S,t),Y=this.ty_(S,t);if(Math.abs(x-X)<w&&Math.abs(y-Y)<h&&t.s!=='□'){const d=Math.abs(x-X)/w;if(d<bd){bd=d;b=t}}}
   if(b&&Math.abs(y-this.ty_(S,b))>S.z*.36&&S.dc.some(d=>d.k==='cut'))b=null;
   if(b&&!S.o.scroll){this.hold={k:'tok',t:b,s:b.s,x:b.x,y:b.y,st:b.jk?'fart':S.k,v:b.v};A.sfx('pick',{v:.7});return}
   if(S.of)for(const o of S.of)if(o.on&&!o.g&&Math.abs(x-o.x)<wid(o.s)*27+5&&Math.abs(y-o.y)<34){o.h=1;o.sn=o.en&&o.ew>.5;this.hold={k:'of',o,s:o.s,x:o.x,y:o.y,st:'me',v:o.v};A.sfx('pick',{v:.7});return}}
  const by=L.H-L.BOT-62;for(let i=this.bowl.length;i--;){const bx=this.bx(i);if(Math.abs(x-bx)<21&&Math.abs(y-(by-22))<28){this.hold={k:'bowl',i,s:this.bowl[i].s,x:bx,y:by-22,st:this.bowl[i].k,v:1};A.sfx('pick',{v:.7});return}}
  if(Math.hypot(x-62,y-(L.H-L.BOT-72))<60){if(this.balls>0){this.hold={k:'ball',x,y};A.sfx('bloop')}else this.say('貢丸沒了',74,L.H-L.BOT-130,{z:18,c:CREAM});return}
  if(this.act&&this.act.down2)this.act.down2(x,y)}
 bx(i){return 200+(i-(this.bowl.length-1)/2)*37}
 tx_(S,t){return S.o.scroll?t.tx+S.sx:t.x}ty_(S,t){return S.o.scroll?this.L.PY:t.y}
 move(x,y){const p=this.ptr,ox=p.x,oy=p.y;p.x=x;p.y=y;if(!p.dn)return;(this.trail=this.trail||[]).push([x,y,0]);if(this.act&&this.act.move&&this.act.move(x,y,ox,oy))return;const S=this.S;if(this.dead)return;if(S&&S.tm&&!p.cut&&(S.st==='live'||S.st==='say')&&TM.move(this,S,x,y,ox,oy))return;if(this.hold){if(!(this.hold.k==='tok'&&S&&S.rows>1&&S.dc.some(d=>d.k==='cut')&&this.rt-p.t<.32))return;for(let j=0;j<S.rows;j++){const Y=this.rowY(S,j);if((oy-Y)*(y-Y)<=0&&oy!==y&&Math.abs(y-p.sy)>S.z*.5&&Math.abs(y-p.sy)>Math.abs(x-p.sx)*1.3){const X=mix(ox,x,(Y-oy)/(y-oy));if(S.tk.some(t=>!t.g&&t.row===j&&Math.abs(t.x+wid(t.s)*S.z/2-X)<S.z*.3)){const t=this.hold.t;t.x=this.hold.x;t.y=this.hold.y;this.hold=null;this.slash(S,X,j,Y);p.cut=1;return}}}return}if(S&&(S.st==='live'||S.st==='say')&&!p.cut){for(let j=0;j<(S.o.scroll?1:S.rows||1);j++){const Y=S.o.scroll?this.L.PY:this.rowY(S,j);if((oy-Y)*(y-Y)<=0&&oy!==y&&Math.abs(y-p.sy)>18){const X=mix(ox,x,(Y-oy)/(y-oy));this.slash(S,X,j,Y);p.cut=1;break}}}}
 slash(S,X,j,Y){A.sfx('slash');this.part({k:'slash',x:X,y:Y,r:70,l:.22,va:0,a:0});const L=S.tk.filter(t=>!t.g&&t.on&&(S.o.scroll||t.row===j));if(L.length<2||S.tm&&S.tm.th)return;let g=null,bd=1e9;L.forEach((t,i)=>{const x=this.tx_(S,t)+wid(t.s)*S.z/2,d=Math.abs(x-X);if(d<bd&&!(i===L.length-1&&t===S.tk.filter(t=>!t.g).at(-1))){bd=d;g=t}});if(!g||bd>S.z*.75)return;
  S.cutAt=g.i;const d=S.dc.find(d=>d.k==='cut'&&d.gaps.includes(g.i));if(d&&S.tk.every(t=>!t.g||t.jk))return this.good1(S,d);S.cutT=this.rt;if(!S.dc.some(d=>d.k==='cut'))return this.wrong(S,'這句不用斷',X,Y);this.wrong(S,'斷這裡沒用',X,Y)}
 up(x,y){const p=this.ptr,h=this.hold;p.dn=0;this.sweep=0;p.cut=0;this.hold=null;const vy=(()=>{const t=this.trail;if(!t||t.length<2)return 0;const a=t[0],b=t.at(-1);return(b[1]-a[1])/Math.max(.016,a[2]+.016)})();if(this.act&&this.act.up)this.act.up(x,y);if(!h)return;const S=this.S,L=this.L,mv=Math.hypot(p.x-p.sx,p.y-p.sy),aim=mv>24&&(p.y<L.TY+34||(vy<-700&&p.y<p.sy-30));
  if(h.k==='ball'){if(aim||mv<10||p.y<p.sy-60){this.balls--;this.throw_({ball:1},h.x,h.y,()=>this.ballHit())}return}
  if(h.k==='bowl'){const b=this.bowl[h.i];if(this.act&&this.act.bowl&&this.act.bowl(b,p.x,p.y))return;if(aim||mv<10){this.bowl.splice(h.i,1);this.throw_({s:b.s,k:b.k},h.x,h.y,()=>this.charHit(b))}return}
  if(h.k==='of'){h.o.h=0;if(!S||S!==this.S||!(S.st==='live'||S.st==='say'))return;const c=S.tk.find(t=>t.s==='□');if(mv<12||Math.hypot(p.x-c.x,p.y-c.y)<S.z*1.1){h.o.g=1;c.s=h.s;c.fil=1;c.x=h.x;c.y=h.y;this.lay(S);const d=S.dc.find(d=>d.v===h.s);A.sfx('clack');if(h.o.sn&&S.q.a[d.j][1]>0){this.stat.en=(this.stat.en||0)+1;this.say('看得懂！',c.x,c.y-S.z,{z:26,c:'#bfe6e0'})}this.good1(S,d)}return}
  if(!S||!(S.st==='live'||S.st==='say')||h.t.g)return;const t=h.t;
  if(mv>=14){const o=S.tk.find(q=>q!==t&&!q.g&&!q.mk&&Math.abs(p.x-q.x)<wid(q.s)*S.z*.46&&Math.abs(p.y-q.y)<S.z*.62);const canSwap=S.dc.some(d=>d.k==='swap');if(o&&(canSwap||!aim)){const i=S.tk.indexOf(t),k=S.tk.indexOf(o),T=S.tk.filter(q=>!q.g);const U=T.map(q=>q===t?o.s:q===o?t.s:q.s).join('');const d=S.dc.find(d=>d.k==='swap'&&strip(S.q.a[d.j][0])===U);t.x=h.x;t.y=h.y;if(d&&S.tk.every(q=>!q.g)){[S.tk[i],S.tk[k]]=[S.tk[k],S.tk[i]];A.sfx('clack');return this.good1(S,d)}if(!canSwap)return this.wrong(S,'換這個沒用',o.x,o.y);const a=t.tx;[t.x,o.x]=[o.x,t.x];return this.wrong(S,'換這個沒用',o.x,o.y)}
   if(mv<S.z*.55&&!aim){t.x=h.x;t.y=h.y;return}}
  // 夾掉
  {const h=TM.tied(S,t);if(h){t.x=this.ptr.x;t.y=this.ptr.y-14;return TM.tug(this,S,t,h)}}
  if(t.jk){t.g=1;A.sfx('pop');this.keep('屁','fart',h.x,h.y,aim,1);this.lay(S);if(S.pend&&!S.tk.some(q=>q.jk&&!q.g))this.good1(S,S.pend);return}
  t.g=1;const c=this.cur(S);const d=S.dc.find(d=>d.k==='pick'&&strip(S.q.a[d.j][0])===c);const ok=d||S.dc.some(d=>d.k==='pick'&&subseq(S.tk.filter(q=>!q.g).map(q=>q.s),strip(S.q.a[d.j][0])));
  if(!ok){t.g=0;t.x=h.x;t.y=h.y;return this.wrong(S,'夾這個沒用',t.tx,t.ty)}
  A.sfx('pop');this.keep(t.s,S.k,h.x,h.y,aim);this.lay(S);if(d){if(S.tm&&S.tm.id==='duo'&&(S.tm.n>0&&S.st==='live'||S.tk.some(q=>q.jk&&!q.g))){S.tm.n=0;if(S.tk.some(q=>q.jk&&!q.g)){S.pend=d;this.say('還有屁！',200,this.L.PY-S.z-24,{z:26,c:'#d8e070',L:.8});return}}this.good1(S,d)}}
 keep(s,k,x,y,aim,jk){if(aim&&!this.tipS){this.throw_({s,k},x,y,()=>this.charHit({s,k,jk}));return}if(this.mode==='show'){this.throw_({s,k},x,y,()=>A.sfx('bloop',{v:.4}),()=>[200,this.L.H+40],.5,60);return}const by=this.L.H-this.L.BOT-84;if(this.bowl.length>=4){const o=this.bowl.shift()}this.bowl.push({s,k,h:1,jk});const b=this.bowl.at(-1);this.throw_({s,k},x,y,()=>{b.h=0;A.sfx('bloop',{v:.5})},()=>[this.bx(Math.max(0,this.bowl.indexOf(b))),by],.26,60)}
 throw_(o,x,y,end,to,d=.2,arc=36){(this.fly=this.fly||[]).push({...o,x,y,t:0,d,end,to:to||(()=>[this.x+Math.sin(this.rt*9)*10,this.L.CY+14]),arc,a:rnd(-3,3)});A.sfx('whoosh',{v:.5,r:1.3})}
 charHit(b){if(this.shd){TM.shield(this,0,1);this.stuck.push({s:b.s,k:b.k,x:rnd(-30,30),y:rnd(60,80),r:rnd(-.7,.7),t:0,l:.8,z:26});return}if(b.s==='屁'&&b.jk){this.stat.pi=(this.stat.pi||0)+1;this.stuck.push({s:'屁',k:'fart',x:rnd(-40,40),y:rnd(-40,30),r:rnd(-.6,.6),t:0,l:1.7,z:34});this.say('臭！',this.x+rnd(-30,30),this.L.CY-90,{z:38,c:'#d8e070'});A.sfx('puff');this.dmg(6.5,{stop:.05});for(let j=0;j<6;j++)this.part({k(q,u){alpha(1-u,()=>curl(q.x,q.y,10+u*10,1,4.4,'#a9b04a',q.a,1.2))},x:this.x+rnd(-60,60),y:this.L.CY+rnd(-30,40),vx:rnd(-50,50),vy:rnd(-90,-20),l:.8,va:2});if(this.st==='idle'||this.st==='wait'){this.set('laugh');this.bark('stink',{quiet:1})}return}this.stuck.push({s:b.s,k:b.k,x:rnd(-46,46),y:rnd(-50,40),r:rnd(-.7,.7),t:0,l:1.7,z:30});this.dmg(2.6,{stop:.03});if(this.st==='idle'||this.st==='wait')this.hb=1}
 ballHit(){const S=this.S,op=this.forceOpen||(S&&S.st==='say')||this.st==='inhale'||A.mouth(this.id)>.12&&this.st!=='chew';if(this.id==='san'){A.sfx('clack',{r:.6});this.say('咚',this.x,this.L.CY,{z:34});this.bark('stuff');this.ballGl=1;return}
  if(this.shd){TM.shield(this,0,9);this.dmg(3,{stop:.06});return}
  if(op){if(S&&S.st!=='win'&&S.st!=='self'){S.res={stuff:1};S.st='done'}A.hush(this.id);this.set('chew');this.open=2.4;this.stuffed=1;this.dmg(6,{stop:.09});this.say('塞住！',this.x,this.L.CY-90,{z:44,c:'#ffe14a'});A.sfx('stuff');const d=this.bark('stuff');const T=this.id==='po'?3.6:2.2;this.co.unshift({g:(function*(B){yield T;if(B.st==='chew')B.set('idle');B.open=0;B.stuffed=0})(this),w:0});for(const c of this.co.slice(1))c.w=Math.max(c.w,T)}
  else{this.dmg(3,{stop:.05});this.say('嘴巴沒開',this.x,this.L.CY-90,{z:24,c:CREAM})}}
 // ---- 畫 ----
 draw(){const g=D.g,L=this.L,H=L.H;g.save();const s=this.sh;g.translate(rnd(-s,s)*.6,rnd(-s,s)*.6);if(this.zoom!==1){g.translate(this.zx,this.zy);g.scale(this.zoom,this.zoom);g.translate(-this.zx,-this.zy)}
  const T=this.scene,C=this.cam,V=this.par;g.save();if(C.z!==1||C.p){g.translate(C.x,C.y);g.scale(C.z,C.z);g.translate(-C.x,-C.y+C.p)}if(T&&T.bg)T.bg(this);else{g.save();g.translate(200-V.x*7,L.TY-V.y*4);g.scale(1.05,1.05);g.translate(-200,-L.TY);bg(this.k==='duo'?'hall':'table',L,{k:this.k},this.px);if(this.gs)this.gs.back();g.restore()}
  if(this.gs&&!T){g.save();g.translate(-V.x*3.4,-V.y*2);this.gs.draw(this.id);g.restore()}if(this.bub&&this.bub.w==='jie'&&this.id!=='jie'&&!this.gs.w.includes('jie')){const q=back(cl(this.bub.t/.25))*cl((this.bub.d-this.bub.t)*5);seedAt(300);const jy=L.TY+30;g.save();g.translate(440,jy);g.rotate(mix(.5,-.36,q));person('jie',0,L.CY+26-jy,this.R*.82,{e:EX({el:.6,er:.6,ba:-.5,mc:-.2,lx:-.7,mo:A.mouth('jie')*.7,ya:-.3,ti:.2*q}),a:[]});g.restore()}
  this.drawFoe();if(this.F.tab&&this.gs&&this.gs.tk&&!T){g.save();g.beginPath();g.rect(-20,0,440,L.TY+6);g.clip();this.gs.draw(this.id,1);g.restore()}g.restore();if(this.ft&&!T)this.slant(()=>this.ft.draw(2));if(this.hm>.01)this.hush_(this.hm);if(this.pal)this.drawPal();if(this.act&&this.act.under)this.act.under(g);
  if(this.id==='po')this.drawPhoto();if(this.lieD)this.lieD(this);if(this.mode!=='show'||this.showRow)this.drawBase();this.drawS();if(this.act&&this.act.draw)this.act.draw(g);
  for(const f of this.fly||[]){const[a,b]=f.to(),t=f.t,x=mix(f.x,a,t),y=mix(f.y,b,t)-Math.sin(t*PI)*f.arc;if(f.ball)ball(x,y,17);else tile(f.s,f.k,x,y,mix(48,34,t),{r:f.a*t,sh:0})}
  this.drawFx();this.drawSticks();if(this.mode!=='show'&&!this.noMe)this.drawMe();g.restore();if(this.cutin)this.drawCut();if(this.banner)this.drawBan();
  if(this.flash>0){g.globalAlpha=Math.min(.55,this.flash);g.fillStyle=this.fc||'#fff6d8';g.fillRect(0,0,W,H);g.globalAlpha=1}
  this.drawBub();this.drawHud()}
 // 全場安靜下來，只剩他
 hush_(k){const g=D.g,L=this.L,x=this.x,y=L.CY+70,q=g.createRadialGradient(x,y,70,x,y+40,430);q.addColorStop(0,'rgba(255,220,150,'+.10*k+')');q.addColorStop(.3,'rgba(20,8,40,'+.10*k+')');q.addColorStop(1,'rgba(12,4,30,'+.80*k+')');g.fillStyle=q;g.fillRect(-20,-20,440,L.H+40)}
 // 被你接住過的人，最後一關會跳出來幫你擋
 drawPal(){const p=this.pal,L=this.L,q=back(cl(p.t/.25))*cl((p.d-p.t)*5);const m=A.mouth(p.id);seedAt(310);const g=D.g;g.save();g.beginPath();g.rect(-20,0,440,L.TY+20);g.clip();g.translate(26,L.TY+60);g.rotate(mix(-.85,.2,q));vol(1,()=>person(p.id,0,L.CY+(p.id==='duo'?96:64)-L.TY-60,this.R*.86,{e:EX({el:1.05,er:1.05,ba:.45,br:.3,mc:.2,mo:m*.9,ya:.34,lx:.5,ti:-.04+m*.05}),a:[{x:-90,y:300,pose:'none'},{x:132,y:134,ex:158,ey:236,pose:'spread'}]}));g.restore()}
 // 桌面跟著視線歪一點：靠自己這頭動得多，遠的那頭幾乎不動
 slant(f){const g=D.g,k=this.par.x*.026;g.save();g.transform(1,0,k,1,-k*this.L.TY,0);f();g.restore()}
 drawFoe(){const L=this.L,F=this.F,k=this.sq||0,g=D.g,T=this.scene,Q=this.P||{};const P={e:{...this.e,ya:cl(this.e.ya+this.gx*.45,-.6,.6),ti:this.e.ti+this.gx*.2,sx:this.e.sx*(1+k*.12),sy:this.e.sy*(1-k*.1)},a:this.arms,sh:this.shd_,mid:Q.mid,mid2:Q.mid2,top:Q.top,lean:(this.lean||0)+this.gx*.3,br:Math.sin(this.t*2.1)*2.4,over:m=>{for(const s of this.stuck){const p=m(s.x,s.y,12),q=s.t/s.l;alpha(q>.8?(1-q)*5:1,()=>tile(s.s,s.k,p[0],p[1]+(q>.8?(q-.8)*160:0),s.z*1.15/(F.R/100),{r:s.r,sh:0}))}this.over_&&this.over_(m)}};
  const top=()=>{if(T&&T.top)T.top(this);else this.slant(()=>{g.translate(200,0);g.scale(1.05,1);g.translate(-200,0);this.drawTop()})},far=()=>{if(this.ft)this.slant(()=>this.ft.draw(1))};
  if(this.foeDraw){this.foeDraw(P);top();return}if(F.tab){top();this.drawTab(P);far();if(this.gs)this.gs.front();return}
  const fs=this.fs||1,R=this.R*fs*(Q.big||1),y_=L.CY-(Q.bob||0)+(this.dy||0),x=this.x,lay=(part,o,f)=>lit(this.px,()=>{f&&f();seedAt(100);person(this.id,x,y_,R,{...P,part})},{cx:x,cy:y_+10,hx:200,hy:L.CY+10,r:R*1.5,now:this.rt,tag:this.id+this.st+(this.stT<.12?this.rt:''),...o});
  // 整個人越過桌子湊過來：over_ 是蓋在字卡上面的那一次
  if(fs>1.04){if(!this.onTop){top();far();if(this.act&&this.act.face)return}const q_=cl((fs-1)/.95);lit(this.px,()=>{seedAt(100);leanOver(this.id,x,y_,R,q_,{y:L.TY,R:this.R,sy0:L.CY+140*this.R/100,max:L.H-L.BOT-150},P)},{key:'q',h:L.H,hold:.031,now:this.rt,tag:'near'+this.id,cx:x,cy:y_-R*.1,hy:L.PY-20,hx:215,r:this.R*2.3});return}
  const nb=lay('body',{key:'q',h:Math.ceil(L.TY+30),hold:.045});top();
  // 他面前的東西：在手的後面
  const seat=()=>{if(Q.back)at(x,y_,0,R/100,Q.back);if(Q.seat)for(const[n,X,Y,s,...a]of Q.seat)at(x+X*R/100,y_+(Q.bob||0)+Y*R/100+(this.ft?this.ft.it.y:0),0,R/100*(s||1),()=>IT[n](...a))};
  lay('arms',{key:'r',y0:Math.max(0,Math.floor(L.CY-R*1.5)),h:Math.ceil(L.TY+R*1.42),sh:.24,sx:6,sy:10,gs:.3,ra:0,hat:'rgba(92,14,26,.17)',hold:nb?.046:.031,ya:Q.top||Q.mid2?null:y_+R/100*Math.min(62,...(P.a||[]).map(a=>a&&!a.off?Math.min(a.y,a.ey??999)-105:999))},seat);
  if(Q.front)at(x,y_,0,R/100,Q.front);far();if(this.gs)this.gs.front()}
 // 視線：慢慢飄，手指在哪邊就往哪邊偏；手機可以歪的話也跟著歪
 look(dt){const p=this.par,q=this.ptr||{x:200,y:400},t=this.rt,T=TILT;const tx=cl((q.x-200)/200,-1,1)*.55+Math.sin(t*.47)*.42+T.x,ty=Math.sin(t*.36+1)*.4+T.y,k=1-Math.exp(-dt*2.6);p.x+=(cl(tx,-1.3,1.3)-p.x)*k;p.y+=(cl(ty,-1.2,1.2)-p.y)*k}
 // 鏡頭：湊過來就推近、被頂到往後彈、平常慢慢飄
 camStep(dt){const C=this.cam,s=this.st;C.tz=this.act&&this.act.cam||{pour:1.02,gulp:1.03,near:1,inhale:1.06,scold:1.1,photo:1.05,huh:1.08,hush:1.05,cup:1.05,spit:1.04,hit:.985,laugh:1.02}[s]||(this.rage?1.05:s==='wait'&&this.S&&this.S.ft>this.S.T*.5?1.045:1.015+Math.sin(this.rt*.35)*.012);if(s==='hit'&&this.stT<.05)C.v=2.4;C.v=(C.v||0)+((C.tz-C.z)*60-(C.v||0)*13)*dt;C.z=cl(C.z+C.v*dt,.97,1.3);if(C.z<1)C.z=Math.max(C.z,1);C.x=this.x;C.y=mix(this.L.CY,this.L.TY,.35);C.p=0}
 // 平板裡的三叔
 drawTab(P){const L=this.L,g=D.g,y1=L.TY+12,y0=L.TOP+72,h=y1-y0,w=324,y=(y0+y1)/2,x0=200-w/2;g.fillStyle='rgba(10,2,8,.42)';g.beginPath();g.ellipse(206,y1+26,150,17,0,0,TAU);g.fill();shp([[116,y1+4],[284,y1+4],[318,y1+36],[82,y1+36]],'#1a1a22',4,{pol:1});cut([[96,y1+32],[304,y1+32]],3,'#4a4a5a',.6,.6);shp(box(x0-14,y0-14,w+28,h+28),'#23232e',5.4,{pol:1});cut([[x0-9,y0-4],[x0-9,y1+4]],3,'#5a5a6c',.5,.5);dot(200,y0-7,3,3,'#5a6a8a');
   clip(pol(box(x0,y0,w,h)),()=>{held('tb',this.px,x0-2,y0-2,w+4,h+4,this.t*8|0,()=>{const g=D.g;g.fillStyle='#ffd9a0';g.fillRect(0,y0-9,W,h+20);g.fillStyle='#ffb98a';g.fillRect(0,y0-9,W,h*.3);dot(316,y0+62,24,24,'#fff0b8');shp([[x0-10,y0+h*.5],[70,y0+h*.44],[150,y0+h*.5],[240,y0+h*.45],[380,y0+h*.52],[380,y1],[x0-10,y1]],'#e8a878',0);cut([[72,y1],[86,y0+h*.55],[76,y0+76]],14,'#7a4a24',.9,.7);for(let i=0;i<8;i++){const a=-PI*1.0+i*.3+Math.sin(this.t+i)*.04;cut([[76,y0+76],[76+Math.cos(a)*38,y0+70+Math.sin(a)*36-10],[76+Math.cos(a)*76,y0+80+Math.sin(a)*50]],13,i%2?'#2f7f5a':'#3f9468',.9,0)}});
   lit(this.px,()=>{seedAt(100);person('san',this.x,L.CY,this.R*((this.P||{}).big||1),P)},{h:Math.ceil(y1+8),cx:this.x,cy:L.CY+6,hx:200,hy:L.CY,r:this.R*1.7,sh:.22,gs:.55,hat:'rgba(92,14,26,.28)',key:'q',hold:this.frzT?.2:.031,now:this.rt,tag:this.id+this.st+(this.stT<.12?this.rt:'')});
   const fz=this.frzT||0;if(fz>0){for(let i=0;i<13;i++){const q=(i*73)%h;g.fillStyle=['#7fe0d066','#ff8f8f55','#12233f55'][i%3];g.fillRect(x0+(i*57)%120,y0+q,80+(i*31)%130,7+(i%3)*5)}}if(this.glit>0){g.globalAlpha=.5;for(let i=0;i<7;i++){g.fillStyle=pick(['#7fe0d0','#ff8f8f','#fff']);g.fillRect(rnd(40,300),y0+rnd(h),rnd(40,150),rnd(3,10))}g.globalAlpha=1}
   if(this.doo.length)alpha(cl(7-(this.dooT||0)),()=>{for(const q of this.doo){if(q.length>1)cut(q,8,INK,.8,.6)}});
   if(this.act&&this.act.inTab)this.act.inTab(y,w,h);
   cut([[x0+18,y1-24],[x0+84,y0+12]],10,'#ffffff30',.3,.3);cut([[x0+36,y1-24],[x0+102,y0+12]],4,'#ffffff26',.3,.3);tx('LIVE',200+w/2-32,y0+18,14,{c:'#fff',s:RED,sw:7});for(let i=0;i<4;i++){g.fillStyle=i<(fz>0?0:this.glit>0?1:3)?'#fff':'#ffffff55';g.fillRect(x0+12+i*7,y0+24-i*3.4,5,5+i*3.4)}});rim(pol(box(x0,y0,w,h)),3)}
 drawTop(){const L=this.L;if(this.k==='duo'){const y=L.TY,h=Math.min(96,(L.PY-y)*.72);D.g.fillStyle='#00000055';D.g.beginPath();D.g.ellipse(206,y+h+8,184,13,0,0,TAU);D.g.fill();shp(box(34,y+4,332,h),'#c8743a',5,{pol:1,in(){for(let i=0;i<6;i++)cut([[30,y+22+i*19],[370,y+20+i*19]],3,'#9c5222',.9,.9);for(const x of[44,346])fill(box(x,y+4,12,h),'#a85a28')}});shp(box(24,y-8,352,20),'#e08f4a',4.6,{pol:1,in(){cut([[30,y-3],[370,y-4]],3,'#ffc890',.4,.4)}});at(200,y+h*.56,-.02,1,()=>{shp(box(-62,-21,124,42),'#f0c04a',3.6,{pol:1});tx('玩具箱',0,0,27,{f:F1,c:'#6a3010'})});const j=(this.P&&this.P.bob||0)*.4;for(const[a,c,t]of[[62,'#e0563a','ㄅ'],[96,'#3f9fb5','ㄆ']]){shp(box(a-15,y-36-j,30,28),c,3.4,{pol:1});tx(t,a,y-21-j,18,{c:CREAM})}burst(340,y-20-j,14,5,'#ffd84a',3.4,.45,-PI/2)}else tableTop(L,this.k,this.px)}
 stepPhoto(dt){const S=this.S;if(S&&S.q.ph&&this.pho!==S){this.pho=S;this.phk=S.q.ph;this.phf=0;this.phi=0}if(!this.phk)return;if(S&&S.st==='win'&&!this.phf&&S.q.ph===this.phk){this.phf=.001;A.sfx('card')}if(this.phf>0)this.phf=Math.min(1,this.phf+dt*3.2);this.phi=Math.min(1,this.phi+dt*4);const off=(!S||!S.q.ph)&&!this.open||this.act&&!S||S&&!S.q.ph;this.pho_=mix(this.pho_??1,off?1:0,1-Math.exp(-dt*11))}
 drawPhoto(){if(this.phk&&(this.pho_??1)<.97){const n=this.L.PY-this.L.TY<112;photo(this.phk,(n?342:318)+this.pho_*160,this.L.TY+(n?-14:86),(n?.66:.84)*back(this.phi),this.phf,this.t)}}
 drawBase(){const L=this.L,y=L.H-L.BOT,sw=this.mode==='show';if(!sw){const hd=this.hold,dip=(this.bowl.length&&this.bowl.at(-1).h?1:0),nb=hd&&hd.k==='ball'?this.balls-1:this.balls;held('ba',this.px,0,y-170,300,L.H-y+170,[this.t*10|0,nb,this.noGrip].join(),()=>{seedAt(500);if(!this.noGrip)myArm(118,L.H+70,164,y-14,60);DISH.pot(50,y-62,.92,this.t,nb);bowl(200,y-54,1);if(!this.noGrip)myGrip(200,y-54)},dip*2);this.bowl.forEach((b,i)=>{if(b.h||hd&&hd.k==='bowl'&&hd.i===i)return;tile(b.s,b.k,this.bx(i),y-86+Math.sin(this.t*2+i)*1.5,40,{r:(i%2?.09:-.09),v:i})});if(!this.bowl.length)tx('夾下來的字',200,y-67,13,{f:FK,c:'#a08c66'})}
  if(sw)this.drawMe()}
 // 你
 drawMe(){const L=this.L,y=L.H-L.BOT,sw=this.mode==='show',mp=this.mp,x=mix(346,318,mp),Y=y-mix(50,92,mp),mk=mix(.84,1.62,back(mp));D.g.fillStyle='#00000044';D.g.beginPath();D.g.ellipse(x+3,Y+44*mk,48*mk,9*mk,0,0,TAU);D.g.fill();shp(elp(x,Y,46*mk,46*mk,0,16),mc('#ffe3ac','#ff6a4a',this.meHit*.8),4.6,{in(){}});clip(elp(x,Y,44*mk,44*mk,0,24),()=>{if(mp>.1){D.g.fillStyle='#e8432a';D.g.fillRect(x-90,Y-90,180,180);rays(x,Y+10,20,120,16,.08,'#ffb03a',.3,this.t*.5)}seedAt(400);person('me',x,Y+3*mk,33*mk,{e:this.em,a:[]})});
  if(!sw&&mp<.5)for(let i=0;i<this.maxMe;i++){const a=PI*1.08+i/(this.maxMe-1)*PI*.76,X=x+Math.cos(a)*47,Z=Y+Math.sin(a)*47,on=i<this.me;tile('面',on?'me':'off',X,Z,on?17:13,{r:(i-2)*.16,sh:0})}
  if(this.combo>1&&this.S)tx(this.combo+' 連頂',272,y-12,17,{c:'#ffe14a',s:INK,sw:5})}
 drawFuse(S){const q=cl(S.ft/S.T),y=this.L.PY+(S.rows>1?S.z+22:S.z*.5+24),x0=62,x1=338,X=mix(x1,x0+10,q),g=D.g;if(S.of)return this.fuse2(S,q,this.L.PY+S.z*.5+16);this.fuse2(S,q,y)}
 fuse2(S,q,y){const x0=62,x1=338,X=mix(x1,x0+10,q),p=[];for(let i=0;i<=12;i++){const x=mix(x0,X,i/12);p.push([x,y+Math.sin(x*.06+this.t*2)*3])}cut(p,9,INK,.9,.9);cut(p,5,q>.65?'#ff8a4a':'#e8d2a0',.9,.9);for(let i=1;i<12;i++)cut([[p[i][0]-3,p[i][1]-2.4],[p[i][0]+2,p[i][1]+2.4]],1.6,INK,.8,.8);for(let i=0;i<3;i++)at(x0-16+i*7,y-2+(i%2)*7,.3,1,()=>{shp(box(-4.5,-11,9,22),RED,2.6,{pol:1});fill(box(-4.5,-3,9,4),GOLD)});const e=p.at(-1);if(S.st==='live'){burst(e[0],e[1],7+rnd(6),7,'#ffe14a',2,.4,rnd(3),'#d2301d');if(Math.random()<.5)this.part({x:e[0],y:e[1],vx:rnd(-60,120),vy:rnd(-140,20),g:300,r:2.4,c:pick(['#ffe14a','#ff8a4a']),l:.35})}}
 drawS(){const S=this.S;if(!S||S.st==='done')return;const g=D.g,L=this.L,t=this.t;const hb=(this.tipS||this.ez&&S.st==='live'&&S.ft/S.T>.45)?this.best_(S):null;
  if((S.st==='live'||S.st==='say')&&!S.o.scroll&&!this.tipS&&this.id!=='ma')this.drawFuse(S);
  if(S.of&&(S.st==='say'||S.st==='live')){for(const o of S.of)if(o.on&&!o.g&&!o.h){const hot=hb&&hb.v===o.s,Y=o.y+(hot?Math.sin(t*9)*4:0);if(o.en)TM.opt(o,o.x,Y,50,o.r,o.v);else tile(o.s,'me',o.x,Y,50,{r:o.r,v:o.v})}}
  const sh=S.err>0?Math.sin(this.rt*70)*6:0;S.tk.forEach((k,i)=>{if(!k.on||k.g||this.hold&&this.hold.t===k)return;let x=S.o.scroll?k.tx+S.sx:k.x,y=S.o.scroll?L.PY+Math.sin(t*5+i)*2:k.y,z=S.z,r=k.r+Math.sin(t*2+k.rj)*.018,st=k.jk?'fart':S.k,wob=this.drunk&&S.k==='bo'?this.drunk:0;if(S.o.scroll&&(x<-60||x>460))return;
   if(wob){x+=Math.sin(t*1.8+i*.7)*4*wob;y+=Math.sin(t*2.3+i*.9)*6*wob;r+=Math.sin(t*2+i)*.05*wob}if(S.k==='duo'&&S.st!=='win'){y-=Math.abs(Math.sin(t*4.4+k.rj))*9;r+=Math.sin(t*4.4+k.rj)*.07}if(S.k==='san'&&this.glit>0){x+=rnd(-7,7);y+=rnd(-3,3)}
   const lq=S.st==='live'?S.ft/S.T:0;if(lq>.7&&!this.tipS&&this.id!=='ma'){x+=rnd(-1.6,1.6);y+=rnd(-1.6,1.6)}
   let a=k.a,sc=S.st==='say'||S.st==='live'?mix(.35,1,back(k.a)):1;if(S.st==='win'||S.st==='self'){const w=S.wt;st=k.mk?'mark':S.st==='self'?'off':S.soft?'me':'win';const p=(A.pos(S.mw,S.mid)??99)-(k.sp??0),u=p<0?0:cl(p/.18);sc=p<0?.9:1+Math.sin(u*PI)*.34;if(p<0)a*=.5;y-=p<0?0:Math.sin(u*PI)*13;r*=.4;if(S.fl){const q=ei((w-S.f0)/.2);const[fx,fy]=S.st==='self'?[338,L.H-L.BOT-62]:this.face();x=mix(k.fx,fx,q);y=mix(k.fy,fy+20,q);sc=mix(1,.45,q);r+=q*2*(i%2?1:-1)}}
   if(hb&&((hb.k==='pick'&&hb.rm.includes(k.i))||(hb.k==='swap'&&(hb.i===k.i||hb.n===k.i)))){y+=Math.sin(t*10)*4;sc*=1.06}
   if(S.o.fog&&k.fog>.02&&S.st!=='win'){}
   alpha(a,()=>tile(k.s,st,x,y,z*sc*(k.mk?.8:1),{r,v:k.v}));if(S.fogD)S.fogD(k,x,y,z)});
  if(S.tm)TM.draw(this,S);
  if(this.tipS)this.drawTip(S,hb)}
 drawTip(S,b){if(!b)return;const t=this.rt,PY=this.L.PY,q=(t*.8)%1,f=(x,y)=>{shp([[x-9,y-26],[x+9,y-26],[x+9,y-13],[x+18,y-13],[x,y+5],[x-18,y-13],[x-9,y-13]],'#ffe14a',4,{pol:1})};let s='';
  const X=i=>S.tk.find(k=>k.i===i);if(S.st==='win')return;
  if(b.k==='pick'){const k=X(b.rm.find(i=>!X(i).g));f(k.tx,k.ty-S.z*.5-8+Math.sin(t*9)*5);s=`點「${k.s}」，把它夾掉`}
  else if(b.k==='cut'){const k=X(b.gaps[0]),x=k.tx+wid(k.s)*S.z/2,y0=k.ty-S.z*.95,y1=k.ty+S.z*.95,y=mix(y0,y1,sm(q*1.4));g_(()=>{cut([[x,y0],[x,y1]],4,'#ffe14a',.3,.3);cut([[x-3,y0],[x+2,y]],10,CREAM,.1,.9)});shp(elp(x,y,11,11),'#ffe14a',4);s='手指從上往下，劃過這裡'}
  else if(b.k==='swap'){const a=X(b.i),c=X(b.n),u=sm(cl(q*1.5)),x=mix(a.tx,c.tx,u),y=mix(a.ty,c.ty,u)-Math.sin(u*PI)*44;cut([[a.tx,a.ty-S.z*.5],[(a.tx+c.tx)/2,a.ty-S.z*.5-44],[c.tx,c.ty-S.z*.5]],5,'#ffe14a',.5,.2);shp(elp(x,y-S.z*.4,12,12),'#ffe14a',4);s=`把「${a.s}」拖到「${c.s}」上面`}
  else if(b.k==='fill'){const o=S.of.find(o=>o.s===b.v);if(!o.on)return;f(o.x,o.y-34+Math.sin(t*9)*5);s='挑一個字，補進空格'}
  const y=PY+(S.of?152:S.z*.5+ (S.rows>1?S.z*.5+50:48));if(S.st==='say'&&S.t<S.dv)return;const w=tw(s,19,F2)+34;at(200,y,0,1,()=>{shp(box(-w/2,-19,w,38),'#ffe14a',4,{pol:1});tx(s,0,0,19,{c:'#7a1410'})});tx('第一句不限時間，慢慢來',200,y+36,15,{f:FK,c:CREAM,s:INK,sw:4})}
 drawFx(){for(const p of this.fx){const q=p.t/p.l;if(p.k==='bit')alpha(q>.6?(1-q)/.4:1,()=>at(p.x,p.y,p.a,1,()=>{D.g.fillStyle=INK;D.g.fillRect(-p.r-1.2,-p.r*.6-1.2,p.r*2+2.4,p.r*1.2+2.4);D.g.fillStyle=p.c;D.g.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2)}));
   else if(p.k==='burst')burst(p.x,p.y,p.r*(.5+eo(q)*.7),p.n||9,p.c,5*(1-q)+1.5,.55,p.a);else if(p.k==='slash'){const w=(1-q)*16;cut([[p.x+14,p.y-p.r],[p.x+2,p.y],[p.x-10,p.y+p.r]],w+5,INK,0,0);cut([[p.x+14,p.y-p.r],[p.x+2,p.y],[p.x-10,p.y+p.r]],w,CREAM,0,0)}else if(p.k==='ring'){D.g.strokeStyle=p.c;D.g.lineWidth=6*(1-q);D.g.beginPath();D.g.arc(p.x,p.y,p.r*(.3+q),0,TAU);D.g.stroke()}else if(typeof p.k==='function')p.k(p,q)}
  for(const p of this.pop){const z=p.t<.13?mix(1.9,1,p.t/.13):1,q=p.t/p.L;alpha(q>.75?(1-q)*4:1,()=>tx(p.s,p.x,p.y,p.z*z,{r:p.r,c:p.c,s:INK,sw:p.z*.24}))}}
 drawSticks(){const p=this.ptr,h=this.hold;if(this.noStick)return;const x=h?h.x:p.x,y=h?h.y+14:p.y,g=mix(15,h&&h.k!=='ball'?wid(h.s)*17:3,p.c),H=this.L.H,ex=x+mix(118,64,cl(x/400)),ey=Math.max(y+250,H-10);
  // 手握在筷子後段，袖子從右下角伸進來
  const LN=Math.hypot(ex-x,ey-y),u=cl(172/LN,.3,.8),hx=mix(x,ex,u),hy=mix(y,ey,u),an=Math.atan2(x-ex,ey-y),sq=p.c*.07;
  const st=(s)=>{const a=[x+s*g*.8,y+s*g*.25],q=u+58/LN,b=[mix(x,ex,q)+s*9,mix(y,ey,q)-s*3];cut([a,b],13,INK,.62,1);cut([[a[0]+.8,a[1]+3],b],7.6,'#c8301f',.55,1);cut([[a[0]+.8,a[1]+3],[mix(a[0],b[0],.2),mix(a[1],b[1],.2)]],6.4,'#f3e2b8',.6,.95);cut([[mix(a[0],b[0],.25),mix(a[1],b[1],.25)],[mix(a[0],b[0],.28),mix(a[1],b[1],.28)]],8,GOLD,.9,.9)};
  st(-1);if(h){if(h.k==='ball')ball(h.x,h.y,17);else tile(h.s,h.st,h.x,h.y,h.k==='bowl'?42:h.k==='of'?52:Math.min(60,this.S?this.S.z:50)*1.06,{r:-.06,v:h.v,lift:16})}
  const wx=hx-Math.sin(an)*76,wy=hy+Math.cos(an)*76,hd=n=>at(wx,wy,an+.1,1,()=>hand(n,MYSK,1.95-sq,{dk:MYDK}));myArm(Math.max(wx+70,mix(420,470,cl(x/400))),Math.max(H+90,wy+170),wx,wy,64);hd('chop');st(1);hd('chopT');
  if(this.trail&&p.dn&&!h&&this.trail.length>2)cut(this.trail.map(q=>[q[0],q[1]]),11,'#fff6e0cc',0,.9,{st:20})}
 drawCut(){const c=this.cutin,t=c.t,H=this.L.H,S=this.S,y=Math.min(this.L.TY+16,this.L.PY-(S?S.rows>1?S.z+6:S.z*.5:30)-76),g=D.g;const k=back(cl(t/.16))*(t>c.d-.17?1-ei((t-c.d+.17)/.17):1),h=118*k;if(h<2)return;g.save();g.beginPath();g.moveTo(-5,y-h*.5+16);g.lineTo(405,y-h*.5-16);g.lineTo(405,y+h*.5-16);g.lineTo(-5,y+h*.5+16);g.closePath();g.save();g.clip();g.fillStyle='#d2301d';g.fillRect(0,y-120,W,240);rays(90,y,40,520,24,.06,'#ffd84a',.4,t*.6);seedAt(700);const me=c.k==='me';person(me?'me':c.k,86-(1-cl(t/.2))*140,y+18,66,{e:me?EX({el:.75,er:1,ba:.75,br:.35,mc:1,mo:.2+A.mouth('me')*.7,pi:.12,ya:.26,ti:.05}):EX({el:1.4,er:1.4,br:1,ba:-.8,mo:.5+A.mouth(c.k)*.5,mw:.8,ya:.2,sw:1}),a:me?[OFF_,{x:70,y:6,pose:'point'}]:[]});g.restore();g.strokeStyle=INK;g.lineWidth=6;g.stroke();g.restore();
  const L=wrap(c.s,34,214,F2),z=L.length>2?27:Math.min(38,214/Math.max(...L.map(l=>l.length))*1.0);let n=vis(c);L.forEach((l0,i)=>{const l=l0.slice(0,Math.max(0,n));n-=l0.length;if(l)tx(l,284+(1-cl((t-.06)/.14))*200,y-10+(i-(L.length-1)/2)*z*1.18,z,{c:CREAM,s:INK,sw:z*.26,r:-.05})})}
 drawBan(){const b=this.banner,t=b.t,k=back(cl(t/.2)),y=this.L.PY;at(200,y,-.05,[1,k],()=>{shp(box(-220,-34,440,68),INK,0,{pol:1});tx(b.s,0,0,46,{c:'#ffe14a',s:RED,sw:10})})}
 drawBub(){const f=(b,x,y,tx_,ty,mw,z,big)=>{const L=wrap(b.s,z,mw,FK),w=Math.max(...L.map(l=>tw(l,z,FK)))+30,h=L.length*z*1.28+20,k=back(cl(b.t/.14)),X=cl(x,w/2+8,392-w/2);at(X,y,0,k,()=>{const a=tx_-X,c=ty-y,dn=c>0?1:-1,q=pol(box(-w/2,-h/2,w,h),40).map(p=>{const e=1+.04*Math.sin(p[0]*.13+p[1]*.21);return[p[0]*e,p[1]*e]});const tl=[[cl(a,-w/2+22,w/2-22)-11,dn*(h/2-3)],[a*.9,c*.82],[cl(a,-w/2+22,w/2-22)+11,dn*(h/2-3)]];shp(tl,CREAM,4,{pol:1});shp(q,CREAM,4.4,{raw:1});fill([[tl[0][0]+3,tl[0][1]-dn*3],[tl[2][0]-3,tl[2][1]-dn*3],[mix(tl[2][0],tl[1][0],.24)-1,mix(tl[2][1],tl[1][1],.24)],[mix(tl[0][0],tl[1][0],.24)+1,mix(tl[0][1],tl[1][1],.24)]],CREAM);let n=vis(b);const ct=b.ct;L.forEach((l0,i)=>{const l=l0.slice(0,Math.max(0,n));if(!l)return;const m=n<=l0.length&&ct?'—':'';n-=l0.length;tx(l+m,-tw(l0,z,FK)/2,(i-(L.length-1)/2)*z*1.28,z,{f:FK,c:INK,al:'left'})})})};
  if(this.bub){const b=this.bub,L=this.L;const po=this.id==='po'&&this.phk&&this.pho_<.5,j=b.w==='jie'&&b.g==null;if(b.g!=null&&b.w!==this.id){const r=b.g===1;f(b,this.id==='duo'?270:r?272:128,this.id==='duo'?L.TOP+92:L.TY+44,this.id==='duo'?412:r?372:this.pal?96:28,this.id==='duo'?L.TOP+78:L.CY+148,280,20)}else{const nr=cl((this.dy||0)/90),ta=this.act&&this.act.toast&&this.act.v.ph;if(ta!=null&&ta!==false&&b.w===this.id){const lo=ta>=1&&ta<=2;f(b,200,lo?L.PY+4:L.TY-(ta?46:104),200,lo?L.TY+8:L.CY+this.R*(ta?1.3:.86),320,21)}else f(b,j?300:po?134:this.x+8-nr*60,this.id==='ma'?L.TY-78:this.k==='all'?L.TY-36:mix(L.TY+(po?64:50),L.TOP+112,nr>.4?1:0),j?362:po?176:this.x-nr*30,this.id==='ma'?L.CY+this.R*.86:this.k==='all'?L.CY+this.R*1.12:nr>.4?L.TOP+168:L.TY-14,po?196:300,b.big?24:po?20:21)}}
  if(this.meB){const L=this.L;this.meB.big?f(this.meB,150,L.H-L.BOT-190,262,L.H-L.BOT-118,250,27):f(this.meB,276,L.H-L.BOT-150,330,L.H-L.BOT-104,220,18)}}
 drawHud(){const L=this.L,y=L.TOP+13;if(this.noHud)return;const n=20,q=this.hpS/this.max,g=D.g,x0=12,x1=336,dx=(x1-x0)/n;
  // 氣勢＝一串鞭炮，掉一格炸一顆
  const live=Math.ceil(q*n-.001);if(this.lastN===undefined)this.lastN=live;while(this.lastN>live){this.lastN--;const X=x0+dx*(this.lastN+.5);A.sfx('crk',{v:.5,r:rnd(.9,1.2)});for(let i=0;i<7;i++)this.part({x:X,y:y+16,vx:rnd(-120,120),vy:rnd(-60,160),g:500,c:pick([RED,'#ffd84a',CREAM]),r:rnd(2,4.5),l:rnd(.3,.6)});this.part({k:'burst',x:X,y:y+16,r:20,l:.16,c:'#ffe14a',n:7})}
  cut([[4,y+2],[120,y+6],[240,y+3],[Math.max(20,x0+dx*Math.max(1,live)),y+5]],5,INK,.9,.9);cut([[4,y+2],[120,y+6],[240,y+3],[Math.max(20,x0+dx*Math.max(1,live)),y+5]],2.4,'#e8d2a0',.9,.9);seedAt(800);
  for(let i=0;i<live;i++){const X=x0+dx*(i+.5),s=i%2?1:-1,w=Math.sin(this.t*3+i)*.06;at(X,y+5,s*.3+w,1,()=>{D.g.fillStyle=INK;D.g.fillRect(-6.4,0,12.8,24);D.g.fillStyle=this.hb>.5&&i>live-3?'#ff8a4a':i%5===4?'#f0a63a':RED;D.g.fillRect(-4.2,2.2,8.4,19.6);D.g.fillStyle=GOLD;D.g.fillRect(-4.2,8,8.4,3.4);D.g.fillStyle='#ffffff55';D.g.fillRect(-3.2,3,2,18)})}
  const w=tw(this.n,17,F1)+tw(this.F.bar,13,F2)+30;at(12+w/2,y+44,-.02,1,()=>{shp(box(-w/2,-13,w,26),INK,0,{pol:1});tx(this.n,-w/2+12,0,17,{f:F1,c:CREAM,al:'left'});tx(this.F.bar,w/2-9,1,13,{c:'#ffd84a',al:'right'})});
  TM.hud(this,392,y+44);
  // 暫停：一顆印章
  at(372,y+14,.05,1,()=>{shp(box(-17,-17,34,34),'#c8241a',3.4,{pol:1});tx('停',0,1,21,{f:F1,c:CREAM})})}
}
// 安卓手機會直接給傾斜角度；iPhone 要跳出詢問，就不用了
const TILT={x:0,y:0,b:null};if(typeof addEventListener==='function')addEventListener('deviceorientation',e=>{if(e.gamma==null)return;if(TILT.b==null)TILT.b=e.beta;TILT.b+=(e.beta-TILT.b)*.01;TILT.x=cl(e.gamma/26,-1,1)*.8;TILT.y=cl((e.beta-TILT.b)/26,-1,1)*.6});
const buzz=n=>{try{if(!A.SIM&&navigator.vibrate)navigator.vibrate(n)}catch(e){}};
// 泡泡裡的字：唸到哪、出到哪；被打斷就停在那裡
const vis=b=>{if(!b.id)return 1e9;const p=A.pos(b.w,b.id);if(p!=null&&A.talking(b.w)){b.p=p;return b.n=A.shown(b.id,b.s,p)}if(b.p!=null&&b.p<b.vd-.25){if(!b.ct){b.ct=1;b.d=Math.min(b.d,b.t+.5)}return b.n}return 1e9};
// 我自己的手：右手拿筷子、左手扶碗
const MYSK='#f2c69a',MYDK='#d99a72',SLV='#5e86a8',SLV2='#355a79';
const myArm=(x0,y0,x1,y1,w)=>{const g=D.g,a=Math.atan2(y1-y0,x1-x0),ca=Math.cos(a),sa=Math.sin(a),L=Math.hypot(x1-x0,y1-y0),P=(d,s)=>[x0+ca*d-sa*s,y0+sa*d+ca*s],k=w*.5;g.lineCap='butt';for(const[c,e]of[[INK,6.6],[MYSK,0]]){g.strokeStyle=c;g.lineWidth=w*.64+e;g.beginPath();g.moveTo(...P(L-44,0));g.lineTo(...P(L+10,0));g.stroke()}g.strokeStyle=tube(x0,y0,x1,y1,w*.32);g.lineWidth=w*.64;g.beginPath();g.moveTo(...P(L-44,0));g.lineTo(...P(L+10,0));g.stroke();
 shp([P(-20,-k*1.5),P(L-26,-k),P(L-26,k),P(-20,k*1.5)],SLV,4.6,{pol:1,in(){for(let i=0;i<9;i++){const d=L-52-i*22;cut([P(d,-k*1.4),P(d+5,0),P(d,k*1.4)],3,'#7ea3c0',.4,.4)}fill([P(-20,k*.35),P(L-26,k*.3),P(L-26,k),P(-20,k*1.5)],'rgba(30,50,80,.20)');g.fillStyle=tube(x0,y0,x1,y1,k*1.25,1.2);g.fillRect(-900,-900,2400,3600)},v:0});shp([P(L-42,-k*1.12),P(L-22,-k*1.08),P(L-22,k*1.08),P(L-42,k*1.12)],SLV2,4,{pol:1,in(){for(let i=-3;i<4;i++)cut([P(L-42,i*k*.3),P(L-22,i*k*.3)],2.4,'#5e86a8',.4,.4);g.fillStyle=tube(x0,y0,x1,y1,k*1.1,1.3);g.fillRect(-900,-900,2400,3600)},v:0})};
const finger=(L,w)=>{const g=D.g;for(const[c,e,o]of[[INK,6.4,0],[MYDK,0,.6],[MYSK,-w*.26,-1.2],['#fbe0bd',-w*.62,-w*.13],['#fff2dc',-w*.84,-w*.17]]){g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.lineWidth=w+e;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]+o,p[1]+o):g.moveTo(p[0]+o,p[1]+o));g.stroke()}const a=L.at(-1);shp(elp(a[0],a[1]-1,w*.29,w*.34,.2,8),'#fbe3c8',1.5)};
const myGrip=(x,y)=>{finger([[x-66,y+46],[x-78,y+20],[x-70,y-12]],19);};
const OFF_={off:1},g_=f=>f();
