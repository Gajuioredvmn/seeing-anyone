// 人：身體、衣服花紋、手臂、手勢
import {D,INK,PAPER,RED,GOLD,TEAL,PINK,NAVY,CREAM,PI,TAU,cl,mix,at,shp,cut,elp,dot,clip,smp,curl,hat,box,mc,tx,fill,F2,alpha,seedAt,blob,sm} from './ink.js';
import {head,LK,EX,E0} from './face.js';
import {arm,hand} from './hand.js';
// 頭身比：HS 頭相對身體、HZ 手的大小。小孩頭本來就比較大
export const HS=id=>id==='duo'?.98:id==='shen'||id==='po'?.8:.82;const HZ=id=>id==='duo'?1.42:1.72;
let cull=230;
const peony=(x,y,s,c,c2=GOLD)=>at(x,y,0,s,()=>{for(let i=0;i<6;i++){const a=i/6*TAU;shp(elp(Math.cos(a)*10,Math.sin(a)*10,8.5,8.5,0,7),c,2)}shp(elp(0,0,7,7,0,7),mc(c,'#ffffff',.35),2);dot(0,0,3,3,c2)});
const leaf=(x,y,r,s,c)=>at(x,y,r,s,()=>{shp([[0,0],[9,-7],[22,0],[9,7]],c,2);cut([[2,0],[19,0]],1.6,CREAM)});
const G=(f,a,b,sx,sy,x0,y0)=>{for(let i=0;i<a;i++)for(let j=0;j<b;j++)if(y0+j*sy<cull)f(x0+i*sx+(j%2)*sx/2,y0+j*sy,i,j)};
// 衣服：sw 肩寬、c 底色、w 花紋、trim 袖口
export const WEAR={
 gu:{sw:128,c:'#7c2f74',c2:'#4a1746',trim:GOLD,aw:42,nail:'#d2301d',w(){G((x,y,i,j)=>{leaf(x+12,y+10,.6,.8,TEAL);leaf(x-12,y+9,2.6,.8,TEAL);peony(x,y,.95,i+j&1?'#ef8f9a':'#f3c04a',CREAM)},6,5,60,46,-150,118)},neck(){for(let i=0;i<11;i++){const a=PI*(.08+i*.084);shp(elp(Math.cos(a)*50,96+Math.sin(a)*32,6.6,6.6,0,7),CREAM,2.2)}}},
 bo:{sw:134,c:'#2f4663',c2:'#182739',trim:0,shirt:'#f1e8d2',aw:40,w(){for(let i=0;i<9;i++)cut([[-140+i*35,110],[-146+i*36.5,340]],2.4,'#51698a',.4,.4)},neck(){shp([[-40,80],[0,150],[40,80],[30,72],[0,96],[-30,72]],'#f1e8d2',3);for(const s of[-1,1]){shp([[s*30,70],[s*52,88],[s*30,122],[s*4,98]],'#fff6e0',3.2)}cut([[0,150],[0,330]],4,INK,.7,.7);for(let i=0;i<3;i++)shp(elp(10,176+i*34,5,5,0,7),GOLD,2.2)}},
 shen:{sw:104,c:'#176f6c',c2:'#0c4446',trim:GOLD,aw:32,nail:'#d63a48',bangle:'#5fbf95',w(){G((x,y,i,j)=>{curl(x,y,13,j%2?1:-1,2.8,GOLD,0,1.3);cut([[x-16,y+13],[x,y+16],[x+16,y+12]],2.2,GOLD,0,0)},7,6,48,40,-150,120)},neck(){shp([[-34,74],[-38,100],[0,112],[38,100],[34,74],[0,86]],'#176f6c',3.6);cut([[-37,99],[0,110],[37,99]],3.4,GOLD,.8,.8);cut([[0,112],[30,138],[66,150]],3.6,GOLD,.8,.4);for(const p of[[6,118],[30,138],[56,148]]){shp(elp(p[0],p[1],5,5,0,7),RED,2.2)}}},
 duo:{sw:84,c:'#d2422a',c2:'#8f2416',trim:'#f0a63a',aw:32,hs:.86,w(){G((x,y)=>{dot(x,y,4.5,4.5,'#f0a63a')},8,6,36,34,-130,110);shp([[-34,130],[34,130],[40,200],[-40,200]],'#f0a63a',3);tx('福',0,166,46,{c:'#8f2416'})},neck(){shp([[-44,78],[-50,100],[0,116],[50,100],[44,78],[0,92]],'#f0a63a',3.4)}},
 po:{sw:100,c:'#6e2232',c2:'#431320',trim:'#3aa07e',aw:32,w(){G((x,y)=>{shp(elp(x,y,16,16,0,9),'#6e2232',2.2,{c:GOLD});tx('壽',x,y,17,{c:GOLD})},6,5,54,44,-140,126)},neck(){shp([[-30,66],[-36,90],[0,104],[36,90],[30,66],[0,78]],'#3aa07e',3.4);cut([[0,104],[0,330]],3.4,GOLD,.8,.8);for(let i=0;i<4;i++)cut([[-14,126+i*36],[14,126+i*36]],6,'#3aa07e',.6,.6)}},
 san:{sw:132,c:'#d9472b',c2:'#9c2a18',trim:0,aw:42,short:1,w(){G((x,y,i,j)=>{for(let k=0;k<5;k++)leaf(x,y,-PI/2+(k-2)*.5,1.15,i+j&1?'#f3c04a':'#2f8f78')},6,5,62,50,-150,150)},neck(){shp([[-34,76],[0,140],[34,76],[0,88]],LK.san.sk,3);for(const s of[-1,1])shp([[s*30,72],[s*66,90],[s*40,130],[s*4,142],[s*26,104]],'#d9472b',3.4);cut([[-24,92],[0,122],[24,92]],4,GOLD,.6,.6)}},
 ma:{sw:108,c:'#d98a4e',c2:'#9c5a2a',trim:0,aw:34,short:1,w(){hat(-130,130,9,0,22,300,0,2,'#b86f38')},neck(){shp([[-32,76],[-38,98],[0,110],[38,98],[32,76],[0,86]],'#d98a4e',3.2);const A=[[-62,128],[62,128],[84,196],[88,340],[-88,340],[-84,196]];shp(A,'#f3ead2',3.6,{in(){for(let i=0;i<9;i++){cut([[-90+i*22,120],[-90+i*22,340]],4,'#6f9fb5',.9,.9);cut([[-100,130+i*24],[100,130+i*24]],4,'#6f9fb5',.9,.9)}}});for(const s of[-1,1])cut([[s*58,130],[s*48,92]],8,INK,.9,.9),cut([[s*58,130],[s*48,92]],4,'#f3ead2',.9,.9)}},
 ba:{sw:130,c:'#4d5b46',c2:'#2c3628',trim:'#2c3628',aw:40,w(){hat(-140,120,8,0,28,300,.06,2,'#6f7f66')},neck(){shp([[-34,76],[0,126],[34,76],[0,88]],'#cfc2a4',3);for(const s of[-1,1])shp([[s*28,72],[s*58,90],[s*44,128],[s*3,130],[s*24,100]],'#4d5b46',3.6);cut([[0,130],[0,330]],5,INK,.8,.8);for(let i=0;i<8;i++)cut([[-5,140+i*18],[5,140+i*18]],3,'#e5d9bb',.8,.8)}},
 me:{sw:112,c:'#5e86a8',c2:'#355a79',trim:'#355a79',aw:34,w(){hat(-130,130,9,0,24,300,.04,2,'#7ea3c0')},neck(){shp([[-50,74],[-60,104],[-20,128],[0,132],[20,128],[60,104],[50,74],[0,94]],'#4c7394',3.6);for(const s of[-1,1])cut([[s*14,126],[s*17,152],[s*13,178]],4,CREAM,.8,.8)}},
 jie:{sw:104,c:'#3a3a4c',c2:'#22222e',trim:CREAM,aw:32,w(){},neck(){shp([[-34,78],[0,170],[34,78],[0,92]],CREAM,3);shp([[-8,104],[8,104],[12,190],[0,206],[-12,190]],RED,2.8);for(const s of[-1,1])shp([[s*30,76],[s*58,96],[s*46,150],[s*5,220],[s*24,120]],'#3a3a4c',3.6)}},
 gong:{sw:112,c:'#7d8a8c',c2:'#4c5759',trim:CREAM,aw:34,w(){hat(-130,130,9,0,24,300,.03,2,'#98a5a6')},neck(){shp([[-32,76],[-36,98],[0,108],[36,98],[32,76],[0,86]],CREAM,3.2);cut([[0,108],[0,330]],3.4,INK,.8,.8);for(let i=0;i<4;i++)cut([[-15,128+i*34],[15,128+i*34]],6,INK,.6,.6)}},
 wang:{sw:110,c:'#c96a7c',c2:'#8c3d50',trim:CREAM,aw:34,w(){G((x,y)=>peony(x,y,.55,CREAM,GOLD),7,6,46,40,-140,126)},neck(){shp([[-34,76],[0,120],[34,76],[0,88]],CREAM,3)}},
};
// 袖子上的花
const MOT={gu:i=>peony(0,0,.95,i?'#f3c04a':'#ef8f9a',CREAM),shen:()=>curl(0,0,12,1,2.8,GOLD,0,1.3),duo:()=>{for(const[a,b]of[[-10,-10],[10,6]])dot(a,b,4.5,4.5,'#f0a63a')},po:()=>{shp(elp(0,0,15,15,0,9),'#6e2232',2.2,{c:GOLD});tx('壽',0,0,16,{c:GOLD})},san:i=>{for(let k=0;k<5;k++)leaf(0,0,-PI/2+(k-2)*.5,.95,i?'#f3c04a':'#2f8f78')}};
const PT={me:'#3b4152',ba:'#5a4a38',ma:'#5d4a52',jie:'#2a2a38',wang:'#4a4a5e'};
// 人物本體；p＝{e 表情, a 左右手 [{x,y,pose,...}], dy 呼吸}，座標是頭半徑 100 的單位
export function body(id,x,y,R,p){const w=WEAR[id],k=R/100,b=p.br||0,lean=p.lean||0;at(x,y,0,k,()=>{cull=p.long?900:230;const S=w.sw,sh=p.sh||[0,0],up=(id==='duo'?-8:0)+b,LB=p.long?(id==='duo'?262:900):360;if(p.long&&id==='duo'){for(const s of[-1,1]){shp([[s*8,250],[s*58,250],[s*52,346],[s*12,346]],'#3f6f9a',4.2,{pol:1});shp([[s*6,342],[s*54,342],[s*70,362],[s*66,374],[s*6,374]],'#f0a63a',4.2);cut([[s*10,364],[s*64,364]],3,CREAM,.6,.6)}}
  const ST=p.long&&id!=='duo',HB=id==='ma'?374:352;if(ST){cull=350;const pt=PT[id]||'#3b4152';for(const s of[-1,1])shp([[s*2,320],[s*S*.9,320],[s*S*.84,560],[s*S*.8,900],[s*16,900],[s*10,440]],pt,4.4,{st:40,in(){cut([[s*S*.42,360],[s*S*.45,880]],3,'#00000055',.9,.9);cut([[s*20,372],[s*44,392]],3,'#00000066',1,0)}})}
  const T=(ST?[[-30,60],[-36,84+up],[-S*.6,98+up],[-S*.9,118+up],[-S*1.02,160+up],[-S*.95,240],[-S*.98,HB-34],[-S*.93,HB-3],[-S*.5,HB+2],[S*.5,HB+2],[S*.93,HB-3],[S*.98,HB-34],[S*.95,240],[S*1.02,160+up],[S*.9,118+up],[S*.6,98+up],[36,84+up],[30,60]]:[[-29,60],[-34,86+up],[-S*.5,103+up+sh[0]*.6],[-S*.88,118+up+sh[0]],[-S*1.04,146+up+sh[0]],[-S*.98,210],[-S*.86,LB],[S*.86,LB],[S*.98,210],[S*1.04,146+up+sh[1]],[S*.88,118+up+sh[1]],[S*.5,103+up+sh[1]*.6],[34,86+up],[29,60]]).map(q=>[q[0]+lean*Math.max(0,360-q[1])*.12,q[1]]);
  shp(T,w.c,4.4,{v:0,st:p.long&&!ST?60:16,in(){at(0,up,0,1,()=>w.w());if(ST&&(id==='me'||id==='ba')){fill([[-S-9,HB-24],[S+9,HB-24],[S+9,HB+4],[-S-9,HB+4]],w.c2);for(let i=-9;i<10;i++)cut([[i*S/9,HB-20],[i*S/9,HB]],2.4,INK,.5,.5)}if(ST&&id==='jie'){cut([[0,206],[4,HB]],4,INK,.8,.8);for(let i=0;i<2;i++)shp(elp(12,240+i*40,5,5,0,7),'#8f8fa4',2)}const g=D.g;if(D.v){const q=g.createLinearGradient(-S*1.02,0,S*1.02,0);q.addColorStop(0,'rgba(70,6,38,.34)');q.addColorStop(.13,'rgba(255,238,200,.10)');q.addColorStop(.36,'rgba(255,240,205,.24)');q.addColorStop(.58,'rgba(255,240,200,0)');q.addColorStop(.86,'rgba(66,6,38,.34)');q.addColorStop(1,'rgba(60,4,34,.56)');g.fillStyle=q;g.fillRect(-S-40,60,S*2+80,LB+40);blob(-S*.34,176,S*.5,52,'rgba(255,242,210,.20)');blob(S*.1,300,S*.8,60,'rgba(60,4,34,.26)')}alpha(D.v?.25:.5,()=>fill([[S*.55,90],[S*.7,200],[S*.45,LB],[S+40,LB],[S+40,90]],w.c2));for(let i=0;i<8;i++)cut([[S*.62,130+i*28],[S*.34,136+i*28]],4,w.c2,1,0)}});
  // 脖子
  const n=[[-29,52],[-31,92+up],[0,104+up],[31,92+up],[29,52]].map(q=>[q[0]+(q[1]<80?Math.sin(p.e.ya)*14:0)+lean*(360-q[1])*.12,q[1]]);shp(n,mc(LK[id].sk,'#8a3b28',.12),3.6,{v:.8});if(D.v){const g=D.g;g.save();g.beginPath();T.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.clip();const hx=lean*31+Math.sin(p.e.ya)*20,big=id==='duo'?1.25:1;blob(hx+17,(id==='duo'?96:84)+p.e.pi*30,74*big,44*big,'rgba(60,4,34,.62)');blob(hx+8,(id==='duo'?86:72)+p.e.pi*30,46*big,30*big,'rgba(60,4,34,.55)');g.restore()}
  at(0,up,0,1,()=>{const g=D.g;g.save();g.translate(lean*31,0);w.neck&&w.neck();g.restore()})});
  if(p.hold)p.hold();
}
export function person(id,x,y,R,p){const k=R/100,e=p.e,w=WEAR[id],L=LK[id];
 const one=(a,i)=>{if(!a||a.off)return;const s=i?1:-1;at(x,y,0,k,()=>{const S=w.sw,sx=s*(S-15)+(p.lean||0)*28,sy=140+(p.br||0)+((p.sh||[])[i]||0),low=a.y>190,r=arm(sx,sy,a.x,a.y,{ex:a.ex??(low?mix(sx,a.x,.45)+s*16:s*(S+16)+(p.lean||0)*18),ey:a.ey??(low?mix(sy,a.y,.5)+16:Math.max(218,a.y+70)),sd:s,c:w.shirt||w.c,c2:w.shirt?'#b9ad92':w.c2,trim:w.trim||0,sk:L.sk,dk:mc(L.sk,'#a5432f',.26),mot:MOT[id],vest:id==='bo'&&w.c,dir:a.dir,w:w.aw*1.32,hs:HZ(id)*(a.z||1),pose:a.pose,m:a.m??(i===1),wrist:a.wrist,nail:w.nail,bangle:i===0&&w.bangle,cuff:w.short?.3:.8,under:a.under,over:a.over});a.out=r})};
 const A=p.a||[],PT_=p.part;if(PT_!=='arms'){body(id,x,y,R,p);
 if(A[0]&&A[0].behind)one(A[0],0);if(A[1]&&A[1].behind)one(A[1],1);
 head(id,x+(p.lean||0)*36*k,y+(p.br||0)*k*.6,R*HS(id)*(p.hs||1),e,{over:p.over})}
 
 if(p.mid&&PT_!=='arms')at(x,y,0,k,()=>p.mid(e,p.lean));if(PT_==='body')return;if(A[0]&&!A[0].behind)one(A[0],0);if(A[1]&&!A[1].behind)one(A[1],1);if(p.mid2){at(x,y,0,k,p.mid2);for(const[i,a]of A.entries())if(a.out)at(x,y,0,k,()=>at(a.out.x,a.out.y,a.out.a,1,()=>hand(a.pose||'open',L.sk,(w.hs||1)*HZ(id)*(a.z||1),{m:i===1,nail:w.nail,dk:mc(L.sk,'#a5432f',.26)})))}if(p.top)at(x,y,0,k,p.top)}
import {lit} from './light.js';
// 越過桌子趴過來：腰留在桌子後面不動，肩膀往前壓低，兩隻手撐在桌上，頭最靠近你。
// q 0 坐著 → 1 臉貼過來；W＝{y 桌緣, R 坐著時的大小, sy0 坐著時肩膀高度}
export function leanOver(id,x,hy,Rh,q,W,p){const w=WEAR[id],r=W.R/100,k=Rh/100,e=p.e,L=LK[id],S=w.sw*r,n=sm(q),sy=mix(W.sy0,hy+4*k,n),rx=S*mix(1,1.36,n),ry=mix(30,58,n)*r*mix(1,1.3,n),wx=x-(p.lean||0)*10,wr=S*.86,g=D.g,P=[];
 // 上緣：從腰（桌緣後面）到肩膀，包成一整塊背
 const top=Math.min(W.y-16*r,sy-ry),pts=[];for(let i=0;i<20;i++){const a=i/20*TAU;pts.push([x+Math.cos(a)*rx,sy+Math.sin(a)*ry*(Math.sin(a)>0?.8:1)])}for(const[a,b]of[[-wr,W.y+3],[wr,W.y+3],[-wr*.98,Math.min(W.y-6,W.y-30*r*n)],[wr*.98,Math.min(W.y-6,W.y-30*r*n)]])pts.push([wx+a,b]);
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const q of pts){while(lo.length>1&&cr(lo.at(-2),lo.at(-1),q)<=0)lo.pop();lo.push(q)}for(const q of[...pts].reverse()){while(up.length>1&&cr(up.at(-2),up.at(-1),q)<=0)up.pop();up.push(q)}const H=[...lo.slice(0,-1),...up.slice(0,-1)];
 // 壓在桌上的影子
 if(sy>W.y){g.save();g.beginPath();g.rect(-40,W.y+4,480,900);g.clip();blob(x+10,sy+ry*.9,rx*1.12,ry*1.1,'rgba(30,4,12,.55)');g.restore()}
 const kk=r*mix(1,1.36,n),lx=[-1,1].map(s=>x+s*rx*.9),hyb=Math.min(mix(W.y+30*r,hy+92*k,n),W.max),hx=[-1,1].map(s=>x+s*mix(96*r,Math.min(176,rx*1.16),n));
 shp(H,w.c,4.6,{v:0,st:12,in(){at(x,mix(W.sy0-124*r,Math.max(W.y,sy)-150*kk,n),0,kk,()=>w.w());const G=g.createLinearGradient(x-rx,0,x+rx,0);G.addColorStop(0,'rgba(70,6,38,.4)');G.addColorStop(.2,'rgba(255,238,200,.16)');G.addColorStop(.42,'rgba(255,240,205,.2)');G.addColorStop(.7,'rgba(66,6,38,.12)');G.addColorStop(1,'rgba(60,4,34,.55)');g.fillStyle=G;g.fillRect(x-rx-60,top-60,rx*2+120,700);const V=g.createLinearGradient(0,top,0,sy+ry);V.addColorStop(0,`rgba(50,4,30,${.5*n})`);V.addColorStop(.6,'rgba(50,4,30,0)');g.fillStyle=V;g.fillRect(x-rx-60,top-60,rx*2+120,700);blob(x+12,hy+20*k,86*k,92*k,`rgba(50,4,30,${.3+.3*n})`)}});
 for(const i of[0,1]){const s=i?1:-1;at(lx[i],sy,0,kk,()=>arm(0,0,(hx[i]-lx[i])/kk,(hyb-sy)/kk,{ex:s*mix(34,30,n),ey:Math.max(20,(hyb-sy)/kk*.5),sd:s,c:w.shirt||w.c,c2:w.shirt?'#b9ad92':w.c2,trim:w.trim||0,sk:L.sk,dk:mc(L.sk,'#a5432f',.26),mot:MOT[id],w:w.aw*1.32,hs:HZ(id)*mix(1,1.08,n),pose:'rest',m:i===1,nail:w.nail,bangle:i===0&&w.bangle,cuff:w.short?.3:.8}))}
 // 脖子和項鍊跟著頭垂下來
 at(x,hy,0,k,()=>{if(n<.75){const c=(sy-hy)/k;shp([[-29,40],[-33,Math.max(60,c-6)],[0,Math.max(70,c+8)],[33,Math.max(60,c-6)],[29,40]],mc(L.sk,'#8a3b28',.2),3.6)}D.g.translate(0,-38*n);w.neck&&w.neck()});
 head(id,x+(p.lean||0)*20*k,hy,Rh*HS(id),e,{over:p.over})}

// 打過燈的人
export const lper=(px,id,x,y,R,P,o={})=>lit(px,()=>{seedAt(100);person(id,x,y,R,P)},{h:o.h,cx:x,cy:y+6,hx:o.hx??x,hy:o.hy??y,r:R*1.15,...o});

export {peony,leaf};
