// 劇情：一格一格，點一下往下
import {D,INK,RED,GOLD,TEAL,CREAM,PAPER,NAVY,PI,TAU,cl,mix,sm,eo,back,rnd,shp,cut,box,elp,dot,tx,tw,wrap,F1,F2,FK,at,alpha,rays,burst,fill,clip,pol,rim,curl,seedAt} from './ink.js';
import {STORY,CAST} from './data.js';
import {A} from './audio.js';
import {bg,tableTop} from './set.js';
import {person,WEAR,lper} from './fig.js';
import {carScene} from './home.js';
import {EX,toward} from './face.js';
import {tile} from './tile.js';
import {phone,leg,bowl,frame} from './prop.js';
import {LK} from './face.js';
import {lit} from './light.js';
import {BL,fitWho} from './lay.js';
import {Feast,IT} from './feast.js';
import {Guests} from './guest.js';
import {sit,stand,perform,emoOf,emote} from './play.js';
import {Battle} from './battle.js';
import {sinkTop} from './home.js';
export const XF={happy:{hp:1,mc:1,mo:.15,pi:.08},soft:{el:.8,er:.8,mc:.5,ba:-.25,br:.2},wow:{el:1.3,er:1.3,br:1,mc:.9,mo:.4,mw:1.1},stern:{el:.55,er:.55,ba:.7,mc:-.5,pi:.12,ly:.3},smug:{el:.5,er:.7,mc:.9,ba:.15,br:.3,pi:.14},tired:{el:.45,er:.45,mc:-.4,ba:-.5,ly:.4},ask:{el:1.1,er:.9,br:.6,mc:.2,ti:.08},sad:{el:.6,er:.6,ba:-.8,mc:-.4,ly:.5},cry:{hp:1,ba:-.8,mc:.4,tr:.8},plain:{el:.6,er:.6,mc:-.1,ba:.05},blank:{el:1.35,er:1.35,br:.9,ba:-.3,mo:.18,mw:.5},shock:{el:1.4,er:1.4,br:1,ba:-.7,mo:.8,mw:.8,sw:1,sh:.2},panic:{el:1.3,er:1.3,br:.8,ba:-.9,te:1,mw:1.1,sw:1},uneasy:{el:.9,er:.9,lx:.8,ba:-.6,mc:-.2,sw:.7},sigh:{el:0,er:0,ba:-.6,mo:.2,mw:.6,ti:.08},oops:{el:1.1,er:1.1,lx:.9,br:.5,mc:-.1,ba:-.3,mw:.6},busy:{el:.6,er:.6,ly:.7,mc:.3,ya:-.3}};
export class Story{constructor(k,L,px,end){this.k=k;this.S=STORY[k];this.L=L;this.px=px;this.end=end;this.i=-1;this.t=0;this.e=EX();this.next()}
 next(){this.i++;const s=this.S[this.i];if(!s){if(!this.dn){this.dn=1;A.hush();this.end()}return}this.t=0;this.full=0;this.s=s;const o=s[3];this.o=o;const w=o.who||(o.me?'me':null);if(w!==this.w||o.set!==this.set){this.in=0;this.e=EX(XF[o.f||o.me]||{})}this.w=w;this.set=o.set;A.hush();this.d=A.say(`${this.k}.${this.i}`,{who:s[0],text:s[1],tel:s[0]==='san'});if(o.sfx)A.sfx(o.sfx)}
 tap(){if(this.t<.25)return;const id=`${this.k}.${this.i}`,p=A.pos(this.s[0],id);if(!this.full&&p!=null&&p<this.d-.35){this.full=1;A.sfx('tok',{v:.25});return}A.sfx('tok',{v:.4});this.next()}
 step(dt){A.tick(dt);this.t+=dt;this.in=(this.in||0)+dt;const o=this.o;if(!o)return;this.dt=dt;this.T=(this.T||0)+dt;if(this.ft){this.ft.step(dt);this.gs.step(dt)}const v=this.v=this.w?A.mouth(this.w):0,X=XF[o.f||o.me]||{};toward(this.e,EX({...X,mo:Math.max((X.mo||0)*(v>.02?.3:1),v*.95)}),dt,11);if(this.t>this.d+2.6&&!A.any())this.next()}
 // 表情加上動作捕捉的點頭轉頭
 face(P){const x=P.x||{},e={...this.e};for(const k in x){if(k==='hit')continue;if(k==='ya'||k==='pi'||k==='ti')e[k]=(e[k]||0)+x[k];else if(k==='mo')e.mo=Math.max(e.mo,x.mo*(this.v>.02?.4:1));else if(k!=='el'&&k!=='er')e[k]=x[k]}return e}
 // 手換位置時不要用跳的
 sm(T){const k=1-Math.exp(-(this.dt||.016)*16);if(!this.arms||this.aw!==this.w){this.aw=this.w;return this.arms=T.map(a=>({...a}))}return this.arms=T.map((a,i)=>{const p=this.arms[i];if(!p||a.off||p.off)return{...a};const o={...a};for(const q of['x','y','ex','ey'])if(a[q]!=null&&p[q]!=null)o[q]=p[q]+(a[q]-p[q])*k;return o})}
 // 飯桌：跟對戰同一個角度，人、菜、手都照真的大小
 table(kk,w,o,t,q){const L=BL,px=this.px;if(!this.ft||this.fk!==kk){this.fk=kk;this.ft=new Feast(kk,L,px);this.gs=new Guests(kk,L,px)}if(w!=='san')this.gs.draw(w);else if(kk==='san')this.gs.draw();
  if(!w){tableTop(L,kk,px);this.ft.draw(1);this.ft.draw(2);return}
  const{R,CY}=fitWho(w,L),f=o.f||o.me,talk=this.s[0]===w,en=talk&&!o.pose&&['gu','bo','shen','duo','po','san'].includes(w)&&(t<this.d+.5||t%5<3)?emoOf(this.s[2]):null,EM_=en?emote(en,w,t,this.v||0,null,this.i&1):null,P=EM_?{...EM_,x:EM_.e}:sit(w,f,t,this.v||0,this.d,{talk,pose:o.pose,s:this.i+this.k.length}),y=CY+(1-q)*200,e=this.face(P),A_=this.sm(P.a),br=Math.sin(t*2)*2;
  if(w==='san'){tableTop(L,kk,px);Battle.prototype.drawTab.call({L:{...L,CY},R,id:'san',st:'say',stT:9,t:this.T||0,rt:this.T||0,x:200,px,P:{},doo:[],glit:f==='sad'||f==='cry'?.2+.2*Math.sin(t*3):0,frzT:0},{e,a:A_,sh:P.sh,lean:P.lean,br});this.ft.draw(1);this.ft.draw(2);return}
  const pt=part=>()=>{if(part==='arms')for(const[n,X,Y,s,...a]of P.seat||[])at(200+X*R/100,CY+Y*R/100,0,R/100*(s||1),()=>IT[n](...a));seedAt(100);person(w,200,y,R,{e,a:A_,sh:P.sh,lean:P.lean,br,part})};
  lit(px,pt('body'),{key:'q',now:this.T||0,tag:this.k+this.i,hold:.031,h:Math.ceil(L.TY+30),cx:200,cy:CY+10,hx:200,hy:L.CY+10,r:R*1.5});tableTop(L,kk,px);lit(px,pt('arms'),{key:'r',now:this.T||0,tag:this.k+this.i,hold:.04,y0:Math.max(0,Math.floor(L.CY-R*1.5)),h:Math.ceil(L.TY+R*1.42),cx:200,cy:CY+10,hx:200,hy:L.CY+10,r:R*1.5,sh:.24,sx:6,sy:10,gs:.3,ra:0,hat:'rgba(92,14,26,.17)'});this.ft.draw(1);this.ft.draw(2)}
 dishes(L){if(this.fk!=='d'){this.fk='d';this.ft=new Feast('all',L,this.px);this.gs=new Guests('all',L,this.px)}this.ft.draw(1);this.ft.draw(2)}
 // 廚房：媽媽在水槽前面
 sink(t){const L=BL,{R,CY}=fitWho('ma',L),P=perform('ma',this.v>.02||this.s[0]==='ma'?'say':'idle',this.T||0,this.v||0),e=this.face({x:{}});const E={...EX(P.e),mo:Math.max(this.v||0,P.e.mo||0)},at_=f=>at(200,CY,0,R/100,f);lit(this.px,()=>{seedAt(100);person('ma',200,CY,R,{e:E,a:P.a,sh:P.sh,lean:P.lean,part:'body'})},{key:'q',now:this.T||0,tag:this.k+this.i,hold:.031,h:Math.ceil(L.TY+30),cx:200,cy:CY+10,hx:200,hy:L.CY+10,r:R*1.5});sinkTop(L,this.px,this.T||0,0);lit(this.px,()=>{at_(P.back);seedAt(100);person('ma',200,CY,R,{e:E,a:P.a,sh:P.sh,lean:P.lean,part:'arms'})},{key:'r',now:this.T||0,tag:this.k+this.i,hold:.04,y0:Math.max(0,Math.floor(L.CY-R*1.5)),h:Math.ceil(L.TY+R*1.42),cx:200,cy:CY+10,hx:200,hy:L.CY+10,r:R*1.5,sh:.24,sx:6,sy:10,gs:.3,ra:0,hat:'rgba(92,14,26,.17)'});at_(P.front)}
 draw(){if(!this.s)return;const L=this.L,g=D.g,o=this.o,s=this.s,t=this.t,H=L.H;const K=o.set==='table'?(this.k.startsWith('all')?'all':this.k.startsWith('end')?'gu':this.k.replace(/\d$/,'')==='op'?'gu':this.k.replace(/\d$/,'')):'';
  g.save();const cam=o.cam?mix(1,1.34,sm(t/.5)):1+Math.min(.05,t*.012);g.translate(200,L.CY+20);g.scale(cam,cam);g.translate(-200,-L.CY-20);
  const kk=o.set==='phone'?'san':['gu','bo','shen','po','san','all'].includes(K)?K:'gu',tb=o.set==='table'||o.set==='phone';bg(tb?'table':o.set,tb||o.set==='kitchen'&&this.w==='ma'?BL:L,{k:o.set==='phone'?'san':kk},this.px);
  const q=back(cl(this.in/.26)),w=this.w,big=!tb,R=big?86:78,cy=big?L.CY+44:L.CY+6;
  if(o.set==='gong'){const y=L.CY+50;frame(200,y,250,300,()=>{fill(box(-140,-160,280,320),'#dcc79a');rays(0,-20,60,300,22,.07,'#cfb684',.2);seedAt(100);person('gong',0,-20,84,{e:this.e,a:[]})},'#5f3018')}
  else if(tb){this.table(kk,w,o,t,q)}
  else if(o.set==='kitchen'&&w==='ma'){this.sink(t)}
  else if(o.set==='line'){const y=L.TOP+120;shp(box(24,y,352,H-y-200),'#eaf4f2',5,{pol:1});shp(box(24,y,352,50),'#3f7f86',4,{pol:1});tx('媽媽',200,y+26,23,{f:F1,c:CREAM});const b=(s,x,yy,me,k)=>{const wd=tw(s,24,FK)+36;at(me?356-wd/2:44+wd/2,yy,0,back(cl(k)),()=>{shp(box(-wd/2,-23,wd,46),me?'#a9d98a':CREAM,3.6,{pol:1});tx(s,0,0,24,{f:FK})})};b('到了沒？',0,y+100,0,1);b('到了。',0,y+164,1,this.i?1:t/.25);if(this.i)b('下次不用帶對象，',0,y+232,0,t/.25),b('帶自己就好。',0,y+288,0,(t-.7)/.25)}
  else if(o.set==='pocket'){const y=mix(L.H*.24,L.H*.43,sm(t/1.1));at(200,y,Math.sin(t*2)*.05,1,()=>tile('沒','gu',0,0,92));g.save();g.beginPath();g.rect(0,L.H*.44+6,400,400);g.clip();bg('pocket',L,{},this.px);g.restore()}
  else if(o.set==='bowl'){at(200,L.TY+112,0,.68,()=>shp([[-62,-20],[-46,-44],[0,-58],[46,-44],[62,-20],[0,-4]],'#fffaf0',3.2));this.dishes(L)}
  else if(o.set==='car')carScene(L,this.px,this.T_=(this.T_||0)+1/60,this.e,this.em=this.em||EX({el:.7,er:.7,mc:.05,ya:.12,lx:.3}));
  else if(o.set==='leg'){at(204,L.TY+116,-.5+Math.sin(t*2)*.02,1.02,()=>leg(0,0));g.save();g.beginPath();g.rect(0,L.TY+137,400,500);g.clip();bg('leg',L,{},this.px);g.restore();this.dishes(L);for(let i=0;i<3;i++){const u=(t*.4+i*.33)%1;alpha(.7*(1-u),()=>curl(160+i*40,L.TY+70-u*60,12+u*10,i%2?1:-1,4,'#fff6e0',PI/2,1.1))}}
  else if(w){const dy=(1-q)*220,kid=w==='duo'?70:0,P=stand(w,o.f||o.me,t,this.v||0,this.d,armsOf(w,o,t).map(h=>w==='duo'&&(o.f==='wow'||o.f==='soft'||o.f==='smug')?{...h,lock:1}:h),{talk:s[0]===w&&!/內心|獨白/.test(s[2]),lock:w==='wang',s:this.i+this.k.length});lper(this.px,w,200,cy+dy+kid,w==='duo'?R*.88:R,{e:this.face(P),a:this.sm(P.a),sh:P.sh,long:1,hold:w==='wang'?()=>potUp(200,cy+dy,R/100,t):w==='ba'?()=>bagUp(200,cy+dy,R/100,t):0,br:Math.sin(t*2)*2,lean:P.lean+Math.sin(t*1.1)*.03},{key:'q',now:this.T||0,tag:this.k+this.i,hold:.031,h:H,hy:cy+kid,r:R*1.9,cy:cy+dy+90,sh:.24,gs:.7,hat:'rgba(92,14,26,.26)'})}
  g.restore();
  if(!tb&&!['gong','bowl','leg','chop','pocket','car'].includes(o.set)){const y0=H-L.BOT-128;shp(box(-10,y0,420,H-y0+20),'#7a1f16',6,{pol:1});for(let i=0;i<12;i++)curl(6+i*36,y0+24,11,i%2?1:-1,3.4,'#a8382a',PI,1.2);for(let i=0;i<13;i++)curl(-10+i*36,H-L.BOT-22,11,i%2?-1:1,3.4,'#a8382a',0,1.2)}
  // 對話：一張紅邊長紙
  const inn=/內心|獨白/.test(s[2]),z=23,Ls=wrap(s[1],z,300,FK),h=Math.max(92,Ls.length*z*1.42+46),y=H-L.BOT-h/2-56,k=eo(t/.16);at(200,y+(1-k)*20,0,1,()=>{shp(box(-184,-h/2,368,h),inn?'#3a2420':CREAM,5,{pol:1});g.strokeStyle=inn?'#8a5a4a':RED;g.lineWidth=2.6;g.strokeRect(-175,-h/2+9,350,h-18);const n=CAST[s[0]].n;const nw=tw(n,20,F1)+28;at(-168+nw/2,-h/2-5,-.03,1,()=>{shp(box(-nw/2,-16,nw,32),s[0]==='me'?'#355a79':RED,4,{pol:1});tx(n,0,0,20,{f:F1,c:CREAM})});let c=0;const sid=`${this.k}.${this.i}`,sp=A.pos(s[0],sid),N=this.full||sp==null||!A.talking(s[0])?(t<.06?0:1e9):A.shown(sid,s[1],sp);Ls.forEach((l,i)=>{const a=l.slice(0,Math.max(0,N-c));c+=l.length;tx(a,-160,8+(i-(Ls.length-1)/2)*z*1.42,z,{f:FK,c:inn?'#f6e7c8':INK,al:'left'})});if(N>=s[1].length)shp([[156,h/2-26+Math.sin(t*6)*3],[172,h/2-26+Math.sin(t*6)*3],[164,h/2-14+Math.sin(t*6)*3]],inn?CREAM:RED,2,{pol:1})})}
}
// 站著的時候：手自然垂下，或拿東西
const standArms=(w,o,t)=>{const S=WEAR[w].sw,f=o.f||o.me,b=Math.sin(t*1.6)*2,H=(s,m={})=>({x:s*(S+8),y:318+b,ex:s*(S+15),ey:228,pose:'fist',...m}),open=s=>({x:s*(S+44),y:190+b*2,ex:s*(S+20),ey:262,pose:'open'});
 if(w==='wang')return[-1,1].map(s=>({x:s*70,y:262+b,ex:s*(S+20),ey:236,pose:'grip'}));
 if(w==='ma')return f==='happy'?[{x:-(S+34),y:108+Math.sin(t*7)*5,ex:-(S+24),ey:210,pose:'open'},H(1)]:[-1,1].map(s=>({x:s*24,y:246+b*s,ex:s*(S+16),ey:252,pose:'fist'}));
 if(w==='ba')return[f==='oops'?H(-1):H(-1),H(1,{lock:1})];
 return[H(-1),H(1)]};
const potUp=(x,y,k,t)=>at(x,y+Math.sin(t*1.6)*2*k,0,k,()=>{for(const s of[-1,1])shp([[s*56,236],[s*82,240],[s*84,258],[s*56,258]],'#4c555c',4);shp([[-62,226],[62,226],[56,292],[36,304],[-36,304],[-56,292]],'#8a969c',4.6,{in(){cut([[-50,248],[-46,284]],5,'#b9c4c8',.4,.4);cut([[-60,240],[60,240]],3,'#5f6b71',.8,.8)}});shp([[-66,228],[-44,208],[0,200],[44,208],[66,228]],'#a3adb2',4.4);shp(elp(0,196,11,8),'#3a4046',3.6)});
const bagUp=(x,y,k,t)=>at(x+138*k,y+(330+Math.sin(t*1.6)*2)*k,Math.sin(t*1.4)*.03,k,()=>{for(const s of[-1,1])cut([[s*6,-6],[s*22,52]],7,INK,.9,.9),cut([[s*6,-6],[s*22,52]],3.4,'#e8604a',.9,.9);shp([[-44,50],[44,50],[52,158],[-52,158]],RED,4.6,{pol:1,in(){cut([[34,54],[40,154]],10,'#8f1d16',.9,.9)}});tx('菜',0,104,48,{f:F1,c:CREAM})});
const armsOf=(w,o,t)=>{const f=o.f||o.me,b=Math.sin(t*1.6)*2;if(o.set==='train'){const q=Math.sin(t*1.1)*5;return[{x:-124,y:318+b,ex:-131,ey:228,pose:'fist',lock:1},{x:151+q*.3,y:-176,ex:182+q*.5,ey:-14,pose:'grip',dir:-.08,lock:1}]}if(w==='duo'){if(f==='soft')return[{x:-92,y:262+b,ex:-108,ey:214,pose:'fist'},{x:52,y:150+b*2,ex:112,ey:218,pose:'point',z:1.12}];if(f==='smug')return[-1,1].map(s=>({x:s*74,y:216+b,ex:s*132,ey:196,pose:'fist',dir:-s*1.1}));if(f==='wow')return[-1,1].map((s,i)=>({x:s*(112+b*3),y:28+Math.sin(t*9+i*2)*16,ex:s*128,ey:178,pose:'spread'}));return[-1,1].map(s=>({x:s*92,y:262+b*s,ex:s*108,ey:214,pose:'fist'}))}return standArms(w,o,t)||[-1,1].map(s=>({x:s*(WEAR[w].sw+8),y:318,ex:s*(WEAR[w].sw+15),ey:228,pose:'fist'}))};
