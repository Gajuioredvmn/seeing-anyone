// 演技：每個人每種狀態怎麼演。身體用真人動作（mo.js），手碰到的東西是真的在桌上
import {D,INK,CREAM,RED,GOLD,PI,cl,mix,sm,eo,ei,back,shp,cut,at,elp,dot,box,alpha,curl,mc,tx,FK as FK_} from './ink.js';
import {headPt} from './face.js';
import {HS} from './fig.js';
import {raw,rig,clip,reach,key,pul,len,has} from './mo.js';
import {IT,bite,sticks} from './feast.js';
import {phone,cup,mega,seedp} from './prop.js';
import {frame1} from './temper.js';
const sn=Math.sin,HZ={duo:1.42},hz=id=>HZ[id]||1.72;
const SW={gu:128,bo:134,shen:104,duo:84,po:100,san:132,ma:108,me:112,ba:130,jie:104};
// 嘴巴現在在哪（身體座標）
export const mouthAt=(id,e,lean=0,dy=0)=>{const h=HS(id),p=headPt({ya:e.ya||0,pi:e.pi||0},0,54+dy,4),c=Math.cos(e.ti||0),s=sn(e.ti||0);return[lean*36+(p[0]*c-p[1]*s)*h,(p[0]*s+p[1]*c)*h]};
// 手要讓「手上那一點」剛好落在 (px,py)：回推手腕
const G={grip:[0,-26],pinch:[-10,-41],point:[-9,-52],mouth:[26,-22],relax:[2,-40],rest:[0,-40],fist:[2,-26],flat:[8,-40],spread:[0,-34],open:[0,-34],thumb:[0,-26]};
function hold(id,a,i,px,py,k,o={}){const s=i?1:-1,S=SW[id]||112,z=hz(id)*(o.z||1),[gx,gy]=o.g||G[o.pose||'grip'],on=o.on,ex=o.ex??(s*(S+(py>230?28:44))),ey=o.ey??(py>230?224:cl(py+118,196,256));let x=px,y=py,d=0;for(let n=0;n<4;n++){const f=Math.atan2(y-ey,x-ex)+PI/2;d=f+cl(Math.atan2(sn((o.dir??f)-f),Math.cos((o.dir??f)-f)),-.7,.7);const lx=gx*(i?-1:1)*z,ly=gy*z;x=px-(lx*Math.cos(d)-ly*sn(d));y=py-(lx*sn(d)+ly*Math.cos(d))}
 return reach(a,i,x,y,k,{ex,ey,S,dir:d,pose:o.pose||'grip',z:o.z,under:o.under,over:o.over,g:o.at})}
// 手裡的東西保持直立（不跟手腕轉）
const up=(f,g=G.grip,tilt=0)=>(hs,ha)=>at(g[0]*hs,g[1]*hs,-ha+tilt,1,f);
const rest=(id,t,o={})=>{const S=SW[id],b=sn(t*1.7)*2,q=o.x??Math.min(96,S*.76);return[{x:-q+sn(t*.5)*5,y:300+b*.3,ex:-(S+30),ey:220,pose:'rest'},{x:q+sn(t*.43+1)*5,y:300-b*.3,ex:S+30,ey:220,pose:'rest'}]};
// 手勢高低決定手型
const POSE={gu:['spread','open','rest'],bo:['point','fist','rest'],shen:['relax','open','rest'],duo:['spread','fist','fist'],po:['open','relax','rest'],san:['spread','thumb','rest']};
const shape=(id,a,t)=>{const P=POSE[id]||POSE.gu;a.forEach((h,i)=>{if(h.pose)return;const u=h.y<120?0:h.y<230?1:2;h.pose=P[u];if(id==='bo'&&u===0&&(t*.3+i)%2>1)h.pose='spread';if(id==='san'&&u===1&&(t*.4+i*.5)%2>1)h.pose='open';if(id==='gu'&&u<2&&(t*.23+i*.6)%2<.5)h.pose='point'});return a};
// 手揮到臉附近就往外讓，不擋住表情
const clear=(id,a,hx=0)=>{const w=id==='duo'?124:112;a.forEach((h,i)=>{const s=i?1:-1;let u=(h.x-hx)*s;if(u<-14)u=-14-(1-Math.exp((u+14)/46))*30;const f=sm(cl(((id==='duo'?146:122)-h.y)/54))*cl((h.y+190)/50);if(f>0&&u<w){u=mix(u,w,f);h.dir=s*.12*f+(h.dir||0)*(1-f);h.ex=s*Math.max(s*h.ex,mix(0,150,f))}h.x=hx+s*u});return a};
// 一段接一段地播真人動作，換段時接起來
const A_=new Float32Array(26),B_=new Float32Array(26);
function flow(id,list,t,o={}){const T=o.T||5.2,sp=o.sp||1,i=Math.floor(t/T),u=t-i*T,n=list[((i%list.length)+list.length)%list.length],p=list[(((i-1)%list.length)+list.length)%list.length];raw(n,(u+i*1.3)*sp,A_);if(u<.45){raw(p,(u+T+(i-1)*1.3)*sp,B_);const k=sm(u/.45);for(let j=0;j<26;j++)A_[j]=mix(B_[j],A_[j],k)}const r=rig(A_,{S:SW[id],amp:o.amp,rest:72,pitch:o.pitch});if(o.shape!==0)shape(id,r.a,t);clear(id,r.a,r.lean*36);return r}
// 每個人的底子
const TR={
 gu:{talk:['talkA','talkC','talkB'],sp:1.12,amp:.95,lau:'lauC',ls:1.05},
 bo:{talk:['angE','talkC','angG'],sp:.78,amp:.85,lau:'lauF',ls:.95},
 shen:{talk:['talkD','angF','talkA'],sp:.72,amp:.78,lau:'lauG',ls:1},
 duo:{talk:['talkB','talkA','wave'],sp:1.32,amp:1,lau:'lauE',ls:1.35},
 po:{talk:['talkA','angG','talkD'],sp:.66,amp:.8,lau:'lauD',ls:.8},
 san:{talk:['talkC','talkB','angC'],sp:.95,amp:1,lau:'lauA',ls:1},
};
// 說話時的臉：一段一段換心情
const MOOD={
 gu:[{el:1.15,er:.72,br:.5,ba:.25,mc:.6,sk:.6,lx:.2},{el:1.25,er:1.25,br:.9,ba:-.2,mc:.4},{el:.62,er:.62,ba:.35,mc:.85,lw:.5,sk:-.5},{el:.95,er:1.2,br:.6,ba:.5,mc:.2,nw:.4}],
 bo:[{el:.8,er:.8,ba:.7,br:.15,mc:-.35},{el:.35,er:.35,ba:.35,br:.6,mc:-.2,pi:-.1},{el:1.1,er:.95,ba:.9,br:.1,mc:-.5,nw:.4},{el:.7,er:.7,ba:-.25,br:.4,mc:-.55}],
 shen:[{el:.42,er:.42,br:.55,mc:.9,ly:.3},{hp:1,mc:1,br:.4},{el:.6,er:.95,br:.7,mc:.55,sk:.8,lx:-.4},{el:.36,er:.36,br:.8,mc:.35,pi:-.12}],
 duo:[{el:1.25,er:1.25,br:.7,mc:.7},{el:1.1,er:1.3,br:.9,mc:.3,mw:1.15},{hp:1,mc:1,br:.5},{el:1.3,er:1.3,br:.8,st:.9,mc:.8}],
 po:[{el:.8,er:.8,br:.5,mc:.55},{hp:1,mc:.8,br:.5},{el:1.05,er:.55,br:.7,mc:.6,sk:.5},{el:.9,er:.9,ba:.3,br:.4,mc:.2}],
 san:[{el:.85,er:.85,br:.5,mc:.9,mw:1.12},{hp:1,mc:1,mw:1.1},{el:1.15,er:.8,br:.6,mc:.6,sk:.7},{el:.7,er:.7,ba:.4,br:.3,mc:.5,sk:-.6}],
};
const mood=(id,t,T=2.3)=>{const L=MOOD[id],i=Math.floor(t/T),u=(t-i*T)/.28,a=L[((i%L.length)+L.length)%L.length],b=L[(((i-1)%L.length)+L.length)%L.length],o={};for(const q in{...a,...b})o[q]=mix(b[q]??(q==='el'||q==='er'||q==='mw'?1:0),a[q]??(q==='el'||q==='er'||q==='mw'?1:0),sm(cl(u)));return o};
const pack=(r,e,o={})=>({e:{...e,ya:(e.ya||0)+r.hy,pi:(e.pi||0)+r.hp,ti:(e.ti||0)+r.hr},a:r.a,lean:r.lean+(o.lean||0),sh:r.sh,tw:r.tw,...o,lean:r.lean+(o.lean||0)});
// ===== 平常：每個人都在做自己的事 =====
const IDLE={
 // 二姑：抓瓜子→嗑→吐殼，殼越堆越高
 gu(t,B){const T=3.9,u=t%T,n=Math.floor(t/T),pile=B?Math.min(16,3+(n%14)):6,dish=[84,304],bitek=pul(u,1.2,1.62,.1),chew=pul(u,1.7,3.1,.15),look=pul(u,2.2,3.7,.25)*(n%2?1:-1);
  const e={el:mix(.62,.9,look*look),er:mix(.62,1.1,Math.abs(look)),br:.25+.35*Math.abs(look),ba:.12,mc:.55,sk:look*.5,ly:u<1?.7:0,lx:u<1.1?.55*sm(cl(u*4)):look*.7,ya:u<1.1?.14:look*.34,ti:-.05*look+bitek*.06,pi:u<1?.16:bitek*.1,mo:u>1.05&&u<1.28?.32:chew*(.1+.12*Math.abs(sn(t*15)))+pul(u,3.1,3.26,.05)*.2,te:bitek,pk:pul(u,3.0,3.3,.08)*.9,lw:.35*Math.abs(look),hb:bitek*sn(t*40)*.4},lean=look*.06+(u<1?.05:0);
  const a=rest('gu',t),m=mouthAt('gu',e,lean),g=u<.42?sm(u/.42):u<.62?1:u<1.12?1-sm((u-.62)/.5):0,px=mix(m[0]+4,dish[0],g),py=mix(m[1]-2,dish[1]-8,g)-sn(cl((u-.62)/.5)*PI)*8,back_=u>1.7?sm(cl((u-1.7)/.45)):0,has_=u>.5&&u<1.5;
  hold('gu',a,1,mix(px,104,back_),mix(py,292,back_),1,{pose:back_>.7?'rest':'pinch',over:has_?(hs)=>seedp(-10*hs,-43*hs,1.35,.4):0});
  return{e,a,lean,sh:[0,g*4-back_*0],seat:[['seeds',dish[0],dish[1]+4,1],['shells',-14,306,1,pile]],fx:u>3.12&&u<3.2?{k:'shell',x:m[0],y:m[1]}:0}},
 // 大伯：端起來、仰頭乾掉、放下去咚一聲、再倒一杯
 bo(t,B){const T=8.4,u=t%T,e0={el:.5,er:.5,ly:.4,ba:.45,mc:-.4,pi:.1,red:.1+(B?(B.drunk||0)*.25:0)},r=has('sip')?clip('sip',cl(u-.6,0,2.6)*1.25,{S:134}):{hp:0,a:rest('bo',t),hy:0,hr:0,lean:0,sh:[0,0]};
  const lift=u<.7?0:u<1.35?sm((u-.7)/.65):u<2.25?1:u<2.85?1-sm((u-2.25)/.6):0,gulp=pul(u,1.4,2.2,.16),ah=pul(u,2.95,3.9,.2),pour=u>4.3&&u<7.2?key(u,[[4.3,{k:0,h:0,t:0}],[4.9,{k:1,h:0,t:0}],[5.4,{k:1,h:1,t:.4}],[5.7,{k:1,h:1,t:1}],[6.3,{k:1,h:1,t:1}],[6.6,{k:1,h:.5,t:0}],[7,{k:1,h:0,t:0}],[7.2,{k:0,h:0,t:0}]]):{k:0,h:0,t:0};
  const lv=u<1.45?1:u<2.1?1-sm((u-1.45)/.65):u<5.7?0:cl((u-5.7)/.6),e={...e0,pi:mix(.1,-.42,gulp)+ah*.12+pour.k*.14,el:mix(.5,.06,Math.max(gulp,ah*.7)),er:mix(.5,.06,Math.max(gulp,ah*.7)),mo:gulp*.14+ah*(.5+.06*sn(t*20)),mc:mix(-.4,.35,ah),br:ah*.7,ly:pour.k*.6+.3,lx:pour.k*-.35,ya:pour.k*-.12+(u>7.3?.3*sn((u-7.3)*3):0),red:e0.red+ah*.18,nw:ah*.7,sw:0},lean=-gulp*.1+ah*.06;
  const a=rest('bo',t),m=mouthAt('bo',e,lean),gx=-92,gy=286,G0=(l,tl)=>up(()=>IT.glass(l),G.grip,tl);
  hold('bo',a,0,mix(gx,m[0]-10,lift),mix(gy,m[1]-6,lift)-sn(lift*PI)*10,1,{pose:'grip',ex:-mix(162,176,lift),under:G0(lv,gulp*1.15)});
  const bx=104,by=278,X=mix(bx,-34,pour.h),Y=mix(by,196,pour.h),tl=-1.55*pour.t;if(pour.k>0)hold('bo',a,1,X,Y,sm(cl(pour.k*1.2)),{pose:'grip',under:up(()=>at(0,34,0,.86,IT.bottle),G.grip,tl),ex:mix(172,168,pour.h),ey:mix(232,250,pour.h)});
  const stream=pour.t>.8&&lv<1;return{e,a,lean,seat:pour.k>.5?[]:[['bottle',bx+26,288,.86]],top:stream?()=>{cut([[X-88,Y-62],[gx-6,Y-20],[gx-2,gy-22]],6,'#c9b46a',.2,.6);cut([[X-88,Y-62],[gx-6,Y-20],[gx-2,gy-22]],3.4,'#fbf0b0',.2,.6)}:0,slam:u>2.83&&u<2.88?.45:0}},
 // 嬸嬸：滑手機看兒子、忍不住給你看、再喝口茶
 shen(t){const T=8.6,u=t%T,show=pul(u,2.6,5.0,.35),tea=pul(u,5.9,8.0,.5),sip=pul(u,6.6,7.3,.15),gig=pul(u,1.2,2.4,.2);
  const e={el:mix(.42,.5,show),er:mix(.42,.5,show),hp:show>.7&&u<4.4||gig>.8?1:0,ly:show>.4||tea>.4?.1:.8,lx:show>.4?0:.45,br:.45+show*.4,mc:.75+.25*show,mo:gig*.18*Math.abs(sn(t*16))+show*.12*Math.abs(sn(t*9)),ya:mix(.22,0,show)-tea*.1,pi:mix(.17,-.06,show)-sip*.1,ti:show*.1+gig*sn(t*12)*.04,pk:sip*.8,sk:.3},lean=show*.08;
  const a=rest('shen',t),m=mouthAt('shen',e,lean);hold('shen',a,1,mix(96,66,show),mix(218,150,show),1,{pose:'grip',ex:154,ey:244,over:0,under:up(()=>at(0,-20,0,1.5,()=>phone(0,0,1,0,show>.5?null:()=>{D.g.fillStyle='#6a4a6e';D.g.fillRect(-15,-29,30,56);shp(box(-14,-28,14,18),'#2a2a35',2,{pol:1});dot(-10,-23,2.8,2.8,'#8fb0c8');dot(-4,-16,2.8,2.8,'#8fb0c8')})),G.grip,mix(.12,-.1,show))});
  const tk=tea;hold('shen',a,0,mix(-88,m[0]-14,tk),mix(288,m[1]+4,tk),1,{pose:tk>.05||1?'grip':'rest',under:up(()=>IT.tea(1),G.grip,sip*.5),ex:-150});
  return{e,a,lean,sh:[0,show*-6],seat:[]}},
 // 多多：啃雞腿，啃到臉頰鼓起來，腳在晃
 duo(t){const T=6.2,u=t%T,n=u<1.3?0:u<2.9?1:u<4.4?2:3,bt=[1.15,2.75,4.25].reduce((s,q)=>s+pul(u,q-.16,q+.16,.12),0),ch=(u>1.4&&u<2.4||u>3&&u<4||u>4.5&&u<5.8)?1:0,sw=sn(t*2.6);
  const e={el:ch?.7:1.15,er:ch?.7:1.15,hp:ch&&u>4.6?1:0,br:.5,mc:.9,mo:bt*.75+(ch?.05:.12),pu:ch*.55,ya:sw*.16*(1-bt),ti:sw*.09,pi:bt*.12,ly:bt?.5:-.1,lx:sn(t*.9)*.4,bl:1},lean=sw*.1,m=mouthAt('duo',e,lean),hx=mix(m[0]+18+sw*8,m[0]+4,bt),hy=mix(176,m[1]+42,bt);
  const a=[{x:-98,y:296,ex:-114,ey:236,pose:'fist'},{x:98,y:296,ex:114,ey:236,pose:'fist'}],lg=up(()=>at(0,-52,-.35+sw*.06,1,()=>IT.leg(n)),G.grip,0);
  hold('duo',a,1,hx+22,hy+34,1,{pose:'grip',ex:126,ey:230,under:lg});hold('duo',a,0,hx-26,hy+44,1,{pose:'fist',ex:-126,ey:230});if(u>5.2){const k=pul(u,5.25,6.1,.2);hold('duo',a,0,m[0]-26,m[1]+2,k,{pose:'fist',ex:-126,ey:214})}
  return{e,a,lean,sh:[sw*4,-sw*4],bob:Math.abs(sn(t*5.2))*3}},
 // 姑婆：剝橘子，一瓣一瓣用牙齦抿
 po(t){const T=7.4,u=t%T,peel=u<2.8,eat=pul(u,3.4,4.2,.3),gum=pul(u,4.1,6.9,.3),e={el:.6,er:.6,ly:peel?.9:.3,br:.35,mc:.5,pi:peel?.2:.05-eat*.05,mo:eat*.3+gum*(.03+.05*Math.abs(sn(t*5))),sy:1-gum*(.03+.03*sn(t*5)),ya:gum*sn(t*.9)*.24,ti:gum*.05*sn(t*1.4),sk:gum*.7*sn(t*5),lx:gum*sn(t*.9)*.6,hp:u>6.2?1:0},lean=.02,m=mouthAt('po',e,lean),a=rest('po',t),j=peel?sn(t*6):0;
  hold('po',a,0,-24+j*2,232+j*2,1,{pose:'grip',ex:-140,ey:246,under:up(()=>at(0,-24,0,1.12,()=>IT.tan(peel?0:1)),G.grip,j*.2)});const k=eat;hold('po',a,1,mix(peel?14+j*13:30,m[0]+6,k),mix(peel?212+j*8:236,m[1]+4,k),1,{pose:'pinch',ex:142,ey:246,over:k>.02&&u<3.95?(hs)=>shp([[-10*hs-9,-41*hs+4],[-10*hs,-41*hs-9],[-10*hs+9,-41*hs+4],[-10*hs,-41*hs+8]],'#f3a04a',2.4):peel&&j>.2?(hs)=>shp([[-10*hs-10,-40*hs],[-10*hs,-40*hs-7],[-10*hs+12,-40*hs+2],[-10*hs,-40*hs+6]],'#ee8f2a',2.4):0});
  return{e,a,lean,seat:[['peel',78,302,1]],wrap:1}},
 // 三叔：揮手、吸大杯可樂、湊近看鏡頭
 san(t){const T=8,u=t%T,wv=pul(u,.1,1.9,.25),dk=pul(u,2.7,4.7,.35),cm=pul(u,5.6,7.3,.35),e={hp:wv>.5?1:0,el:mix(.9,1.3,cm),er:mix(.9,.75,cm),br:.4+cm*.4,mc:.85-dk*.5-cm*.4,mo:wv*(.25+.12*sn(t*9)),pk:dk*.85,mw:1.1,ya:sn(t*.8)*.12,pi:-.04+dk*.12,ti:wv*sn(t*6)*.05-cm*.1,lx:0,ly:dk*.5,ck:dk},lean=cm*.1,m=mouthAt('san',e,lean),a=rest('san',t);
  if(has('wave')&&wv>0){const r=clip('wave',.45+((t*1)%.9),{S:132,xm:196});const h=r.a[0];a[0]={...a[0],x:mix(a[0].x,h.x,wv),y:mix(a[0].y,h.y,wv),ex:mix(a[0].ex,h.ex,wv),ey:mix(a[0].ey,h.ey,wv),pose:wv>.5?'spread':'rest',dir:null}}
  hold('san',a,1,mix(110,m[0]+16,dk),mix(262,m[1]+122,dk),1,{pose:'grip',under:up(()=>at(0,-6,0,1,IT.soda),G.grip,-.12*dk),ex:174,ey:248});if(cm>0)hold('san',a,0,mix(-112,-26,cm),mix(290,120,cm),cm,{pose:'point',ex:-176,ey:214});
  return{e,a,lean,big:1+cm*.16,seat:[]}},
};
// ===== 等你回話：每個人等的樣子不一樣 =====
const WAIT={
 gu(t){const a=rest('gu',t),e={el:.85,er:1.3,br:.75,ba:.3,mc:.75,sk:.8,lx:-.1,ly:.35,pi:.08,ti:-.12,ya:.16,lw:.3,mo:.05},m=mouthAt('gu',e,.14);hold('gu',a,1,96,18,1,{pose:'open',ex:168,ey:196});a[0].x+=sn(t*9)*2;a[0].y-=Math.max(0,sn(t*9))*5;return{e,a,lean:.16,sh:[0,-8]}},
 bo(t){return{e:{el:.55,er:.55,ba:.7,mc:-.5,pi:.1,br:.1+pul(t%3,1,1.6,.2)*.5,ya:sn(t*.7)*.06,ti:pul(t%3,1,1.6,.2)*.05},a:[{x:58,y:236,ex:-172,ey:246,pose:'rest',dir:1.5},{x:-52,y:214,ex:172,ey:238,pose:'relax',dir:-1.5}],lean:-.04}},
 shen(t){const a=rest('shen',t),k=sn(t*8);hold('shen',a,1,86+k*4,74+Math.abs(k)*5,1,{pose:'flat',ex:150,ey:200,dir:-.1+k*.35});return{e:{el:.5,er:.5,br:.7,mc:.8,sk:.6,lx:-.4,pi:-.1,ya:.18,ti:.07,mo:.05},a,lean:-.05}},
 duo(t){const e={el:1.3,er:1.3,br:.7,mc:.8,ti:sn(t*4)*.12,mo:.1,ly:.1,st:pul(t%4,2,3.4,.2)*.9},l=sn(t*4)*.06,m=mouthAt('duo',e,l,26);const a=rest('duo',t);hold('duo',a,0,m[0]-34,m[1]+16,1,{pose:'fist',ex:-112,ey:252});hold('duo',a,1,m[0]+34,m[1]+16,1,{pose:'fist',ex:112,ey:252});return{e,a,lean:l}},
 po(t){const a=rest('po',t);hold('po',a,1,80,2,1,{pose:'open',ex:146,ey:186});return{e:{el:1.05,er:.5,br:.6,mc:.3,mo:.14,ya:-.34,ti:.16,sk:.4},a,lean:.13,sh:[0,-10]}},
 san(t){const r=pul(t%2.6,.2,1.5,.15),a=rest('san',t);if(r>0)hold('san',a,0,-20+sn(t*16)*3,128,r,{pose:'point',ex:-174,ey:222});return{e:{el:1.2,er:1.2,br:.7,ba:-.2,mc:.3,mo:.14,ya:sn(t*2)*.12,ti:.08,pi:-.04},a,lean:.08,big:1.08}},
};
// ===== 被頂到：三種 =====
const KEYH=[
 // 嚇到：縮一下→彈開→嘴巴掉下來→手摀胸口
 (id,t)=>{const k=key(t,[[0,{x:0,o:0,c:0,sx:1.12,sy:.86}],[.07,{x:0,o:0,c:0,sx:1.12,sy:.86}],[.2,{x:1,o:1,c:0,sx:.92,sy:1.1}],[.34,{x:.9,o:1,c:0,sx:1,sy:1}],[.75,{x:.5,o:.8,c:1,sx:1,sy:1}],[1.6,{x:.3,o:.4,c:1,sx:1,sy:1}]],eo),a=rest(id,0),S=SW[id],w=sn(t*34)*3*Math.max(0,1-t);hold(id,a,0,mix(-60,-(S+66),k.x),mix(230,70,k.x)+w,1,{pose:'spread',ex:-(S+72),ey:222});if(k.c<.5)hold(id,a,1,mix(60,S+66,k.x),mix(230,60,k.x)-w,1,{pose:'spread',ex:S+72,ey:222});else hold(id,a,1,mix(S+40,6,k.c),mix(90,176,k.c),1,{pose:'flat',ex:S+50,ey:250});
  return{e:{el:1.42*k.o+.1,er:1.42*k.o+.1,ps:mix(1,.42,k.o),br:1.05*k.o,ba:-.5,mo:.5*k.o,jd:.9*k.x,mw:.82,sx:k.sx,sy:k.sy,sw:k.o,gl:pul(t,.12,.7,.1)*.5,ti:-.1*k.x,pi:-.1*k.x,ya:-.12},a,lean:-.24*k.x,sh:[-16*k.x,-16*k.x]}},
 // 推紅包那樣一直推：不是啦不是啦
 (id,t)=>{const p=sn(t*15)*Math.exp(-t*1.1),g=cl(t/.12),a=rest(id,0),S=SW[id];hold(id,a,0,-(48+p*34),150-Math.abs(p)*22,g,{pose:'spread',ex:-(S+40),ey:246,z:1.06+p*.1});hold(id,a,1,56-p*34,164-Math.abs(p)*22,g,{pose:'spread',ex:S+40,ey:246,z:1.06-p*.1});return{e:{el:.1,er:.1,br:.9,ba:-.7,mo:.34+.2*Math.abs(p),wv:t>.9?1:0,mc:-.5,sw:1,ya:p*.5,ti:-.16*g+p*.1,pi:-.12*g,red:.35},a,lean:-.3*g+p*.08,sh:[-10*g,-10*g]}},
 // 轉頭指別人：你聽聽看他講什麼
 (id,t)=>{const g=back(cl(t/.22)),a=rest(id,0),S=SW[id],j=sn(t*13)*5*Math.max(0,1.3-t);hold(id,a,1,mix(80,S+44,g),mix(240,104,g)+j,1,{pose:'point',ex:S+30,ey:226,dir:.75});hold(id,a,0,-70,262,1,{pose:'fist',ex:-(S+36),ey:244});return{e:{el:1.05,er:1.42,br:.45,ba:.6,mo:.62,mw:.86,mc:-.45,nw:.7,ya:.46*g,ti:.12*g,lx:.5,sw:.5,red:.25,sk:-.5},a,lean:.24*g,sh:[0,-8*g]}},
];
const BAN=(t,id)=>flow(id,['angA','angC','angB','angD'],t,{T:2.6,sp:1.1,amp:.9});
// 拍桌：t0 舉、t1 落；回傳這一格有沒有剛好打到
const pound=(id,a,i,t,T,o={})=>{const u=((t%T)+T)%T/T,h=u<.34?sm(u/.34):u<.46?1-ei((u-.34)/.12):0,s=i?1:-1,S=SW[id];hold(id,a,i,s*mix(74,S*.9,h),mix(292,o.h||96,h),1,{pose:o.pose||'fist',ex:s*(S+mix(28,52,h)),ey:mix(238,206,h)});return u};
const ST={
 idle:(id,t,v,B)=>IDLE[id](t,B),
 wait(id,t,v,B){const q=B&&B.stat?B.stat.q%3:0;if(!q||id==='duo'&&q===1)return WAIT[id](t,B);const a=rest(id,t),S=SW[id];
  // 托著腮看你、敲桌子等不耐煩
  if(q===1){const e={...mood(id,t,3.1),ti:.17,ya:.12+sn(t*.8)*.1,mo:0,lx:sn(t*.8)*.5},m=mouthAt(id,e,.12,34);e.el*=.85;e.er*=.95;hold(id,a,1,m[0]+30,m[1]+4,1,{pose:id==='bo'||id==='san'?'fist':'relax',ex:S*.72,ey:252});return{e,a,lean:.12,sh:[4,-10]}}
  const d=(t*7)%PI,tap=Math.max(0,sn(t*14))*7,look=pul(t%3.2,1.4,2.6,.25);a[1]={...a[1],y:a[1].y-tap*.6,dir:a[1].dir};a[0]={x:36,y:286,ex:-(S+20),ey:226,pose:'rest',dir:1.1};return{e:{...mood(id,t+5,2.7),ya:look*.42,lx:look*.8,pi:.05,ti:-.05+look*.08,mo:0,mc:.1,ba:.4,br:.2+look*.4},a,lean:-.03+look*.05,sh:[0,-tap*.4]}},
 say(id,t,v,B){const q=TR[id],r=flow(id,q.talk,t,{sp:q.sp*(1+v*.25),amp:q.amp}),e={...mood(id,t)};e.ti=(e.ti||0)+sn(t*3.7)*.04+v*.05*sn(t*1.3);e.pi=(e.pi||0)+v*.08;e.br=(e.br||0)+v*.35;e.mw=(e.mw||1)*(1+v*.08);const o=pack(r,e,{lean:.05+v*.05});
  if(id==='duo')o.bob=v*4;return o},
 hit(id,t,v,B){return KEYH[(B&&B.hv||0)%3](id,t)},
 laugh(id,t,v,B){const q=TR[id],r=clip(q.lau,t*q.ls,{S:SW[id],amp:.95,pitch:.42});shape(id,r.a,t);clear(id,r.a,r.lean*36);const p=Math.abs(sn(t*11)),slap=(t%1.6)>.95;if(slap&&id!=='shen'&&id!=='duo'){const u=pound(id,r.a,1,t,.4,{pose:'flat',h:210});if(u>.44&&u<.54)r.slam=.5}if(id==='shen'){const m=mouthAt('shen',{ya:r.hy,pi:r.hp,ti:r.hr},r.lean);hold('shen',r.a,0,m[0]-2,m[1]+4,1,{pose:'flat',ex:-150,ey:232})}
  const o=pack(r,{hp:1,mc:1,mo:id==='shen'?.3+.2*p:.55+.35*p,mw:1.15,td:cl(t-.5)*(.7+.3*p),lw:.6,red:.22,nw:.3,br:.4,hb:sn(t*22)*.6},{lean:sn(t*11)*.03});o.sh=[r.sh[0]-7*p,r.sh[1]-7*p];o.slam=r.slam;return o},
 inhale(id,t){const k=sm(cl(t/.9)),a=rest(id,0),S=SW[id],j=sn(t*40)*k*2;hold(id,a,0,mix(-90,-(S*.55),k)+j,mix(292,262,k),1,{pose:'fist',ex:-(S+mix(28,56,k)),ey:mix(240,222,k)});hold(id,a,1,mix(90,S*.55,k)-j,mix(292,262,k),1,{pose:'fist',ex:S+mix(28,56,k),ey:mix(240,222,k)});return{e:{el:mix(.6,1.35,k),er:mix(.6,1.35,k),ps:mix(1,.7,k),ba:.9*k,br:.2,mo:.18+k*.22,mw:.6,pi:-.16*k,sx:1+k*.07,sy:1+k*.05,red:.4*k,nw:.6*k,ti:j*.004},a,lean:-.1*k,sh:[-26*k,-26*k]}},
 chew(id,t){const p=sn(t*(id==='po'?5:9)),a=rest(id,t);const e={pu:id==='po'?.7:1,el:1.2,er:.55+.4*sn(t*4),br:.7,ba:-.5,ti:p*.06,sy:1+sn(t*18)*.025,sw:.6,red:.25,ya:sn(t*3)*.2},m=mouthAt(id,e,0);hold(id,a,1,m[0]+30+p*4,m[1]+26,1,{pose:'fist',ex:SW[id]+44,ey:232});hold(id,a,0,-40,196+Math.max(0,sn(t*7))*-22,1,{pose:'fist',ex:-(SW[id]+40),ey:246});return{e,a,lean:p*.05,sh:[-4,-4]}},
 spit(id,t){const u=t%.36,k=1-cl(u/.12),a=rest(id,t);hold(id,a,1,74,196,1,{pose:'pinch',ex:166,ey:240});return{e:{el:.85,er:.85,ba:.7,pk:1,mo:.08+k*.12,pi:.1+k*.12,ti:sn(t*20)*.03,nw:.4,sx:1+k*.05},a,lean:.12+k*.08,sh:[-6,-6]}},
 near(id,t){const k=sm(cl(t/.7)),s=sn(t*8.4)>0?1:-1,a=[{x:-96,y:304,ex:-(SW[id]+34),ey:232,pose:'flat'},{x:96,y:304,ex:SW[id]+34,ey:232,pose:'flat'}];return{e:{el:1.15,er:1.3,br:.7,ba:.2,mc:.75,sk:.7,ly:.2,lx:t<.75?.8*s:0,ya:t<.75?.42*s:.08*sn(t*2),pi:.1,mo:.06,lw:.4,nw:.2},a,lean:.1*k,sh:[-20*k,-20*k]}},
 // 抱頭／投降
 lose(id,t,v){const c={gu:'lauB',bo:0,shen:'cryA',duo:0,po:'lauD',san:'lauA'}[id];if(id==='bo'){const a=rest('bo',t),k=sm(cl(t/.6));hold('bo',a,0,mix(-92,-30,k),mix(286,150,k),1,{pose:'grip',under:up(()=>IT.glass(1),G.grip,0),ex:-174});hold('bo',a,1,mix(100,10,k),mix(292,182,k),1,{pose:'flat',ex:172,ey:250});return{e:{el:.3,er:.3,ba:-.6,br:.5,mc:.45,tr:.35,red:.4,pi:.2*k,ti:sn(t*1.5)*.04,wv:v<.02&&t>2?.6:0},a,lean:.04,seat:[['bottle',122,290,.86]]}}
  if(id==='duo'){const a=rest('duo',t);hold('duo',a,0,-40,238,1,{pose:'point',ex:-120,ey:246});hold('duo',a,1,34+sn(t*5)*4,238,1,{pose:'point',ex:120,ey:246});return{e:{el:.7,er:.7,ba:-.7,br:.5,pk:v>.02?0:.9,ly:.5,lx:sn(t*2)*.5,ya:sn(t*2)*.16,ti:.12,bl:1.4,pi:.14},a,lean:sn(t*2)*.06}}
  const r=clip(c,t*.95,{S:SW[id],amp:.9,pitch:.36});shape(id,r.a,t);clear(id,r.a,r.lean*36);return pack(r,id==='shen'?{el:.2,er:.2,ba:-.8,br:.6,mo:.5+.2*sn(t*9),mc:-.6,tr:.8,gl:.35,wv:0,red:.3}:{hp:1,mo:.55+.25*Math.abs(sn(t*8)),mc:1,tr:.3,red:.32,td:.8})},
 // --- 大伯 ---
 sigh(id,t){const k=key(t,[[0,{s:0,o:0}],[.5,{s:1,o:0}],[.8,{s:1,o:.5}],[1.6,{s:-.7,o:.6}],[3,{s:-1,o:.4}]]),a=rest(id,0);hold(id,a,1,mix(100,24,cl(k.s*-1)),mix(292,30,cl(-k.s*1.2)),cl(-k.s*1.5),{pose:'flat',ex:170,ey:212});return{e:{el:.08,er:.08,ba:-.45,br:.7,mc:-.7,mo:k.o,mw:.72,pi:-.16*cl(k.s)+.22*cl(-k.s),ti:.05,gl:cl(-k.s)*.35},a,lean:k.s*-.08,sh:[-24*k.s,-24*k.s]}},
 // 舉杯：另一隻手在下面托著，杯子在哪由 B.tst 決定（他會跟你比誰放得低）
 cup(id,t,v,B){const q=B&&B.tst||{x:-46,y:168,lv:1},a=rest(id,t),k=sm(cl(t/.45)),X=mix(-92,q.x,k),Y=mix(286,q.y,k)+sn(t*2.6)*1.6,lo=cl((Y-170)/90);hold(id,a,0,X,Y,1,{pose:'grip',under:up(()=>at(0,-12,0,1.15,()=>IT.glass(q.lv??1)),G.grip,sn(t*3)*.03),ex:-174,ey:mix(250,262,lo),z:1+k*.16});hold(id,a,1,mix(100,X+66,k),mix(292,Math.min(284,Y+44),k),1,{pose:'flat',ex:172,ey:254,dir:-1.25});return{e:{el:.75+lo*.3,er:.75+lo*.2,hp:t%3>2.3&&lo<.3?1:0,ba:-.1,br:.5+lo*.4,mc:.75,mo:.12+v*.5,red:.3,pi:.04+lo*.16,ly:lo*.7,ti:sn(t*2)*.05+lo*.06,sk:lo*.4},a,lean:.12*k+lo*.08,sh:[lo*10,lo*10],seat:[['bottle',138,290,.86]]}},
 // 倒酒：瓶口對準你的杯子
 pour(id,t,v,B){const q=B&&B.tst||{k:0,mx:20,my:300},k=sm(cl(q.k||0)),a=rest(id,t),bs=1,tl=mix(-.06,-1.9,sm(cl(k*1.25-.25))),ox=130*bs*sn(tl)*1,oy=-130*bs*Math.cos(tl),g=sm(cl(k*1.6)),X=mix(108,q.mx-ox,g),Y=mix(276,q.my-oy-4,g)-sn(g*PI)*26,R=B?B.R/100:1;hold(id,a,1,X,Y,1,{pose:'grip',z:1.12,under:up(()=>at(0,34,0,bs,IT.bottle),G.grip,tl),ex:mix(172,186,g),ey:mix(234,222,g)});if(B&&B.tst)B.tst.M=[B.x+(X+ox)*R,B.L.CY+(Y+oy)*R];hold(id,a,0,mix(-92,q.mx-74,g),mix(290,Math.min(q.my+34,330),g),1,{pose:'flat',ex:-172,ey:250,dir:1.1});return{e:{el:.7,er:.7,ly:.75*k+.1,lx:.1,ba:.05,br:.35,mc:.6,mo:v*.6,red:.2,pi:.18*k,ti:-.06*k,sk:.3},a,lean:.14*k,sh:[0,-8*k],seat:[['glass',-122,298,1,1]]}},
 // 他自己也乾了
 gulp(id,t,v,B){const u=t,L_=sm(cl(u/.45))*(1-sm(cl((u-3.1)/.5))),gu=pul(u,.55,2.95,.25),ah=pul(u,3.1,4.6,.2),lv=1-sm(cl((u-.6)/2.2)),b=Math.max(0,sn(u*8))*gu,e={el:mix(.7,.05,Math.max(gu,ah*.6)),er:mix(.7,.05,Math.max(gu,ah*.6)),pi:mix(.05,-.44,gu)+ah*.12,mo:gu*.12+ah*(.55+.06*sn(u*20)),mc:mix(.3,-.3,gu)+ah*.5,br:.2+ah*.6,red:.25+.25*cl(u/3),nw:ah*.6,sy:1+b*.02},lean=-gu*.1+ah*.08,a=rest(id,t),m=mouthAt(id,e,lean);if(B&&B.tst)B.tst.lv=lv;hold(id,a,0,mix(-46,m[0]-10,L_),mix(200,m[1]-6,L_),1,{pose:'grip',under:up(()=>at(0,-10,0,1.15,()=>IT.glass(lv)),G.grip,gu*1.2),ex:-176,ey:250});hold(id,a,1,mix(70,m[0]+44,L_),mix(250,m[1]+58,L_),1,{pose:'flat',ex:172,ey:250,dir:-.9});return{e,a,lean,sh:[-6*gu,-6*gu],seat:[['bottle',138,290,.86]]}},
 // 亮杯底：先亮自己的，再看你的
 bottom(id,t,v,B){const k=back(cl(t/.35)),a=rest(id,t),w=sn(t*7)*4*Math.exp(-t);hold(id,a,0,mix(-46,-66,k),mix(200,128,k)+w,1,{pose:'grip',z:1.1,under:up(()=>at(0,-12,0,1.15,()=>IT.glass(0)),G.grip,PI*cl(k)),ex:-178,ey:226});hold(id,a,1,40,218,1,{pose:'point',ex:172,ey:250,dir:-.7});return{e:{el:.9,er:1.2,br:.7,ba:.1,mc:.7,mo:.1+v*.7,sk:.5,red:.42,pi:.12,ly:.6,ti:-.08+sn(t*2)*.03},a,lean:.12,seat:[['bottle',138,290,.86]]}},
 // --- 真心話：放下平常那一套，做一件自己的事 ---
 heart(id,t,v,B){const a=rest(id,t),b=sn(t*1.2),lo={el:.52,er:.52,ba:-.5,br:.35,mc:-.12,ly:.75,pi:.17,ya:b*.03,ti:.05,mo:v*.55,bl:.5},up_=v>.02||t%6>4.6?.6:0,E={...lo,ly:mix(.75,.05,up_),pi:mix(.17,.04,up_)};
  if(id==='gu'){const w=sn(t*2)*2;hold(id,a,1,30,206+w,1,{pose:'grip',under:up(()=>at(0,-18,.04,1.45,()=>chat(['今年','有空嗎'],0)),G.grip,-.04),ex:166,ey:250});hold(id,a,0,-46,250,1,{pose:'flat',ex:-164,ey:250,dir:1});return{e:{...E,lx:.12},a,lean:.04,sh:[10,10],seat:[['seeds',118,304,1],['shells',-64,308,1,12]]}}
  if(id==='bo'){const r=sn(t*1.6)*.5;hold(id,a,0,-26,232,1,{pose:'grip',under:up(()=>at(0,-12,0,1.15,()=>IT.glass(.34)),G.grip,r*.12),ex:-172,ey:252});hold(id,a,1,30+r*5,240,1,{pose:'flat',ex:172,ey:252,dir:-1});return{e:{...E,lx:-.1,red:.25},a,lean:.06,sh:[12,12],seat:[['bottle',128,290,.86]]}}
  if(id==='shen'){const w=sn(t*1.8)*2;hold(id,a,1,40,196+w,1,{pose:'grip',under:up(()=>at(0,-20,0,1.55,()=>chat(['吃飯了嗎','要早點睡喔'],1)),G.grip,-.06),ex:152,ey:246});hold(id,a,0,-60,276,1,{pose:'rest',ex:-146,ey:246});return{e:{...E,mc:-.25},a,lean:.03,sh:[9,9]}}
  if(id==='duo'){const x=sn(t*1.5)*46;hold(id,a,0,-58,150,1,{pose:'fist',ex:-120,ey:240});hold(id,a,1,30+x,248,1,{pose:'point',ex:126,ey:226,dir:-.25});return{e:{...E,mc:-.4,lx:.2+x*.006,lb:v>.02?0:.7},a,lean:-.08,sh:[6,6],front:()=>at(8+x,262,0,1.05,()=>{shp([[-36,2],[-30,-10],[-16,-12],[-8,-24],[14,-24],[22,-11],[34,-8],[36,8],[-36,9]],'#d2301d',3.6);shp([[-5,-20],[4,-20],[4,-11],[-11,-11]],'#bfe0e8',2.2,{pol:1});for(const q of[-20,20]){shp(elp(q,10,9,9,0,10),'#2a2024',2.6);dot(q,10,3.4,3.4,'#d8c8a8')}})}}
  if(id==='po'){const k=sn(t*2.2);hold(id,a,0,-20,222,1,{pose:'relax',ex:-146,ey:250,dir:.9});hold(id,a,1,52+k*8,206+k*6,1,{pose:'pinch',ex:146,ey:250});return{e:{...E,mc:.05,ba:-.35},a,lean:.03,sh:[8,8],top:()=>{const P=[[-14,186],[4,180],[8,192],[-10,197],[6,202]];cut(P,6.4,INK,.5,.6);cut(P,3.8,'#e8321c',.5,.6);const Q=[[6,200],[26,216+k*4],[50+k*8,206+k*6]];cut(Q,6.4,INK,.6,.5);cut(Q,3.8,'#e8321c',.6,.5)}}}
  if(id==='san'){hold(id,a,0,-20,214,1,{pose:'relax',ex:-172,ey:250,dir:.9});hold(id,a,1,24,222,1,{pose:'relax',ex:172,ey:250,dir:-.9});return{e:{...E,lx:-.5,ya:-.2+b*.03,mc:-.2},a,lean:-.04,sh:[12,12],seat:[]}}
  return{e:E,a,lean:.02,sh:[8,8]}},
 // 被你頂到痛處：愣住、低頭、硬擠出一個笑
 sting(id,t,v){const k=key(t,[[0,{u:0,d:0,s:0}],[.12,{u:1,d:0,s:0}],[.8,{u:.6,d:.2,s:0}],[1.7,{u:.1,d:1,s:0}],[2.6,{u:0,d:.7,s:1}]]),a=rest(id,t);if(id==='duo')a.forEach(h=>h.pose='fist');return{e:{el:.6+.75*k.u-.1*k.d,er:.6+.75*k.u-.1*k.d,ps:mix(1,.6,k.u),br:.8*k.u+.2,ba:-.6,mc:mix(-.35,.35,k.s),mo:v*.6+.12*k.u,ly:.7*k.d,pi:.18*k.d-.06*k.u,ti:.05*k.d,gl:.22*k.d,wv:v<.02&&k.s>.3?.45:0},a,lean:-.1*k.u+.05*k.d,sh:[14*k.d-12*k.u,14*k.d-12*k.u]}},
 // 被你接住：眼睛亮起來，手放在心口
 touch(id,t,v){const k=sm(cl(t/.8)),a=rest(id,t),b=sn(t*1.6);hold(id,a,1,mix(80,14,k),mix(288,id==='duo'?214:186,k)+b*2,1,{pose:'flat',ex:SW[id]+36,ey:250,dir:-.95});return{e:{el:mix(.6,1.0,k),er:mix(.6,1.0,k),hp:t>2.2&&v<.02?1:0,ba:-.45,br:.55*k,mc:.62*k,mo:v*.6,tr:id==='duo'?0:.16*k,ly:.05,pi:-.02+b*.02,ti:.07+b*.02,red:.16,st:id==='duo'?.9*k:0},a,lean:.07*k,sh:[-4,-6*k]}},
 // 被旁邊的親戚吐槽：猛一轉頭
 aside(id,t,v,B){const s=B&&B.asd||1,k=back(cl(t/.18)),i=s>0?1:0,a=rest(id,t),j=sn(t*13)*7*Math.exp(-t*1.2);hold(id,a,i,s*(SW[id]+32),130+j,cl(k),{pose:'spread',ex:s*(SW[id]+40),ey:228,dir:s*.35});return{e:{el:1.25,er:1.25,br:.6,ba:.35,mc:-.25,mo:Math.max(.1,v*.9),ya:.46*s*k,lx:.7*s,ti:.07*s,sw:.6,red:.3,nw:.3},a,lean:.12*s*k,sh:[-8,-8]}},
 ult(id,t,v){const r=flow(id,['angB','angA','angC'],t,{T:3,sp:1.05});return pack(r,{el:.95,er:1.15,ba:.8,br:.3,mc:-.4,mo:.35+v*.6,red:.4,nw:.4},{lean:sn(t*2)*.06})},
 hush(id,t,v,B){const k=back(cl(t/.22)),a=rest(id,t),w=sn(t*4)*.12;hold(id,a,1,mix(100,150,k),mix(280,34,k),1,{pose:'point',ex:184,ey:196,dir:w,z:1.06});a[0]={x:-34,y:226,ex:-172,ey:246,pose:'flat',dir:1.2};return{e:{el:.07,er:.07,ba:.45,br:.85,mc:-.4,pi:-.2,ti:.05+w*.2,ya:-.05,mo:v*.4,nw:.2,red:B?(B.drunk||0)*.25:0},a,lean:-.08,sh:[0,-12*k]}},
 scold(id,t,v){const r=clip('pound',.4+t*1.2,{S:SW[id]}),a=r.a,u=pound(id,a,1,t+.12,.52,{pose:'flat',h:120});hold(id,a,0,-78,268,1,{pose:'fist',ex:-(SW[id]+40),ey:238});return{e:{el:1.38,er:1.3,ps:.6,ba:1,br:-.1,mo:.72,mw:1.12,mc:-.7,te:1,red:.55,nw:1,pi:.08,ti:sn(t*24)*.03*Math.max(0,1-t),sh:.3*Math.max(0,1-t*1.4)},a,lean:.12,sh:[-14,-14],slam:u>.45&&u<.52?1:0}},
 // --- 嬸嬸 ---
 photo(id,t,v){const a=rest(id,t),k=back(cl(t/.3)),w=sn(t*5)*.1;hold(id,a,1,mix(96,92,k),mix(230,96,k),1,{pose:'grip',under:up(()=>at(0,-22,0,1.75,()=>phone(0,0)),G.grip,w),ex:158,ey:236,z:1.1});{const f=t<2.2?(t*5)%1:1;hold(id,a,0,mix(-90,mix(10,40,f),k),mix(290,mix(124,176,f),k),1,{pose:'pinch',ex:-150,ey:240,dir:.5});}return{e:{hp:1,mc:1,mo:.35+.2*Math.abs(sn(t*8)),br:.5,ti:.1+w*.3,pi:-.04,ya:.12},a,lean:.12}},
 // --- 多多 ---
 shout(id,t,v){const a=rest(id,0),e={hp:1,ba:.5,mo:.95,pi:-.12,ya:.18,mw:1.12,red:.3,ti:sn(t*20)*.03},m=mouthAt(id,e,.05);hold(id,a,1,m[0]+58,m[1]+34,1,{pose:'grip',under:up(()=>mega(-26,-26,1.5,-.12),G.grip,-.1),ex:128,ey:226});hold(id,a,0,-(116+sn(t*9)*10),20+sn(t*9)*16,1,{pose:'fist',ex:-136,ey:186});return{e,a,lean:.05,bob:Math.abs(sn(t*9))*7}},
 why(id,t){const r={a:rest(id,0),hy:0,hp:0,hr:0,lean:0,sh:[-14,-14],tw:0},w=sn(t*8)*8;hold(id,r.a,0,-118,66+w,1,{pose:'spread',ex:-130,ey:206});hold(id,r.a,1,118,66-w,1,{pose:'spread',ex:130,ey:206});return pack(r,{el:1.35,er:1.35,br:.95,mo:.42+.24*sn(t*9),mc:.3,ps:1.1,ti:sn(t*5)*.14},{lean:sn(t*5)*.1,bob:Math.abs(sn(t*7))*8})},
 tired(id,t){return{e:{el:.35,er:.35,ba:-.5,br:.4,mo:.34+.06*sn(t*7),to:1,sw:1,mc:-.2,pi:.2,ti:.12,bl:1.4},a:[{x:-72,y:306,ex:-116,ey:244,pose:'rest'},{x:72,y:306,ex:116,ey:244,pose:'rest'}],lean:.14,sh:[10+sn(t*7)*4,10+sn(t*7)*4],mid:()=>tongue(0,.9,t)}},
 fart(id,t){const w=sn(t*15)*9,a=rest(id,0);hold(id,a,0,-104,-14+w,1,{pose:'spread',ex:-142,ey:170,dir:-.5+w*.03});hold(id,a,1,104,-14-w,1,{pose:'spread',ex:142,ey:170,dir:.5+w*.03});return{e:{el:.08,er:1.38,br:.8,mc:.95,mo:.42,mw:.95,ti:sn(t*9)*.15,pi:.04,nw:.6,bl:1.3},a,lean:sn(t*9)*.1,bob:Math.abs(sn(t*9))*6,mid:(e,l)=>tongue(sn(t*9)*.15,1,t,e,l)}},
 // --- 姑婆 ---
 huh(id,t){const a=rest(id,t),k=back(cl(t/.3)),j=pul(t%1.5,.1,.5,.08);hold(id,a,1,84,-2,1,{pose:'open',ex:150,ey:182,z:1.08});hold(id,a,0,-20,262,1,{pose:'flat',ex:-140,ey:244});return{e:{el:1.2,er:.4,br:.75,mo:.4+j*.2,mw:.85,ya:-.44,ti:.2*k,sk:.4,nw:.3},a,lean:.22*k+j*.05,sh:[0,-14]}},
 line(id,t){const p=sn(t*3.4),a=rest(id,0);hold(id,a,0,-(64+p*30),150-p*22,1,{pose:'pinch',ex:-150,ey:240});hold(id,a,1,64+p*30,150+p*22,1,{pose:'pinch',ex:150,ey:240});const A=[-(64+p*30),150-p*22],C=[64+p*30,150+p*22];return{e:{hp:p>.2?1:0,el:.8,er:.8,mc:1,mo:.24+.1*Math.abs(p),br:.5,ti:p*.08,ly:.5},a,lean:p*.05,top:()=>{const y=[(A[0]+C[0])/2,(A[1]+C[1])/2+34-Math.abs(p)*20];cut([A,y,C],8,INK,.9,.9);cut([A,y,C],4.6,'#e8321c',.9,.9)}}},
};
// ===== 媽媽：手一直在水槽裡洗碗。被你戳中就停下來，水也關掉 =====
const dish=(x,y,a)=>at(x,y,a,1,()=>{shp([[-52,-6],[52,-6],[40,26],[20,42],[-20,42],[-40,26]],CREAM,4,{in(){cut([[-52,8],[0,14],[52,8]],5,'#2f5fa0',.8,.8);for(let i=0;i<5;i++)curl(-32+i*16,24,6,i%2?1:-1,2.4,'#2f5fa0',PI,1.1)}});shp(elp(0,-6,52,20,0,18),mc(CREAM,'#a9c4cc',.22),3.6);shp(elp(2,-3,36,11,0,14),mc(CREAM,'#8fb4c0',.34),0)});
const SD=[[-92,326,15],[-74,340,19],[-52,334,13],[-36,346,17],[-14,339,11],[20,347,14],[44,337,17],[64,346,12],[82,332,18],[101,343,12],[70,322,9],[-60,320,8]];
const suds=t=>{SD.forEach(([x,y,r],i)=>shp(elp(x+sn(t*1.6+i*2)*3,y+sn(t*2.1+i)*2,r,r*.8,0,10),'#fbffff',2.6));SD.forEach(([x,y,r],i)=>{if(r>12)dot(x-r*.3+sn(t*1.6+i*2)*3,y-r*.25,r*.2,r*.14,'#bfe3ea')})};
const sponge=hs=>at(-2*hs,-30*hs,.1,1,()=>{shp(box(-25,-4,50,24),'#f3c04a',3.4,{pol:1});fill_(box(-25,12,50,8),'#4f9a6a')});
const fill_=(q,c)=>{const g=D.g;g.fillStyle=c;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()};
function wash(t,k,e,lean=0,o={}){const a=rest('ma',0),u=t*5.6,dx=sn(u)*17*k,dy=Math.cos(u)*7*k,tl=-.16+sn(t*1.1)*.07*k,by=o.by||292;hold('ma',a,0,-52,by+4-tl*50,1,{pose:'grip',ex:-150,ey:234});hold('ma',a,1,o.still?50:18+dx,o.still?by+2+tl*50:by-8+dy,1,{pose:o.still?'grip':'fist',ex:148+dx*.3,ey:232+dy*.5,under:o.still?0:sponge});return{e,a,lean,seat:[],sh:[0,o.still?0:-dy*.5],back:()=>dish(0,by+4,tl),front:()=>suds(t)}}
const MA={
 idle(t){const g=pul(t%6.4,3.6,5.3,.35);return wash(t,1-g*.6,{el:mix(.56,.82,g),er:mix(.56,.82,g),ly:mix(.85,.1,g),mc:.22,ba:-.25,br:.2*g,pi:mix(.2,.03,g),ya:mix(-.1,.02,g)+sn(t*.7)*.04,ti:sn(t*.9)*.03},.03)},
 say(t,v){const g=cl(v*3+pul(t%3.4,1.2,2.7,.3)*.7);return wash(t,mix(1,.35,g),{el:mix(.6,.8,g),er:mix(.6,.8,g),ly:mix(.8,.05,g),lx:mix(0,-.12,g),mc:.18,ba:-.38,br:.15+.3*v,pi:mix(.2,.02,g)+v*.05,ya:mix(-.12,.04,g),ti:.03+sn(t*2.3)*.03},.03)},
 wait(t){return wash(t,.8,{el:.5,er:.5,ly:.9,mc:.02,ba:-.42,br:.12,pi:.22,ya:-.1+sn(t*.8)*.05,ti:-.03},.05)},
 // 停住：手不動、肩膀提起來、慢慢看向你，又低下去
 hit(t){const k=key(t,[[0,{u:0,d:0}],[.18,{u:1,d:0}],[1.1,{u:1,d:0}],[2.1,{u:.35,d:1}],[9,{u:.35,d:1}]]);const r=wash(t,0,{el:mix(.6,1.15,k.u)*(1-k.d*.25),er:mix(.6,1.15,k.u)*(1-k.d*.25),br:.75*k.u,ba:-.7,mc:mix(-.12,.12,k.d),mo:.1*k.u*(1-k.d),pi:mix(.18,-.06,k.u)+k.d*.16,ly:mix(.7,0,k.u)+k.d*.55,ya:.04,gl:.12*k.d},-.05*k.u,{still:1});r.sh=[-12*k.u,-12*k.u];return r},
 soft(t){const b=sn(t*1.3);return wash(t,0,{el:.72,er:.72,br:.35,ba:-.6,mc:.55,tr:.12,ly:.35+.2*b,pi:.1+b*.03,ya:.04,ti:.06+b*.03},.03,{still:1})},
 // 把手在圍裙上擦乾，看著你
 look(t){const a=rest('ma',0),w=sn(t*6)*Math.exp(-((t%5)*.7)),x=w*13;hold('ma',a,0,-30+x,236,1,{pose:'fist',ex:-150,ey:250});hold('ma',a,1,28-x*.7,240,1,{pose:'flat',ex:148,ey:252,dir:-1.1});return{e:{el:.95,er:.95,ba:-.55,br:.42,mc:.4,ya:sn(t*.6)*.05,ti:.05+sn(t*.8)*.02,pi:.02},a,lean:.05,seat:[],top:()=>{shp([[-52+x,214],[-20+x,204],[24-x,210],[52-x,222],[40-x,262],[6,274],[-38+x,266]],'#f3ead2',3.6,{in(){for(let i=0;i<7;i++){cut([[-60+i*20+x*.4,200],[-52+i*17,282]],4,'#6f9fb5',.9,.9);cut([[-66,212+i*12],[62,208+i*12]],3.4,'#6f9fb5',.9,.9)}}})}}},
 // 用手背抹眼淚：左邊抹一下、右邊抹一下
 cry(t){const u=t%4.6,l=pul(u,.5,1.7,.28),r=pul(u,2,3.3,.28),s=sn(t*9)*(l+r)*3,e={hp:1,mc:.72,ba:-.7,br:.45,tr:1-.5*Math.max(l,r),mo:.05,ti:-.09*l+.09*r,ya:-.05*l+.05*r,pi:.06},q=wash(t,0,e,.03,{still:1});if(l>0)hold('ma',q.a,0,-58+s,-4,l,{pose:'fist',g:[0,-14],ex:-146,ey:168,dir:.95});if(r>0)hold('ma',q.a,1,58-s,-4,r,{pose:'fist',g:[0,-14],ex:146,ey:168,dir:-.95});q.sh=[-l*14-Math.abs(sn(t*5))*2,-r*14-Math.abs(sn(t*5))*2];return q},
};
// 每個人面前固定擺著的東西；拿在手上的時候才不在桌上
const SEAT={gu:[['seeds',96,306,1],['shells',-14,306,1,8]],bo:[['glass',-118,296,1,1],['bottle',122,290,.86]],shen:[['tea',-124,298,1]],duo:[],po:[['tan',-108,300,1,0],['peel',92,304,1]],san:[['soda',138,268,1]]};
// 手機上的對話：自己傳一大堆，對方只回一個字
const chat=(L,r)=>{shp(box(-19,-34,38,68),'#1f1f28',3.2,{pol:1});fill_(box(-16,-30,32,59),'#cfe0e6');L.forEach((s,i)=>{const w=Math.min(28,s.length*5.6+4);fill_(box(15-w,-27+i*11,w,9),'#a9d98a');tx(s,15-w/2,-22+i*11,5.4,{f:FK_,c:'#1a1a1a'})});if(r){fill_(box(-15,-4,10,9),'#ffffff');tx('嗯',-10,1,6.4,{f:FK_,c:'#1a1a1a'});fill_(box(3,8,12,9),'#a9d98a');tx('？',9,13,6.4,{f:FK_});fill_(box(-15,19,10,9),'#ffffff');tx('嗯',-10,24,6.4,{f:FK_,c:'#1a1a1a'})}else tx('未讀',-4,2,5.4,{f:FK_,c:'#6a7a80'})};
const tongue=(ti,k,t,e,l)=>{const m=mouthAt('duo',e||{ti},l||0,-4);at(m[0],m[1],ti,.95,()=>{const w=sn(t*13)*5;shp([[-16,-2],[16,-2],[18+w*.4,24*k],[w,46*k],[-18+w*.4,24*k]],'#e8604f',4);cut([[0,2],[w*.6,30*k]],3,'#a83232',.4,.6)})};
export const KNOW=id=>!!IDLE[id]||id==='ma';
export function perform(id,st,t,v,B){let r=(id==='ma'?(MA[st]||MA.idle)(t,v):(ST[st]||ST.idle)(id,t,v,B))||{};const e=r.e;
 if(B){// 翻臉：臉一直是兇的
  if(B.rage&&!B.dead&&['idle','say','wait','near','photo','shout','cup'].includes(st)){Object.assign(e,{hp:0,ba:Math.max(e.ba||0,.85),br:Math.min(e.br||0,.1),el:Math.max(e.el??1,1.1),er:Math.max(e.er??1,1.1),ps:.72,mc:Math.min(e.mc||0,-.35),sk:0,red:(e.red||0)+.34+.08*sn(t*5),nw:.8,gl:.18,te:v<.02?1:0,st:0,lw:.3});r.lean=(r.lean||0)+sn(t*23)*.012;r.sh=[(r.sh?.[0]||0)-10,(r.sh?.[1]||0)-10]}
  if(!B.rage&&!B.dead&&['idle','say','wait'].includes(st)){if(B.warm_){e.mc=(e.mc||0)*.7+.32;e.ba=(e.ba||0)-.28;e.br=(e.br||0)+.1}else if(B.cold){e.mc=(e.mc||0)*.5-.22;e.ba=(e.ba||0)+.34;e.hp=0}}
  // 你拖太久：引信快燒完，越湊越近，等著看好戲
  const S=B.S;if(S&&S.st==='live'&&st==='wait'&&!B.rage){const q=cl((S.ft/S.T-.5)*2);if(q>0){r.lean=(r.lean||0)+q*.05;e.mc=mix(e.mc||0,.95,q);e.lw=Math.max(e.lw||0,q*.5);e.br=mix(e.br||0,.75,q)}}
  if(id==='shen'&&B.shd&&['idle','say','wait','photo','hit'].includes(st)){const k=B.shd,q=back(cl(k.t/.3)),j=sn(t*2.1)*3,Y=mix(330,196,q)+k.sh*9;if(!B.rage)e.mc=Math.max(e.mc||0,.7);e.ti=(e.ti||0)*.5;const a=rest('shen',0);hold('shen',a,0,-104+j,Y+16,1,{pose:'grip',ex:-168,ey:248});hold('shen',a,1,104+j,Y+16,1,{pose:'grip',ex:168,ey:248});r={...r,a,lean:(r.lean||0)*.4,seat:[],top:0,mid2:()=>at(j,Y,sn(t*1.7)*.025+k.sh*sn(t*50)*.06,1.36,()=>frame1(k.s,k.hp,k.max-k.hp))}}}
 if(r.seat===undefined)r.seat=SEAT[id];
 // 多多站在玩具箱後面：手搭在箱子邊上
 if(id==='duo'&&r.a)r.a=r.a.map(h=>h.y>258?{...h,y:258+(h.y-258)*.16,ey:Math.min(h.ey,234),pose:h.pose==='rest'?'fist':h.pose}:h);
 if(v>.02&&!e.pu&&st!=='chew')r.e={...e,mo:Math.max((e.mo||0)*.4,v*.95),pk:(e.pk||0)*.2,wv:0,te:0};
 // 眨眼：每個人節奏不同
 const c=(t+(id.charCodeAt(0)*.37))%3.7;if(c<.13&&!(e.hp>.3)){const k=sn(c/.13*PI);r.e={...r.e,el:(r.e.el??1)*(1-k*.94),er:(r.e.er??1)*(1-k*.94)}}
 return r}
// ===== 劇情裡的演技：坐在桌邊、站著都用同一套真人動作 =====
Object.assign(TR,{me:{talk:['talkA','talkC','talkD'],sp:.9,amp:.8,lau:'lauA',ls:1},jie:{talk:['talkD','talkB','talkA'],sp:.8,amp:.7,lau:'lauA',ls:1},ba:{talk:['talkD','angG'],sp:.55,amp:.55,lau:'lauF',ls:.7},ma:{talk:['talkA','talkD'],sp:.8,amp:.75,lau:'lauG',ls:.9},wang:{talk:['talkD','talkA'],sp:.8,amp:.6,lau:'lauG',ls:1}});
Object.assign(SW,{wang:110,gong:112});
const ear=(id,a,t,k=1)=>hold(id,a,1,106,22+sn(t*3)*2,k,{pose:'grip',under:up(()=>at(0,-14,0,1.5,()=>phone(0,0,1)),G.grip,.12),ex:SW[id]+36,ey:206});
// 坐著：f 表情、talk 是不是他在講、d 這句話多長
export function sit(id,f,t,v,d,o={}){const S=SW[id],a=rest(id,t),on=o.talk?sm(cl(t/.35))*(1-sm(cl((t-d-.2)/.6))):0;let r={a,lean:0,sh:[0,0],hy:0,hp:0,hr:0},x={};
 if(o.pose==='phone'){const q=flow(id,TR[id].talk,t+(o.s||0)*5.2,{sp:TR[id].sp,amp:.9});r={...q,a:[on>.4?q.a[0]:a[0],a[1]]};ear(id,r.a,t);x={ya:-.1,ti:.06}}
 else if(o.pose==='leg'){const w=sn(t*2.2)*.3;hold(id,a,1,86+w*40,150,1,{pose:'grip',under:up(()=>at(0,-52,-.2,1,()=>IT.leg(0)),G.grip,0),ex:S+36,ey:240});x={ya:w,lx:w*1.6};r.lean=w*.12}
 else if(f==='shock'){r=KEYH[0](id,t);x={hit:1}}
 else if(f==='panic'){r=KEYH[1](id,t%2.4);x={hit:1}}
 else if(f==='blank'){r.lean=-.08*sm(cl(t*5));x={ps:.7,ti:.03*sn(t*2)}}
 else if(f==='uneasy'||f==='tired'&&id==='jie'){const m=sn(t*9)*4;hold(id,a,1,84,-34+m,sm(cl(t*3)),{pose:'relax',ex:S+44,ey:176,dir:-.55+m*.02});r.lean=-.06;x={ti:-.08}}
 else if(id==='ba'){// 吃飯：端碗、扒一口
  const u=(t+1.4)%4.2,k=pul(u,.6,1.7,.3),e={ya:0,pi:.1},m=mouthAt('ba',e,.03);hold('ba',a,0,mix(-64,m[0]-26,k),mix(240,m[1]+50,k),1,{pose:'grip',ex:-172,ey:248,under:up(()=>at(0,-14,0,1.05,()=>IT.bowl(1)),G.grip,.06+k*.12)});hold('ba',a,1,mix(-44,m[0]+6,k),mix(212,m[1]+14,k),1,{pose:'chop',g:[-14,-74],ex:mix(188,182,k),ey:mix(262,246,k),under:hs=>sticks(-14*hs,-74*hs,Math.PI-.12,64*hs,4)});x={pi:.14*k,mo:k*.25,pu:pul(u,1.8,3.8,.3)*.4,sy:1+sn(t*13)*.012*pul(u,1.8,3.8,.3)}}
 else if(id==='ma'){hold('ma',a,0,-26,262,1,{pose:'rest',ex:-140,ey:246,dir:1.1});hold('ma',a,1,28,254,1,{pose:'rest',ex:140,ey:246,dir:-1.1});x={ti:.05+sn(t*1.2)*.03};r.lean=.04}
 else if(on>0||f==='wow'){const q=flow(id,TR[id].talk,t+(o.s||0)*5.2,{sp:TR[id].sp*(f==='wow'?1.25:1),amp:TR[id].amp*(f==='wow'?1.12:1)}),k=f==='wow'?Math.max(on,.6):on;r={...q,a:q.a.map((h,i)=>({...a[i],...h,x:mix(a[i].x,h.x,k),y:mix(a[i].y,h.y,k),ex:mix(a[i].ex,h.ex,k),ey:mix(a[i].ey,h.ey,k),pose:k>.45?h.pose:'rest',dir:k>.45?h.dir:null})),lean:q.lean*k,sh:[q.sh[0]*k,q.sh[1]*k],hy:q.hy*k,hp:q.hp*k,hr:q.hr*k};if(f==='happy'){const p=Math.abs(sn(t*9));r.sh=[r.sh[0]-5*p,r.sh[1]-5*p]}}
 if(id==='duo')r.a=r.a.map(h=>h.y>258?{...h,y:270,ey:Math.min(h.ey,236)}:h);
 return{...r,x:{ya:r.hy||0,pi:r.hp||0,ti:(r.hr||0),...(r.e&&x.hit?r.e:{}),...x},seat:o.pose||r.seat?[]:SEAT[id]||(id==='me'||id==='jie'?[['bowl',-100,300,1.05,1]]:[])}}
// 站著：手垂在身邊，講話才抬起來
export function stand(id,f,t,v,d,base,o={}){const S=SW[id]||112;let a=base.map(h=>({...h})),x={},r={lean:0,sh:[0,0]};
 if(o.lock||base[0]&&base[0].lock&&base[1]&&base[1].lock)return{a,x:{ti:id==='duo'?sn(t*4)*.07:0},lean:id==='duo'?sn(t*4)*.05:0,sh:[0,0]};
 if(f==='cry'){const u=t%4,k=pul(u,.4,2,.3),s=sn(t*9)*3*k;hold(id,a,1,54-s,-2,k,{pose:'fist',g:[0,-14],ex:S+40,ey:172,dir:-.95});return{a,x:{ti:.09*k,ya:.05*k,tr:1-.4*k},lean:.02,sh:[-Math.abs(sn(t*5))*3,-k*14]}}
 if(f==='uneasy'||f==='oops'){const m=sn(t*9)*4,k=sm(cl(t*3));hold(id,a,1,84,-34+m,k,{pose:'relax',ex:S+44,ey:176,dir:-.55+m*.02});return{a,x:{ti:-.08*k},lean:-.05*k,sh:[0,-8*k]}}
 if(f==='shock'||f==='panic'){const q=KEYH[f==='shock'?0:1](id,f==='shock'?t:t%2.4),m=q.a.map((h,i)=>h.y>258?a[i]:h);return{a:m,x:q.e,lean:q.lean,sh:q.sh}}
 const on=o.talk?sm(cl(t/.35))*(1-sm(cl((t-d-.1)/.6))):0;if(on>0&&TR[id]){const q=flow(id,TR[id].talk,t+(o.s||0)*5.2,{sp:TR[id].sp,amp:TR[id].amp});a=a.map((b,i)=>{const h=q.a[i];if(b.lock)return b;const k=on*sm(cl((272-h.y)/64));return{...b,x:mix(b.x,h.x,k),y:mix(b.y,h.y,k),ex:mix(b.ex,h.ex,k),ey:mix(b.ey,h.ey,k),pose:k>.5?h.pose:b.pose,dir:k>.5?h.dir:null}});x={ya:q.hy*on,pi:q.hp*on,ti:q.hr*on};r={lean:q.lean*on,sh:[q.sh[0]*on,q.sh[1]*on]}}
 return{a,x,...r}}
export {hold,up,rest,G};
