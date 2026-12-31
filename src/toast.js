// 真的敬酒：他倒、你端、碰杯（杯口要比長輩低）、自己喝乾、亮杯底。杯子裡的酒是真的水：斜了就往低的那邊流，超過杯口才會出來
import {D,INK,CREAM,GOLD,PI,TAU,cl,mix,sm,eo,ei,back,rnd,at,shp,cut,elp,dot,alpha,fill,path,rim,mc,vol,box,tx,F2,curl,blob} from './ink.js';
import {A} from './audio.js';
import {hand} from './hand.js';
import {tube} from './ink.js';
const WINE='#f3d98a',WIN2='#c98f2e';
// ---- 平面的杯子：口半寬 17、底半寬 12.5、高 46 ----
const HH=23,IN=[[-15.6,-HH],[15.6,-HH],[11.4,HH-7],[-11.4,HH-7]],OUT=[[-17,-HH],[17,-HH],[12.5,HH],[-12.5,HH]];
const rot=(P,r)=>{const c=Math.cos(r),s=Math.sin(r);return P.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c])};
const below=(P,h)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],A_=a[1]>=h,B_=b[1]>=h;if(A_)o.push(a);if(A_!==B_){const t=(h-a[1])/(b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*t,h])}}return o};
const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
const AIN=area(IN);
// 這個角度最多裝得下多少
export const holds=r=>{const P=rot(IN,r),y=Math.max(P[0][1],P[1][1]);const Q=below(P,y);return Q.length>2?area(Q)/AIN:0};
const water=(r,lv)=>{const P=rot(IN,r);let a=Math.min(...P.map(p=>p[1])),b=Math.max(...P.map(p=>p[1]));const T=AIN*lv;for(let i=0;i<13;i++){const m=(a+b)/2,Q=below(P,m);if((Q.length>2?area(Q):0)>T)a=m;else b=m}return below(P,(a+b)/2)};
export function glass2(x,y,s,r,lv,sl=0){at(x,y,0,s,g=>{const O=rot(OUT,r);fill(O,'#e9f4ee70');fill(rot([[-12.2,HH-7],[12.2,HH-7],[12.5,HH],[-12.5,HH]],r),'#ffffff66');
  if(lv>.012){let Q=water(r-sl,lv);if(Q.length>2){Q=rot(Q,sl);fill(Q,WINE);g.save();path(Q);g.clip();const c=rot([[-17,0],[17,0]],r),q=g.createLinearGradient(c[0][0],c[0][1],c[1][0],c[1][1]);q.addColorStop(0,'rgba(255,250,220,.6)');q.addColorStop(.35,'rgba(255,240,190,0)');q.addColorStop(1,'rgba(150,80,20,.45)');g.fillStyle=q;g.fillRect(-60,-60,120,120);g.restore();
    let m=1e9;for(const p of Q)m=Math.min(m,p[1]*Math.cos(sl)-p[0]*Math.sin(sl));const S=Q.filter(p=>Math.abs(p[1]*Math.cos(sl)-p[0]*Math.sin(sl)-m)<.6);if(S.length>1){S.sort((a,b)=>a[0]-b[0]);const a=S[0],b=S.at(-1),w=Math.hypot(b[0]-a[0],b[1]-a[1])/2;at((a[0]+b[0])/2,(a[1]+b[1])/2,sl,1,()=>{shp(elp(0,0,Math.max(1,w),Math.max(1,w*.24),0,14),'#fff0b8',1.2,{c:WIN2,v:0})})}}}
  const k=2.6/Math.sqrt(s);at(0,0,r,1,()=>{rim(OUT.flatMap((p,i)=>{const q=OUT[(i+1)%4];return[0,.25,.5,.75].map(t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)])}),k*1.25);cut([[-13.4,-HH+5],[-9.8,HH-10]],3,'#ffffffd0',.2,.2);cut([[12.6,-HH+7],[9.8,HH-12]],1.8,'#ffffff80',.2,.2);const E=elp(0,-HH,17,4.4,0,18);g.save();path(E);g.fillStyle='#ffffff30';g.fill();g.restore();rim(E,k)})})}
// ---- 立體的杯子：從喝的人眼睛看進去 ----
const R0=.3,R1=.205,SL=.6,MY=-.3,MZ=.6,F=300;
const hull=P=>{P=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=I=>{const r=[];for(const p of I){while(r.length>1&&c(r.at(-2),r.at(-1),p)<=0)r.pop();r.push(p)}r.pop();return r};return[...h(P),...h(P.reverse())]};
const cone=phi=>{const c=Math.cos(phi),s=Math.sin(phi),rad=t=>mix(R0,R1,t);return{pt:(t,th)=>{const q=rad(t),k=R0+Math.sin(th)*q;return[Math.cos(th)*q,MY+c*k+s*SL*t,MZ-s*k+c*SL*t]},cy:t=>MY+c*R0+s*SL*t,uy:c,rad}};
const frac=d=>d<=-1?0:d>=1?1:(Math.acos(-d)+d*Math.sqrt(1-d*d))/PI;
const NS=14;const volAt=(C,h)=>{let v=0,T=0;for(let i=0;i<NS;i++){const t=(i+.5)/NS*.94,q=C.rad(t),a=q*q,d=(h-C.cy(t))/(q*Math.max(.02,Math.abs(C.uy)));T+=a;v+=a*frac(d)}return v/T};
const level3=(C,V)=>{let a=-2,b=2;for(let i=0;i<16;i++){const m=(a+b)/2;if(volAt(C,m)>V)b=m;else a=m}return(a+b)/2};
export function glass3(phi,V,x0,y0,k=1){const g=D.g,C=cone(phi),pr=p=>[x0+F*k*p[0]/p[2],y0-F*k*p[1]/p[2]],ring=(t,n=28)=>[...Array(n)].map((_,i)=>pr(C.pt(t,i/n*TAU))),h=level3(C,V);
 const all=[];for(let i=0;i<=8;i++)all.push(...ring(i/8,28));const H=hull(all);fill(H,'rgba(232,246,240,.17)');
 // 杯底：厚厚一塊玻璃
 const b0=ring(.94),b1=ring(1);fill(b1,'rgba(190,220,216,.30)');
 if(V>.004){const W=[],S=[[],[]];for(let i=0;i<=26;i++){const t=i/26*.94,q=C.rad(t),d=(h-C.cy(t))/(q*(Math.abs(C.uy)<.02?.02:C.uy)),up=C.uy>0;for(let j=0;j<26;j++){const th=j/26*TAU,p=C.pt(t,th);if(p[1]<=h+1e-4)W.push(pr(p))}if(Math.abs(d)<1){const th=Math.asin(d),a=pr(C.pt(t,th)),b=pr(C.pt(t,PI-th));W.push(a,b);S[0].push(a);S[1].push(b)}}
  if(W.length>3){const L=hull(W);g.save();path(L);g.clip();fill(L,'rgba(243,206,110,.72)');let y1=1e9,y2=-1e9;for(const p of L){y1=Math.min(y1,p[1]);y2=Math.max(y2,p[1])}const q=g.createLinearGradient(0,y1,0,y2);q.addColorStop(0,'rgba(255,244,190,.35)');q.addColorStop(1,'rgba(150,76,14,.45)');g.fillStyle=q;g.fillRect(-60,y1,520,y2-y1);g.restore();
   const P=[...S[0],...S[1].reverse()];if(P.length>3){fill(P,'rgba(255,240,178,.62)');g.save();path(P);g.lineWidth=2.4;g.strokeStyle='#b8822a';g.stroke();g.restore()}}}
 const ln=(P,c,w)=>{g.save();path(P);g.lineWidth=w;g.strokeStyle=c;g.stroke();g.restore()};
 ln(b0,'#ffffff90',2);ln(b1,INK,3);rim(H,6);const r0=ring(0,44);ln(r0,INK,9);ln(r0,'#eef7f2',4.6);
 // 杯壁的反光
 for(const[a,w,c]of[[2.55,9,'#ffffffb8'],[2.8,4,'#ffffff90'],[.5,5,'#ffffff70']])cut([.08,.36,.64,.88].map(t=>pr(C.pt(t,a))),w,c,.2,.2);return{h,spill:h-MY,C}}
// 自己伸出去的手臂：靠自己這頭粗、越遠越細
const fpArm=(x0,y0,w0,x1,y1,w1)=>{const g=D.g,L=Math.hypot(x1-x0,y1-y0)||1,ca=(x1-x0)/L,sa=(y1-y0)/L,P=(d,s)=>{const k=d/L,w=mix(w0,w1,k)*.5*s;return[x0+ca*d-sa*w,y0+sa*d+ca*w]},cu=Math.max(L*.55,L-w1*1.5),c1=Math.max(L*.45,cu-w1*.62);
 shp([P(cu-8,-.80),P(L+w1*.12,-.74),P(L+w1*.12,.74),P(cu-8,.80)],'#f2c69a',4.4,{pol:1,v:0,in(){g.fillStyle=tube(x0,y0,x1,y1,w1*.4,1.2);g.fillRect(-300,-300,1100,1700)}});
 shp([P(-10,-1),P(c1,-1.04),P(c1,1.04),P(-10,1)],'#5e86a8',5,{pol:1,v:0,in(){for(let i=0;i<11;i++){const d=c1-14-i*mix(24,40,i/11);cut([P(d,-.98),P(d+6,0),P(d,.98)],3+i*.25,'#7ea3c0',.4,.4)}g.fillStyle=tube(x0,y0,x1,y1,mix(w0,w1,.6)*.52,1.25);g.fillRect(-300,-300,1100,1700)}});
 shp([P(c1-2,-1.16),P(cu,-1.10),P(cu,1.10),P(c1-2,1.16)],'#355a79',4.6,{pol:1,v:0,in(){for(let i=-4;i<5;i++)cut([P(c1,i*.26),P(cu,i*.25)],2.4,'#5e86a8',.4,.4);g.fillStyle=tube(x0,y0,x1,y1,w1*.6,1.3);g.fillRect(-300,-300,1100,1700)}})};
// ---- 流程 ----
const SK='#f2c69a',DK='#d99a72';
export function*toast(B,o={}){const L=B.L,R=B.R/100,LO=o.mine?0:B.heat>1||B.ph?2:1,H=L.H-L.BOT,his=()=>[B.x+B.tst.x*R,L.CY+B.tst.y*R];
 const G={x:B.x+70,y:L.TY+26,s:1.3,r:0,lv:o.mine?.96:0,sl:0,vs:0,ax:0},hx={vx:0};let ph=0,t=0,T=0,low=0,hi=0,near=0,cool=0,k0=0,got=0,phi=-1.4,phT=-1.4,V=0,V0=0,th=0,ck=0,chN=0,gp=0,dt_=0,dur=0,done=0,fl=0,late=0,warn=0,rel=0,flip=0,dr=0,drops=[],said=0;
 B.noStick=1;B.noGrip=1;B.tst={p:'pour',k:0,x:-40,y:168,mx:20,my:300,lv:1};
 const drop=(x,y,vx,vy,z=1)=>drops.push({x,y,vx,vy,z,t:0});
 // 自己的右手：握住杯子（左手在下面托著，跟長輩敬酒要兩隻手）
 const grip=(x,y,s,r)=>{const hs=s*.92,ha=-.62+r*.35,ox=26*hs*Math.sin(ha),oy=-26*hs*Math.cos(ha),wx=x+9*s-ox,wy=y+2*s-oy;fpArm(Math.max(wx+90,410),Math.max(L.H+60,wy+150),150,wx,wy,27*s);at(wx,wy,ha,1,()=>hand('grip',SK,hs,{dk:DK}))};
 const palm=(x,y,s,r)=>{if(Math.abs(r)>.5)return;const hs=s*.84,wx=x-46*s,wy=y+44*s;fpArm(Math.min(wx-60,0),Math.max(L.H+60,wy+150),140,wx,wy,25*s);at(wx,wy,1.02,1,()=>hand('flat',SK,hs,{dk:DK}))};
 const act=B.act={cam:1,toast:1,get v(){return{ph,G,low,his:his(),lv:G.lv,V,phi,flow:fl,th,ck,flip,LO}},
  step(dt){dt_=dt;t+=dt;T+=dt;cool=Math.max(0,cool-dt);
   // 酒在杯子裡晃
   G.vs+=(-G.sl*150-G.vs*5.4-G.ax*.0052)*dt;G.sl=cl(G.sl+G.vs*dt,-.5,.5);
   if(ph===0){const u=eo(T/.45);G.x=mix(B.x+70,214,u);G.y=mix(L.TY+26,L.TY+100,u);G.s=mix(1.25,1.8,u);B.tst.mx=(G.x+2-B.x)/R;B.tst.my=(G.y-G.s*HH-13-L.CY)/R;B.tst.k=cl((T-.55)/.5)*(late?cl(1-(T-late)*3):1);if(T>1.05&&!late){G.lv=Math.min(1.02,G.lv+dt*.36);gp-=dt;if(gp<0){gp=.36;A.sfx('pour',{r:.8+G.lv*.5,v:.7})}G.vs+=rnd(-1,1)*dt*9;if(G.lv>=1.02)late=T}
    if(G.lv>=1&&Math.random()<dt*20&&!late)drop(G.x+rnd(-24,24),G.y-G.s*20,rnd(-30,30),20)}
   if(ph===1){const ox=G.x,oy=G.y;G.x+=(G.tx-G.x)*(1-Math.exp(-dt*17));G.y+=(G.ty-G.y)*(1-Math.exp(-dt*17));const vx=(G.x-ox)/Math.max(dt,.001);G.ax=(vx-hx.vx)/Math.max(dt,.004);G.ax=cl(G.ax,-5200,5200);hx.vx=vx;G.s=mix(1.16,2.7,cl((G.y-(L.TY-90))/(H-L.TY+20)));
    const m=holds(G.sl);if(G.lv>m){const q=G.lv-m;G.lv=m;for(let i=0;i<4;i++)drop(G.x+Math.sign(G.sl||1)*17*G.s,G.y-HH*G.s,rnd(-60,60)+vx*.4,rnd(-90,-10));if(q>.004&&!warn){warn=1;B.say('灑出來了',G.x,G.y-90,{z:24,c:'#ff9d7a',L:.8})}}
    const[X,Y]=his(),z=R*1.15,hr=Y-46*R,mr=G.y-HH*G.s,d=mr-hr,w=17*G.s+17*z,sd=G.x>=X?1:-1;let hit=0;if(Math.abs(d)<66&&Math.abs(G.x-X)<w){G.x=X+sd*w;hit=1}// 兩個杯子都是硬的，不會穿過去
    if(cool<=0&&Math.abs(G.x-X)<w+30&&Math.abs(d)<66){
     if(low<LO&&d>3){if(!A.any()&&!B.qd)near+=dt;if(near>.10){near=0;const dl=B.bark('low',{i:low});low++;B.tst.ty=Math.min(258,B.tst.y+(d+24)/R);B.tst.back=.45;cool=Math.max(.55,dl+.1);A.sfx('nose',{v:.5});B.sq=.3}}
     else if(hit||Math.abs(G.x-X)<w+2){if(d<-3){hi++;cool=1.1;B.tst.back=1;B.bark('high');A.sfx('bad');B.say('杯口要比他低',200,L.PY+10,{z:28,c:'#ff9d7a',L:1.1});if(hi>1)ph=9}else{ph=2;t=0;A.sfx('cheers');B.stop=.09;B.sh=5;B.flash=.18;G.vs+=5;for(let i=0;i<14;i++)drop((G.x+X)/2,Math.min(hr,mr)-4,rnd(-190,190),rnd(-300,-60));B.part({k:'burst',x:(G.x+X)/2,y:(hr+mr)/2,r:46,l:.18,c:CREAM,n:11})}}}else near=0;
    if(B.tst.ty!=null)B.tst.y+=(B.tst.ty-B.tst.y)*(1-Math.exp(-dt*9));B.tst.back=Math.max(0,(B.tst.back||0)-dt);const bx=-40-(B.tst.back>0?52:0);B.tst.x+=(bx-B.tst.x)*(1-Math.exp(-dt*12));if(t>o.wait||t>11/B.spd)ph=8}
   if(ph===3){ck=Math.max(0,ck-dt);phT=ck>0?-1.35:B.ptr.dn&&act.sy!=null?mix(-1.4,.55,cl((act.sy-B.ptr.y)/(L.H*.30))):-1.4;phi+=(phT-phi)*(1-Math.exp(-dt*(ck>0?14:9)));const C=cone(phi),h=level3(C,V),over=h-MY;fl=V>.004?cl(over/.07):0;if(phi>.12&&V<.05)fl=Math.max(fl,.4);V=Math.max(0,V-fl*dt*.56);th=Math.max(0,th+(fl*1.75-1)*dt);if(fl>.05){gp-=dt;if(gp<0){gp=.40;A.sfx('gulp',{r:rnd(.9,1.08)});B.sh=Math.max(B.sh,1.6)}}
    if(th>.62&&!ck){ck=1.15;th=0;chN++;V=Math.max(0,V-.04);A.say('me.toast.2',{who:'me',text:'咳！咳咳！'});B.sh=9;for(let i=0;i<16;i++)drop(200+rnd(-60,60),H-90,rnd(-170,170),rnd(-420,-160),1.6);B.meHit=.7;if(!said){said=1;B.bark('choke',{quiet:1})}}
    if(!B.ptr.dn&&V<V0-.05)rel+=dt;else rel=0;if(V<.012||rel>1.5&&V<.4||t>10){V=V<.012?0:V;ph=4;t=0;dur=T-k0}}
   if(ph===5){G.r+=(flip*PI*dr-G.r)*(1-Math.exp(-dt*13));G.vs-=dr*dt*2;const m=holds(G.r);if(G.lv>m+.002){const q=G.lv-m;G.lv=m;for(let i=0;i<Math.min(9,2+q*30);i++)drop(G.x+Math.sin(G.r)*HH*G.s+rnd(-16,16),G.y-Math.cos(G.r)*HH*G.s,rnd(-26,26),rnd(10,90),1.2);got+=q}if(t>4.2&&flip<.2){flip=1;dr=1}if(Math.abs(G.r)>2.55&&!done){done=1;t=0}}
   for(let i=drops.length;i--;){const q=drops[i];q.t+=dt;q.vy+=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t>1.1||q.y>L.H+20)drops.splice(i,1)}},
  down(x,y){if(ph===0&&T>.5&&Math.hypot(x-G.x,y-G.y)<78){if(G.lv<.3){B.say(G.lv<.05?'還沒倒':'才一點點',G.x,G.y-86,{z:24,L:.7,c:CREAM});if(!warn&&G.lv>.05){warn=.5;B.bark('miss')}return 1}take(x,y);return 1}if(ph===1){G.off=[G.x-x,G.y-y];G.on=1}if(ph===3)act.sy=y;if(ph===5)act.s5=[x,y];return 1},
  move(x,y){if(ph===1&&G.on){G.tx=cl(x+G.off[0],30,370);G.ty=cl(y+G.off[1],L.TY-70,H-40)}if(ph===5&&act.s5){const d=x-act.s5[0],e=y-act.s5[1],q=Math.hypot(d,e);flip=Math.max(flip,cl(q/120));if(q>12&&!dr)dr=d<0?-1:1}return 1},
  up(){act.s5=null;act.sy=null;if(ph===5&&flip>.35)flip=1;return 1},
  draw(){const g=D.g;
   if(ph===0){// 杯子在桌上，酒從瓶口下來
    blob(G.x+10,G.y+G.s*HH+3,34*G.s*.8,9*G.s*.8,'rgba(16,2,8,.6)');const M=B.tst.M;if(B.tst.k>.86&&M&&!late&&T>1){const top=G.y+HH*G.s-7*G.s-G.lv*(39*G.s),x0=M[0],y0=M[1],P=[[x0,y0],[mix(x0,G.x,.6),y0+6],[G.x+rnd(-.6,.6),mix(y0,top,.5)],[G.x+rnd(-1,1),top]];glass2(G.x,G.y,G.s,0,G.lv,G.sl);cut(P,8.4,WIN2,.5,.7);cut(P,5.2,'#fff0b0',.5,.7);for(let i=0;i<3;i++)dot(G.x+rnd(-9,9),top+rnd(-3,5),rnd(1.4,3),rnd(1.2,2.4),'#fff6d0')}else glass2(G.x,G.y,G.s,0,G.lv,G.sl);
    if(G.lv>.3&&T>1){const q=(B.rt*1.3)%1;alpha(1-q,()=>{g.lineWidth=4;g.strokeStyle='#ffe14a';g.beginPath();g.arc(G.x,G.y,46+q*30,0,TAU);g.stroke()})}
    B.cue_(late?'端起來，敬他':G.lv<.3?'等他倒酒……':'倒到滿再端走，才有誠意',T>.8?1:0)}
   else if(ph===1||ph===2||ph===9){palm(G.x,G.y,G.s,0);glass2(G.x,G.y,G.s,-.05,G.lv,G.sl);grip(G.x,G.y,G.s,0);const[X,Y]=his(),hr=Y-46*R;if(ph===1){// 他的杯口在哪，畫一條線給你比
     alpha(.55+.3*Math.sin(B.rt*7),()=>{g.setLineDash([9,8]);g.lineWidth=3.4;g.strokeStyle=G.y-HH*G.s>hr+3?'#9ff0b0':'#ff8a6a';g.beginPath();g.moveTo(X-60,hr);g.lineTo(X+150,hr);g.stroke();g.setLineDash([])});const far=t>2.6&&G.y-HH*G.s-hr>=66&&Math.abs(G.x-X)<17*G.s+17*R*1.15+34;B.cue_(far?'太低了，往上碰他的杯子':hi?'再來一次，從下面靠過去':low?'他又放低了，你要比他更低':'拿過去碰杯，杯口要比他的低',1)}}
   else if(ph===3){const k=sm(t/.3),y0=mix(H+80,H-168-62*sm(cl((phi+.7)/1.1)),k);B.cueY=L.PY-62;alpha(.42*k,()=>{g.fillStyle='#1a0508';const q=g.createLinearGradient(0,L.PY-40,0,L.H);q.addColorStop(0,'rgba(20,4,8,0)');q.addColorStop(1,'rgba(20,4,8,1)');g.fillStyle=q;g.fillRect(0,L.PY-60,400,L.H)});
    fpArm(450,L.H+110,170,356,y0+104,92);at(356,y0+104,-1.0+phi*.12,1,()=>hand('open',SK,3.5,{dk:DK}));fpArm(-50,L.H+110,170,44,y0+116,92);at(44,y0+116,1.0-phi*.12,1,()=>hand('open',SK,3.5,{dk:DK,m:1}));glass3(phi,V,200,y0,1.02);// 大拇指扣在杯子外面
    for(const s of[-1,1]){const x=200+s*148,y=y0+66;g.lineCap=g.lineJoin='round';for(const[c,w,o]of[[INK,38,0],[DK,31,1],[SK,25,-1.6],['#fbe0bd',11,-5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+s*24+o,y+74+o);g.quadraticCurveTo(x+s*20+o,y+22+o,x-s*15+o,y-5+o);g.stroke()}shp(elp(x-s*17,y-8,7,9,-s*.7,8),'#fbe3c8',1.8)}
    if(ck>0)tx('嗆到了！',200,L.PY+30,34,{c:'#ff9d7a',s:INK,sw:8});else B.cue_(act.sy==null?'按住往上推，把杯子抬起來喝':th>.38?'太急了，慢一點':fl>.05?'咕嚕咕嚕……':'再抬高一點',1)}
   else if(ph>=4&&ph<8){const k=ph===4?sm(t/.3):1;G.x=200;G.y=mix(H-60,L.PY+34,k)+(ph===6?ei(t/.34)*420:0);G.s=2.5;if(ph>4)G.y+=done?Math.sin(B.rt*9)*2:0;palm(G.x,G.y+20,G.s,G.r+.001*0+(ph>4&&flip>.05?1:0));glass2(G.x,G.y,G.s,G.r,G.lv,G.sl);grip(G.x,G.y,G.s,G.r);if(ph===5&&!done){B.cueY=null;if(flip<.1){const q=(B.rt*.9)%1,a=-PI/2+q*PI*.9;cut([0,.33,.66,1].map(u=>[G.x+Math.cos(-PI/2+u*q*PI*.9)*86,G.y+Math.sin(-PI/2+u*q*PI*.9)*86]),7,'#ffe14a',.1,.9);shp(elp(G.x+Math.cos(a)*86,G.y+Math.sin(a)*86,9,9),'#ffe14a',3)}B.cue_('把杯子倒過來，亮杯底給他看',1)}}
   for(const q of drops)alpha(cl((1.1-q.t)*4),()=>shp([[q.x,q.y-8*q.z],[q.x+4*q.z,q.y+1],[q.x,q.y+5*q.z],[q.x-4*q.z,q.y+1]],WINE,1.8,{v:0}))}};
 const take=(x,y)=>{ph=1;t=0;V0=G.lv;G.tx=G.x;G.ty=G.y-10;G.off=[G.x-x,G.y-y];G.on=1;B.tst.p='up';B.set('cup');A.sfx('pick');const go=()=>{const d=A.say('me.toast.0',{who:'me',text:'大伯，我敬您。'});B.talk('大伯，我敬您。','me',d)};if(A.talking('bo'))B.run((function*(){yield()=>!A.talking('bo');if(B.act===act&&ph===1)go()})());else go()};
 const end=()=>{B.act=null;B.cueY=null;B.noMe=0;B.noStick=0;B.noGrip=0;B.tst=null};
 if(o.mine){T=9;G.x=214;G.y=L.TY+100;G.s=1.8;B.set('cup');B.tst.p='up';take(G.x,G.y);G.on=0}
 else{B.set('cup');B.tst.p='up';const d=B.bark('cup');A.sfx('slide');act.off=1;yield*B.hear(.8);if(B.stuffed){end();yield()=>!B.stuffed;return}T=.5;B.set('pour');B.tst.p='pour';B.bark('pour')}
 yield()=>ph>=2;
 if(ph>=8){B.noGrip=0;if(ph===9){B.act=null;B.set('scold');B.bark('rude',{now:1});if(!o.mine)B.hurt(1);yield*B.hear(1)}else{B.act=null;B.set('laugh');B.bark('miss');if(!o.mine)B.hurt(1);yield*B.hear(1)}end();B.set('idle');yield .2;return 0}
 const full=V0>.8;{const d=B.bark('cheers');B.say(low?'乾！有禮貌':'乾！',200,L.PY-10,{z:46});yield*B.hear(.5)}
 A.say('me.toast.1',{who:'me',text:'我乾杯，您隨意。'});ph=3;t=0;k0=T;V=G.lv;B.noMe=1;gp=.1;B.tst.p='gulp';B.set('gulp');B.ptr.dn=0;yield()=>ph>=4;
 B.cueY=null;B.noMe=0;G.lv=V;G.r=0;G.sl=0;yield .32;ph=5;t=0;flip=0;dr=0;B.tst.p='show';B.set('bottom');B.bark(dur<3.4?'ahh':'bottom');yield()=>done&&!A.talking('bo');
 // 看你有沒有喝乾
 if(got>.035||V>.12){B.bark('left');A.sfx('bad');B.say(got>.12?'剩這麼多！':'還有剩喔',112,H-118,{z:36,c:'#ff9d7a'});if(got>.12)B.hurt(1);yield*B.hear(1.2)}
 else{const d=B.bark('empty');B.say('一滴都沒有！',200,H-118,{z:40});A.sfx('god',{v:.7});B.drunk=Math.min(1,B.drunk+.18);if(o.mine)yield*B.hear(1);else{const p=8+low*3+(full?4:0)+(dur<3.6?3:0)-chN*3;yield .5;B.set('laugh');B.hit(Math.max(4,p));yield*B.hear(.8)}}
 ph=6;t=0;yield .34;end();B.set('idle');yield .2;return 1}
