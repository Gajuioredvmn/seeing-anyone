// 進入點：畫布、手指、流程、存檔
import {D,INK,PAPER,CREAM,RED,GOLD,PI,TAU,boil,mkc,cl,mix,sm,eo,back,rnd,pick,F1,F2,FK,tx,tw,wrap,shp,box,at,alpha,cut,elp,seedAt,rays,fill,clip,curl} from './ink.js';
import {A} from './audio.js';
import {Battle,W} from './battle.js';
import {Q,strip} from './data.js';
import {FOE} from './foe.js';
import {Story} from './story.js';
import {Title,Table,Result,Book,Duel,STG,slip,seal} from './ui.js';
import {allFlow,PutBack,maFlow,DadCar,lieFig} from './home.js';
import {ACT} from './acts.js';
import {tile,clearTiles} from './tile.js';
import {bg,clearBG,tableTop} from './set.js';
import {LP} from './light.js';
import {BL,layBattle} from './lay.js';import {loadMo} from './mo.js';import {clearFeast} from './feast.js';
import {clearGuests} from './guest.js';
import {person,lper} from './fig.js';import {EX,toward} from './face.js';
const cv=document.getElementById('c'),g=cv.getContext('2d');D.g=g;
const KEY='youduixiang1';let sv={lv:0,st:{},bk:{},best:0,vol:{m:.75,s:1,v:1},done:0,tch:{}};try{sv={...sv,...JSON.parse(localStorage[KEY]||'{}')}}catch(e){}sv.heart=sv.heart||{};
// 舊存檔換成新格式：sl 每關三個章、heat 每關打過的辣度
if(!sv.sl){sv.sl={};sv.heat={};for(const k in sv.st){const n=sv.st[k];if(n)sv.sl[k]=1|(n>1?4:0)}for(const k in sv.st)if(sv.st[k])sv.heat[k]=(sv.hot||{})[k]?3:1}
const save=()=>{try{localStorage[KEY]=JSON.stringify(sv)}catch(e){}};A.vol={...sv.vol};
const L={H:866,TOP:0,BOT:0,TY:312,CY:190,PY:520};let S=1,OX=0,OY=0,dpr=2,grain=null;
function fit(){const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,2.4);const H=cl(W*h/w,640,900);S=Math.min(w/W,h/H);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);OX=(w-W*S)/2;OY=(h-H*S)/2;const p=getComputedStyle(document.getElementById('sa')),T=Math.max(0,(parseFloat(p.paddingTop)||0)-OY)/S,B=Math.max(0,(parseFloat(p.paddingBottom)||0)-OY)/S;Object.assign(L,{H,TOP:T,BOT:B});const f=H-T-B;L.CY=T+mix(172,196,cl((f-640)/220));L.TY=L.CY+mix(112,124,cl((f-640)/220));L.PY=L.TY+(H-B-158-L.TY)*.52;U.px=Math.min(2.2,S*dpr);D.q=U.px;layBattle(L);clearBG();clearGuests();clearFeast();
 // 紙紋：細點與纖維，蓋在最上面
 grain=mkc(256,256);const q=grain.getContext('2d');let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<900;i++){q.fillStyle=r()<.55?`rgba(255,246,220,${.05+r()*.16})`:`rgba(40,16,8,${.03+r()*.09})`;q.fillRect(r()*256,r()*256,1+r()*1.6,1+r()*1.6)}for(let i=0;i<40;i++){q.strokeStyle=`rgba(255,246,220,${.04+r()*.07})`;q.lineWidth=1;q.beginPath();const x=r()*256,y=r()*256;q.moveTo(x,y);q.lineTo(x+(r()-.5)*40,y+(r()-.5)*14);q.stroke()}}
// ---- 介面狀態 ----
const U={L,sv,px:2,t:0,press:null,hits:[],scr:null,tr:0,lose:0,last:null,ov:null,save,
 hit(id,x,y,w,h){this.hits.push({id,x,y,w,h})},
 link(id,s,x,y){tx(s,x,y,20,{c:CREAM,s:INK,sw:6});cut([[x-tw(s,20,F2)/2,y+14],[x+tw(s,20,F2)/2,y+14]],2.4,CREAM,.6,.6);this.hit(id,x-60,y-24,120,48)},
 go(k,...a){this.trans={t:0,f:()=>{this.name=k;this.ov=null;this.scr=SCR[k](...a)}};A.sfx('slide',{v:.7})},
 nextName(){const i=STG.findIndex(s=>s[0]===this.k);return i<8?'下一道菜':'回桌'},
 lv_:{},hmax(k){return Math.min(3,(sv.heat[k]||0)+1)},hl(k){return['ma','ba','all'].includes(k)?1:cl(this.lv_[k]||1,1,this.hmax(k))},
 act(id){const T=this.scr;if(id==='start'){const i=T.cur;if(i>sv.lv){A.sfx('bad');return}this.stage(STG[i][0])}
  else if(id==='table2'){A.voices([]);this.go('table')}else if(id==='book')this.go('book');else if(id==='duel')this.go('duel');else if(id==='endless'){if(sv.lv<2){A.sfx('bad');this.toast='先跟二姑、大伯吃完飯';this.toT=1.8;return}this.go('endless')}
  else if(id==='next'){const i=STG.findIndex(s=>s[0]===this.k);this.last=Math.min(8,i+1);if(i<8&&this.auto!==0)this.stage(STG[i+1][0]);else this.go('table')}
  else if(id==='retry')this.fight(this.k,{ez:this.hl(this.k)>1?0:Math.min(2,(this.ez=(this.ez||0)+1))});else if(id==='hotter'){this.lv_[this.k]=Math.min(3,this.hl(this.k)+1);this.fight(this.k,{})}
  else if(id==='set')this.ov=new Pause(0);else if(id==='resume')this.ov=null;else if(id==='quit'){this.ov=null;A.hush();A.voices([]);this.go('table')}else if(id==='redo'){const n=this.name;this.ov=null;A.hush();if(n==='dad'||n==='endless')this.go(n);else this.fight(this.k,{ez:this.ez||0})}
  else if(id==='hot'){const k=STG[T.cur][0],m=this.hmax(k);this.lv_[k]=this.hl(k)%m+1;A.sfx(this.lv_[k]>1?'crack':'tok',{v:.5,r:.8+this.lv_[k]*.15})}
  else if(id==='mute'){A.mute=A.mute?0:1;A.setVol()}else if(id.startsWith('pg')){T.pg=+id.slice(2);this.bp=T.pg;T.pl=-1;T.build();A.sfx('card')}else if(id==='skip'){const s=this.scr;if(s instanceof Story){A.hush();s.i=99;s.next()}}},
 // 一關：開場劇情 → 說明 → 對戰 → 結束劇情 → 結算
 stage(k){this.k=k;this.ez=0;A.sfx('gong',{v:.7});if(this.hl(k)>1){this.fight(k,{});return}const pre={gu:'op',bo:'bo0',shen:'shen0',duo:'duo0',po:'po0',san:'san0',all:'all0',ma:'ma0',ba:'ba0'}[k];A.voices(['st',k==='ma'||k==='ba'?'home':k]);A.music(k==='ma'||k==='ba'||k==='all'?'story':'story');this.go('story',pre,()=>k==='ba'?this.go('dad'):(FOE[k].tip.length&&k!=='all'?this.go('tip',k):this.fight(k,{})))},
 fight(k,o){o={...o,heat:this.hl(k)};A.music(FOE[k].mus);A.voices(k==='all'?['all','gu','bo','duo']:[k==='ma'?'home':k]);this.go('battle',k,o)},
 found(b,j,tier){const id=b+'.'+j;if(sv.bk[id])return false;sv.bk[id]=1;save();return true},
 won(k,B){const i=STG.findIndex(s=>s[0]===k);const post={gu:'gu1',bo:'bo1',shen:'shen1',duo:'duo1',po:'po1',san:'san1'}[k];const fin=()=>{this.scr=new Result(this,true,B,k);if(sv.lv<i+1&&i<8)sv.lv=i+1;if(k==='ba')sv.done=1;sv.heat[k]=Math.max(sv.heat[k]||0,B.heat||1);save()};this.keepB=B;if(B.heat>1){this.trans={t:0,f:()=>{this.name='result';this.under=B;fin()}};return}A.music('story');A.voices(['st']);if(post)this.go('story',post,()=>{this.trans={t:0,f:()=>{this.name='result';this.under=B;fin()}}});else if(k==='all')this.go('story','all1',()=>this.go('put',()=>this.go('story','all2',()=>{this.trans={t:0,f:()=>{this.name='result';this.under=B;fin()}}})));else if(k==='ma')this.go('story','ma1',()=>{this.trans={t:0,f:()=>{this.name='result';this.under=B;fin()}}})},
};
const SCR={
 title:()=>new Title(U),table:()=>{U.under=null;return new Table(U)},book:()=>new Book(U),duel:()=>new Duel(U),
 story:(k,end)=>new Story(k,L,U.px,end),
 tip:k=>new Tip(k),
 battle:(k,o)=>{const B=new Battle(k,BL,{...o,px:U.px,teach:1,tch:sv.tch,seen:(key,i)=>{const q=(Q[k].list||[])[i];if(!q)return 0;let n=0;q.a.forEach((a,j)=>{if(sv.bk[`${key}${i}.${j}`])n++});return n/q.a.length+Math.random()*.4},onFound:(b,j,t)=>U.found(b,j,t),hearts:sv.heart,onHeart:(k,p)=>{sv.heart[k]=Math.max(sv.heart[k]||0,p+1);save()},done:(w,B)=>{if(w)U.won(k,B);else{U.lose++;U.trans={t:0,f:()=>{U.name='result';U.under=B;U.scr=new Result(U,false,B,k)}}}}});B.run(k==='all'?allFlow(B):k==='ma'?maFlow(B):B.story());return B},
 put:end=>new PutBack(L,U.px,end),
 dad:()=>new DadCar(L,U.px,()=>{A.voices(['st']);U.go('story','ba1',()=>U.go('ending'))}),
 ending:()=>new Ending(),endless:()=>new Endless(),
};
// ---- 說明：上桌前一張紙 ----
class Tip{constructor(k){this.k=k;this.t=0;A.voices([k])}step(dt){this.t+=dt}down(){if(this.t>.5&&!this.g){this.g=1;A.sfx('clack');U.fight(this.k,{})}}
 draw(){const k=this.k,F=FOE[k],t=this.t;g.fillStyle='#7a1410';g.fillRect(0,0,W,L.H);seedAt(40);rays(200,L.H*.3,60,900,26,.06,'#8f1d16',.2,t*.05);const y=L.TOP+mix(122,180,cl((L.H-660)/190));lper(U.px,k,200,y,F.R*1.02,{e:EX({el:.55,er:.55,ba:.3,mc:.6,pi:.14,br:.2}),a:[]},{h:Math.ceil(y+130),sh:.34});const Y=y+118;shp(box(-10,Y,420,64),INK,0,{pol:1});tx(F.n,200,Y+26,40,{f:F1,c:CREAM});tx(F.full+'　'+F.tag,200,Y+53,15,{f:FK,c:'#ffd0a0'});const sm_=L.H-L.TOP-L.BOT<770,z=sm_?17.5:20,lh=sm_?23:28,Ls=F.tip.map(s=>wrap(s,z,sm_?292:286,FK)),n=Ls.flat().length,h=n*lh+Ls.length*(sm_?7:10)+(sm_?22:30),cy=Y+(sm_?76:92)+h/2;at(200,cy,-.008,back(cl(t/.3)),()=>{shp(box(-174,-h/2,348,h),CREAM,5,{pol:1});let yy=-h/2+(sm_?26:32);Ls.forEach((l,i)=>{seal('一二三'[i],-150,yy,24);l.forEach(s=>{tx(s,-128,yy,z,{f:FK,al:'left'});yy+=lh});yy+=sm_?7:10})});demo(k,200,Math.min(cy+h/2+(sm_?70:72),L.H-L.BOT-(sm_?98:128)),t);if(t>.5)tx('點一下，開動',200,L.H-L.BOT-32+Math.sin(t*5)*3,24,{c:'#ffe14a',s:INK,sw:7})}}
// 會動的示範
const demo=(k,x,y,t)=>{const q=(t*.42)%1,z=48;const D_={gu:['有對象了沒',4],bo:['你怎麼可以不結婚',3],shen:[['偉傑','比','你','高'],0],duo:['叔叔好老',3],po:['她脾氣不壞',3],san:[['台灣','□','好啦'],1]}[k];if(!D_)return;const T=[...D_[0]],n=D_[1],w=T.map(s=>s.length>1?.26+.74*s.length:1),zz=Math.min(z,336/w.reduce((a,b)=>a+b)),st=k;let X=x-w.reduce((a,b)=>a+b)*zz/2;const P=T.map((s,i)=>{const p=X+w[i]*zz/2;X+=w[i]*zz;return p});const u=sm((q-.25)/.3),done=q>.6;
 if(k==='bo'){T.forEach((s,i)=>tile(s,done?'win':st,P[i]+(done?(i<n?-13:13):0),y,zz,{v:i}));if(done)tile('？','mark',(P[n-1]+P[n])/2,y,zz*.7);const cx=(P[n-1]+P[n])/2;if(!done){cut([[cx,y-46],[cx,y-46+u*92+2]],8,'#ffe14a',.1,.9);shp(elp(cx,y-46+u*92,10,10),'#ffe14a',3.4)}}
 else if(k==='shen'){const a=mix(P[0],P[2],u),b=mix(P[2],P[0],u);tile('比',done?'win':st,(P[0]+P[2])/2+(u-.5)*0,y,zz,{v:1});tile('高',done?'win':st,P[3],y,zz,{v:3});tile('你',done?'win':st,b-(u>.5?16:0),y+Math.sin(u*PI)*20,zz,{v:2});tile('偉傑',done?'win':st,a-(u>.5?16:0),y-Math.sin(u*PI)*46,zz,{v:0})}
 else if(k==='san'){T.forEach((s,i)=>tile(i===1&&done?'最':s,done?'win':st,P[i],y,zz,{v:i}));if(!done)tile('最','me',mix(x+70,P[1],u),mix(y+58,y,u),zz*.9)}
 else T.forEach((s,i)=>{if(i===n){if(done)return;alpha(1-u*u,()=>tile(s,st,P[i],y-u*46,zz,{v:i,r:u*.5}))}else tile(s,done?'win':st,P[i]+(done?(i<n?zz/2:-zz/2):0),y,zz,{v:i})});
 if(done)tx({gu:'有對象了！',bo:'可以不結婚！',shen:'你比偉傑高！',duo:'叔叔好！',po:'她脾氣壞！',san:'台灣最好！'}[k],x,y+48,24,{c:'#ffe14a',s:INK,sw:7})};
// ---- 暫停／聲音 ----
class Pause{constructor(b){this.b=b;this.t=0;this.R=[['m','配樂'],['s','音效'],['v','人聲']]}step(dt){this.t+=dt}
 y(i){return L.H*.42+i*62}
 down(x,y){for(let i=0;i<3;i++)if(Math.abs(y-this.y(i))<28&&x>110&&x<360){this.dr=i;this.move(x,y);return 1}return 0}
 move(x){if(this.dr==null)return;const v=cl((x-140)/200);A.vol[this.R[this.dr][0]]=v;A.setVol()}up(){if(this.dr!=null){sv.vol={...A.vol};save();A.sfx('tok');this.dr=null}}
 draw(){g.globalAlpha=.6;g.fillStyle='#1a0a08';g.fillRect(0,0,W,L.H);g.globalAlpha=1;const h=this.b?480:330,y=L.H*.42+(this.b?96:30);at(200,y,-.006,back(cl(this.t/.25)),()=>{shp(box(-176,-h/2,352,h),CREAM,6,{pol:1});g.strokeStyle=RED;g.lineWidth=3;g.strokeRect(-166,-h/2+10,332,h-20)});tx(this.b?'先喝口湯':'聲音',200,L.H*.42-66,36,{f:F1,c:'#c8241a'});this.R.forEach(([k,n],i)=>{const Y=this.y(i),v=A.vol[k];tx(n,80,Y,21,{f:F1});cut([[138,Y],[342,Y]],13,INK,1,1);if(v>.02)cut([[140,Y],[140+200*v,Y]],8,'#eda92a',1,1);tile('大','gu',140+200*v,Y,30,{sh:0})});const b=L.H*.42+206;if(this.b){slip(U,'resume','繼續吃',200,b,220);slip(U,'redo','這道重來',118,b+66,142,{h:46,z:21,c:'#355a79'});slip(U,'quit','回桌',290,b+66,120,{h:46,z:21,c:'#355a79'})}else slip(U,'resume','好',200,b-12,140,{h:46})}}
// ---- 結局 ----
class Ending{constructor(){this.t=0;this.st=0;this.p=[0,0];A.music('ba');A.voices(['st','gu']);A.sfx('ring');this.T=[...'到了沒'].map((s,i)=>({s,i}));setTimeout(()=>A.say('x_line',{who:'ma',text:'到了沒？'}),700)}
 step(dt){this.t+=dt;if(this.sub){this.sub.step(dt);return}if(this.st===2&&this.t>2.8){this.st=3;this.t=0;this.f=0;this.e=EX();A.music('gu');A.say('x_next',{who:'gu',text:'有對象了沒？'})}if(this.st===3){const v=A.mouth('gu');toward(this.e,EX({el:.7,er:.7,mc:.6,br:.3,mo:v*.9,pi:.08}),dt,9);if(this.t>1.4)this.f+=dt/5.2;if(this.f>=1&&!this.pf){this.pf=1;this.t=0;A.sfx('puff')}if(this.pf&&this.t>1.3){this.st=4;this.sub=new Story('end2',L,U.px,()=>{this.sub=null;this.st=5;this.t=0;this.pk=0;A.music('title')})}}}
 down(x,y){this.p=[x,y];if(this.sub){this.sub.tap();return}if(this.st===0&&Math.abs(x-266)<44&&Math.abs(y-L.H*.5)<50)this.h=1;if(this.st===3)this.no=1.6;if(this.st===5){if(!this.pk&&Math.abs(x-104)<56&&Math.abs(y-L.H*.36)<64){this.pk=1;this.t=0;A.sfx('pop');A.sfx('ding',{at:.2})}else if(this.pk&&this.t>3.2){sv.done=1;sv.lv=Math.max(sv.lv,8);sv.st.ba=3;save();U.last=0;U.go('table')}}}
 move(x,y){this.p=[x,y]}up(){if(this.h&&!this.st){this.h=0;this.st=1;A.sfx('pop');this.sub=new Story('end1',L,U.px,()=>{this.sub=null;this.st=2;this.t=0;A.music('')})}}
 draw(){const t=this.t;if(this.sub){this.sub.draw();return}if(this.st===0){bg('line',L,{},U.px);const y=L.H*.5;tx('手機響了一聲。',200,y-150,22,{f:FK,c:INK});at(200,y-6,0,back(cl(t/.3)),()=>{shp(box(-140,-52,280,104),CREAM,5,{pol:1});tx('媽媽',-120,-68,20,{f:F1,al:'left'})});this.T.forEach((q,i)=>{const h=i===2&&this.h;tile(q.s,'ma',h?this.p[0]:134+i*66,h?this.p[1]-14:y+Math.sin(t*3+i)*2,62,{v:i,lift:h?14:0})});if(!this.h)tx('夾掉「沒」，回她',200,y+92,22,{c:'#7a1410',s:CREAM,sw:7});return}
  if(this.st===2){g.fillStyle=INK;g.fillRect(0,0,W,L.H);alpha(cl(t)*cl((2.8-t)*2),()=>tx('隔年，除夕',200,L.H*.46,44,{f:F1,c:CREAM}));return}
  if(this.st===3){const L=BL;bg('table',L,{k:'gu'},U.px);if(!this.tb)this.tb=Object.assign(Object.create(Story.prototype),{px:U.px,s:['gu'],k:'end',i:0,d:9,w:'gu'});Object.assign(this.tb,{e:this.e,v:A.mouth('gu'),T:t});if(this.tb.ft){this.tb.ft.step(1/60);this.tb.gs.step(1/60)}this.tb.table('gu','gu',{f:'soft'},this.tt=(this.tt||0)+1/60,1);[...'有對象了沒'].forEach((s,i)=>{const k=back(cl(t*2-i*.2+ (this.pf?9:0)));if(k>0)tile(s,this.pf?'off':'gu',200+(i-2)*66,L.PY+Math.sin(t*2+i)*2,66*k,{v:i})});const q=cl(this.f),y=L.PY+60,X=mix(338,72,q);if(!this.pf){cut([[62,y],[X,y]],9,INK,.9,.9);cut([[62,y],[X,y]],5,'#e8d2a0',.9,.9);if(this.f>0)shp(elp(X,y,8+rnd(3),8),'#ffe14a',3)}else for(let i=0;i<3;i++)alpha(cl(1-t),()=>curl(70+i*12,y-10-t*40,10+t*10,1,4,CREAM,i,1.2));this.no=Math.max(0,(this.no||0)-.016);if(t>2.2||this.no>0)alpha(this.pf?0:1,()=>tx('這次，不用夾。',200,L.PY+120,23,{f:FK,c:CREAM,s:INK,sw:6}));tx(this.pf&&t<1.2?'……噗。':'',90,y-46,26,{c:CREAM,s:INK,sw:7});return}
  if(this.st===5){g.fillStyle='#d2301d';g.fillRect(0,0,W,L.H);seedAt(20);rays(200,L.H*.36,60,900,28,.055,'#e0492e',.25,t*.04);const y=L.H*.36;tx('名字是爸爸取的',200,y-110,22,{f:FK,c:CREAM,s:INK,sw:6});[...'吳艾仁'].forEach((s,i)=>{let x=104+i*96,yy=y+Math.sin(t*2+i)*3,r=(i-1)*.03,o='gu';if(i===0&&this.pk){const q=t*1.5;x-=q*80;yy+=q*q*600-q*140;r=-q*4}else if(this.pk){x-=48*eo(t*3);o='win'}tile(s,o,x,yy,i===0&&!this.pk?92:92+(this.pk?Math.sin(cl(t*3)*PI)*14:0),{r,v:i})});if(!this.pk)tx('還有一個字，可以夾',200,y+96,24,{c:'#ffe14a',s:INK,sw:7});else{alpha(cl(t-.7),()=>{tx('艾仁，愛人。',200,y+92,34,{f:F1,c:CREAM,s:INK,sw:9})});alpha(cl(t-1.8),()=>{const Y=y+176;['有對象了沒？','全劇終','謝謝你陪他吃完九道菜','走春與語錄本，都還等著你'].forEach((s,i)=>tx(s,200,Y+[0,50,96,124][i],[28,40,19,19][i],{f:i<2?F1:FK,c:i===1?'#ffe14a':CREAM,s:INK,sw:i<2?8:5}))});if(t>3.2)tx('點一下回桌',200,L.H-L.BOT-54+Math.sin(t*5)*3,22,{c:'#ffe14a',s:INK,sw:7})}}}}
// ---- 走春：一家一家拜年，三條命到底 ----
class Endless{constructor(){this.ks=['gu','bo','shen','duo','po','san'];this.n=0;this.hs=0;this.sc=0;this.meHp=5;this.swap()}
 swap(){const L_=this.ks.filter(k=>k!==this.k);this.k=pick(L_);this.n++;const k=this.k;A.voices([k]);A.music(FOE[k].mus);const o=this.B,B=this.B=new Battle(k,BL,{px:U.px,mode:'endless',me:5,meHp:o?Math.min(5,o.me+(this.n%3===0?1:0)):5,balls:o?o.balls:2,intro:0,heat:this.n>7?3:this.n>3?2:1,spd:1+Math.min(.45,(this.n-1)*.045),hpk:.36+Math.min(.5,this.n*.03),onFound:(b,j,t)=>U.found(b,j,t),done:(w,B)=>this.end(w)});if(o){B.combo=o.combo;B.best=o.best;B.gods=o.gods;B.bowl=o.bowl.filter(b=>!b.h);B.stat=o.stat;B.good=o.good}B.ph=this.n>3?1:0;const me=this;B.run((function*(){B.set('say');B.banner={t:0,s:'第 '+me.n+' 家　'+FOE[k].n,k};B.bark('start');yield 1.3;B.banner=null;const pat=FOE[k].pat;let i=0;while(!B.dead){const P=[...pat[1]];for(const s of P){if(B.dead)return;if(s==='q')yield*B.oneT(Q[k].list,k+'_l');else if(ACT[s]&&!(s==='ult'&&me.n<4))yield*ACT[s](B)}}})())}
 end(w){if(w){this.hs++;this.trans=.01;U.trans={t:0,f:()=>this.swap()};return}const s=this.B.stat.ok*10+this.B.gods*15+this.hs*100+this.B.best*5;this.ov=1;this.sc=s;this.nb=s>sv.best;sv.best=Math.max(sv.best,s);save();this.t=0;A.music(this.nb?'win':'')}
 step(dt){if(this.ov){this.t+=dt;return}this.B.step(dt)}
 down(x,y){if(!this.ov)this.B.down(x,y)}move(...a){if(!this.ov)this.B.move(...a)}up(x,y){if(!this.ov)this.B.up(x,y)}
 draw(){this.B.draw();const s=this.B.stat.ok*10+this.B.gods*15+this.hs*100;if(!this.ov){at(330,L.TOP+58,.02,1,()=>{const q='拜 '+this.hs+' 家　'+s+' 分',w=tw(q,15,F2)+20;shp(box(-w+54,-13,w,26),INK,0,{pol:1});tx(q,54-w/2,0,15,{c:'#ffe14a'})});return}const y=L.H*.5;g.globalAlpha=.55;g.fillStyle='#1a0a08';g.fillRect(0,0,W,L.H);g.globalAlpha=1;at(200,y,-.01,back(cl(this.t/.3)),()=>{shp(box(-172,-140,344,280),CREAM,6,{pol:1});g.strokeStyle=RED;g.lineWidth=3;g.strokeRect(-162,-130,324,260);tx('拜年拜到沒話講',0,-98,31,{f:F1,c:'#c8241a'});tx(this.sc,0,-36,64,{c:INK});tx(this.nb?'新紀錄！':'最高 '+sv.best,0,10,20,{c:this.nb?'#c8241a':'#7a5a44'});tx(`拜了 ${this.hs} 家　頂回去 ${this.B.stat.ok} 句　神回 ${this.B.gods} 次`,0,46,16,{f:FK})});slip(U,'endless','再走一趟',200,y+104,210);U.link('table2','回桌',200,y+178)}}
// ---- 迴圈與手指 ----
const pt=e=>[(e.clientX-OX)/S,(e.clientY-OY)/S];let pid=null,lp=[0,0];
cv.addEventListener('pointerdown',e=>{e.preventDefault();A.unlock();const[x,y]=pt(e);if(U.trans&&U.trans.t<.5)return;if(pid!==null&&!(U.scr instanceof Battle&&U.scr.act)&&!(U.scr instanceof Duel))return;pid=e.pointerId;lp=[x,y];try{cv.setPointerCapture(pid)}catch(e){}dn(x,y)});
const dn=(x,y)=>{if(U.ov&&U.ov.down&&U.ov.down(x,y)){U.cap='ov';return}for(let i=U.hits.length;i--;){const h=U.hits[i];if(x>h.x&&x<h.x+h.w&&y>h.y&&y<h.y+h.h){U.press=h.id;return}}if(U.ov)return;const s=U.scr;U.cap='scr';if(s instanceof Story){U.tapS=1;return}s.down&&s.down(x,y)};
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const[x,y]=pt(e);mv(x,y)});
const mv=(x,y)=>{const[ox,oy]=lp;lp=[x,y];if(U.press)return;if(U.cap==='ov'){U.ov&&U.ov.move(x,y);return}const s=U.scr;if(U.ov||!s.move)return;s.move(x,y,ox,oy)};
const upf=e=>{if(e.pointerId!==pid)return;pid=null;const[x,y]=pt(e);up_(x,y)};cv.addEventListener('pointerup',upf);cv.addEventListener('pointercancel',upf);
const up_=(x,y)=>{if(U.press){const p=U.press;U.press=null;const h=U.hits.find(h=>h.id===p);if(h&&x>h.x-14&&x<h.x+h.w+14&&y>h.y-14&&y<h.y+h.h+14){A.sfx('clack',{v:.6});if(p==='pause')U.ov=new Pause(1);else U.act(p)}return}if(U.cap==='ov'){U.ov&&U.ov.up&&U.ov.up();U.cap=null;return}const s=U.scr;if(U.tapS){U.tapS=0;s.tap&&s.tap();return}if(!U.ov&&s.up)s.up(x,y)};
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!U.ov&&!U.trans&&['battle','endless','dad'].includes(U.name)&&!(U.scr.ov||U.scr.over))U.ov=new Pause(1)});
function step(dt){U.t+=dt;if(U.trans){const T=U.trans;T.t+=dt;if(T.t>.26&&!T.d){T.d=1;T.f()}if(T.t>.55)U.trans=null}if(U.ov){U.ov.step(dt);return}if(U.trans&&!U.trans.d&&U.scr instanceof Battle)return;U.scr&&U.scr.step(dt);if(U.toT>0)U.toT-=dt}
function draw(){D.g=g;boil(U.t);g.setTransform(1,0,0,1,0,0);g.fillStyle='#1a0a08';g.fillRect(0,0,cv.width,cv.height);const k=S*dpr;g.setTransform(k,0,0,k,OX*dpr,OY*dpr);g.save();g.beginPath();g.rect(0,0,W,L.H);g.clip();U.hits=[];const s=U.scr;if(s){if(s instanceof Result&&U.under)U.under.draw&&(U.under.noHud=1,U.under.noStick=1,U.under.bub=null,U.under.draw());s.draw();if(U.name==='battle'||U.name==='endless'&&!s.ov)U.hit('pause',344,L.TOP-10,60,64);if(U.name==='dad'||U.name==='put'){at(372,L.TOP+27,.05,1,()=>{shp(box(-17,-17,34,34),'#c8241a',3.4,{pol:1});tx('停',0,1,21,{f:F1,c:CREAM})});U.hit('pause',344,L.TOP,60,60)}if(s instanceof Story&&(sv.lv>0||sv.done)){at(362,L.TOP+28,.03,1,()=>{shp(box(-26,-15,52,30),INK,0,{pol:1});tx('跳過',0,0,16,{c:CREAM})});U.hit('skip',326,L.TOP+4,72,50)}}
 if(U.toT>0){at(200,L.H*.5,-.02,1,()=>{const w=tw(U.toast,22,F2)+40;shp(box(-w/2,-24,w,48),'#ffe14a',5,{pol:1});tx(U.toast,0,0,22,{c:'#7a1410'})})}
 if(U.ov){U.hits=[];U.ov.draw()}
 // 換場：紅紙合上再打開
 if(U.trans){const t=U.trans.t,q=t<.26?eo(t/.26):1-eo((t-.27)/.28),h=L.H/2*q+2;shp([[-9,-9],[409,-9],[409,h],[300,h+9],[200,h-5],[90,h+8],[-9,h]],'#c8241a',6,{pol:1});shp([[-9,L.H+9],[409,L.H+9],[409,L.H-h],[310,L.H-h-9],[200,L.H-h+5],[100,L.H-h-8],[-9,L.H-h]],'#c8241a',6,{pol:1});if(q>.85)tx('春',200,L.H/2,120*q,{f:F1,c:'#ffd84a',s:INK,sw:16})}
 g.restore();
 // 印刷的紙紋與白邊
 const j=(U.t*5|0)%4;g.save();g.setTransform(dpr*.9,0,0,dpr*.9,-j*61*dpr,-j*37*dpr);g.fillStyle=pat||(pat=g.createPattern(grain,'repeat'));g.fillRect(0,0,cv.width*2,cv.height*2);g.restore()}
let pat=null,last=0;addEventListener('resize',()=>{fit();pat=null});
function loop(t){requestAnimationFrame(loop);if(window.HOLD||T_.hold||t-last<10)return;const d=Math.min(.05,(t-last)/1000||0);tune(t-last);last=t;A.hold(!!U.ov);step(d);draw()}
// 畫面順不順自己量：跑不動才降燈光，降了沒比較順就還原（例如手機省電模式本來就 30 格）
const TU={p:0,n:0,s:0,m:0,w:240};function tune(ms){if(TU.p<0||!(ms>0)||ms>120)return;if(TU.w>0){TU.w--;return}TU.n++;TU.s+=ms;if(TU.n<(TU.p?60:120))return;const a=TU.s/TU.n;TU.n=TU.s=0;TU.w=20;if(TU.p===0){if(a<24){TU.w=900;return}TU.m=a;TU.p=1;LP.q=2}else if(TU.p===1){if(a>TU.m*.85){LP.q=0;TU.p=-1}else{TU.p=2;LP.q=1}}else{if(a>25&&a>TU.m*.88)LP.q=2;TU.p=-1}}
fit();
window.T_={U,A,L,BL,sv,step,draw,dn:(x,y)=>{lp=[x,y];dn(x,y)},mv,up:up_,Battle,Q,FOE,STG,fit,save,D,Story,SCR,Pause,Result};
const ld=document.getElementById('ld');Promise.race([Promise.all([A.load(),loadMo().catch(()=>0),document.fonts.load('40px Carve','有福'),document.fonts.load('40px CarveB','有福'),document.fonts.load('20px Kai','有福')]),new Promise(r=>setTimeout(r,6000))]).then(()=>{clearTiles();clearBG();U.name='title';U.scr=new Title(U);ld.remove();window.ready=1;requestAnimationFrame(loop)});
if(document.fonts)document.fonts.ready.then(()=>{clearTiles();clearBG()});
