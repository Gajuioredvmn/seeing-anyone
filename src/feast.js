// 一桌菜：照真實大小擺（far 那頭一公分約 5.6 單位，越靠近自己越大）。轉盤會轉、碗盤會跳、親戚會伸筷子來夾
import {D,INK,RED,GOLD,CREAM,PI,TAU,cl,mix,sm,eo,ei,back,rnd,pick,use,mkc,at,alpha,shp,cut,elp,dot,box,fill,curl,seedAt,mc,tx,F1,vol} from './ink.js';
import {FOOD,sha} from './food.js';
import {DISH} from './prop.js';
import {relief,layer,LP} from './light.js';
import {A} from './audio.js';
// 菜：[怎麼畫, 原圖直徑, 真實直徑公分, 夾起來長怎樣]
export const DS={
 hotpot:[FOOD.hotpot,150,31,'ball'],shrimp:[FOOD.shrimp,128,27,'shrimp'],sausage:[FOOD.sausage,116,25,'sausage'],greens:[FOOD.greens,122,26,'leaf'],rolls:[FOOD.rolls,108,24,'roll'],nian:[FOOD.nian,100,21,'nian'],
 fish:[DISH.fish,116,33,'fish'],chicken:[DISH.chicken,108,30,'meat'],cake:[DISH.cake,88,21,'nian'],orange:[DISH.orange,80,24,''],jar:[DISH.jar,88,19,'meat'],
};
// 筷子上那一口
export const bite=(k,x,y,s=1,r=0)=>at(x,y,r,s,()=>{({ball(){shp(elp(0,0,9,9,0,9),'#c9875a',2.6);dot(-3,-3,2.4,1.8,'#f3cfa8')},shrimp(){shp([[-9,6],[-11,-4],[-4,-12],[5,-11],[10,-4],[4,-5],[-1,0],[1,8],[-4,11]],'#f0774a',2.6);for(let i=0;i<3;i++)cut([[-9+i*4,-1-i*3],[-3+i*3,0-i*3]],1.8,'#b8371f',.2,.1)},sausage(){shp([[-11,-5],[9,-8],[13,0],[9,7],[-10,7],[-14,1]],'#a8281e',2.6);dot(-3,-1,2,2,'#ffd9b0');dot(5,1,2,2,'#ffd9b0')},leaf(){shp([[-14,2],[-4,-8],[12,-6],[16,2],[4,8],[-8,8]],'#4f9a4a',2.4);cut([[-12,2],[13,0]],2,'#a9cf6a')},roll(){shp([[-16,-6],[14,-7],[18,0],[14,7],[-15,7],[-19,0]],'#dc9a3e',2.6);cut([[-11,-2],[9,-3]],2.8,'#ffd98a')},nian(){shp(box(-10,-7,20,14),'#c9682e',2.6);cut([[-6,-3],[6,-4]],2.6,'#f0b878')},fish(){shp([[-13,-4],[0,-9],[13,-4],[11,6],[-10,7]],'#f3e2c0',2.6);cut([[-8,-3],[8,-5]],3,'#d8632f')},meat(){shp([[-13,-5],[4,-9],[14,-2],[10,8],[-10,8]],'#f0cd86',2.6);cut([[-10,-5],[6,-8]],3.6,'#c98a2a')}})[k]?.()});
// 拿著的筷子：尖端在 0,0，往 a 方向
export const sticks=(x,y,a,len=100,gap=5,c='#c8301f')=>at(x,y,a,1,()=>{for(const s of[-1,1]){const p=[[s*gap*.4,0],[s*(gap+3),-len]];cut(p,7.4,INK,.5,1);cut(p,4.2,c,.5,1);cut([p[0],[s*gap*.7,-len*.3]],3.4,'#f3e2b8',.5,.9)}});
const SP=new Map();export const clearFeast=()=>{for(const c of SP.values())c.width=1;SP.clear()};
// 一道菜先印成圖（打好光），擺哪裡都用同一張
function spr(k,cm,px){const s=cm/ (DS[k][1]) ,w=Math.ceil(cm*1.5),h=Math.ceil(cm*1.35),id=k+'|'+(cm|0)+'|'+px;let c=SP.get(id);if(!c){if(SP.size>18){const f=SP.keys().next().value;SP.get(f).width=1;SP.delete(f)}c=mkc(w*px,h*px);use(c.getContext('2d'),g=>{g.scale(px,px);seedAt(k.length*91);vol(2,()=>DS[k][0](w/2,h*.6,s));c.g=c.getContext('2d');relief(c,layer('fd',c.width,c.height),px,{cx:w/2,cy:h*.5,hx:w*.42,hy:h*.42,r:cm*.62,ra:.7,rw:1.8,gs:.8})});c.w=w;c.h=h;SP.set(id,c)}return c}
const MENU={gu:['fish','hotpot','rolls','shrimp'],bo:['jar','hotpot','sausage','chicken'],shen:['cake','hotpot','greens','shrimp'],po:['orange','hotpot','nian','fish'],san:['chicken','hotpot','rolls','greens'],all:['fish','hotpot','shrimp','chicken']};
export class Feast{
 constructor(k,L,px){this.k=k;this.L=L;this.px=px;this.t=rnd(9);this.d=(MENU[k]||MENU.all).map((n,i)=>({n,s:i,y:0,v:0,r:0,w:0}));this.sp=0;this.spN=rnd(9,15);this.r=[null,null];this.rw=[rnd(2,5),rnd(4,8)];this.it={y:0,v:0}}
 // 四個位置：左上、右上、右下、左下
 slot(i){const L=this.L,g=L.PY-L.TY,f=L.TY+Math.min(104,g*.56),room=L.H-L.BOT-150-L.PY,n=L.PY+Math.min(158,Math.max(66,room*.9));return[[22,f],[380,f+4],[398,n],[2,n+6]][((i%4)+4)%4]}
 cm(y){const L=this.L;return mix(5.5,8.4,cl((y-L.TY-60)/Math.max(140,L.PY+120-L.TY)))}
 pos(d){const a=d.s,b=a+1,k=this.sp;if(!k)return this.slot(a);const p=this.slot(a),q=this.slot(b),L=this.L,u=sm(k),cx=200,cy=(p[1]+q[1])/2,m=[mix(p[0],q[0],u),mix(p[1],q[1],u)],o=Math.sin(u*PI);if(a%4===0)m[1]-=o*20;else if(a%4===2)m[1]+=o*46;else m[0]+=(a%4===1?1:-1)*o*30;return m}
 // 桌子被拍一下
 bump(p=1,x=200){for(const d of this.d){const[X]=this.pos(d);const k=p*(1.15-Math.min(.75,Math.abs(X-x)/420));d.v-=k*150;d.w+=rnd(-1,1)*k*3}this.it.v-=p*130;if(!A.SIM)A.sfx('clack',{v:.25+p*.25,r:.7})}
 spin(){if(!this.sp){this.sp=.001}}
 step(dt){this.t+=dt;for(const o of[...this.d,this.it]){o.v+=(900-(o.y>=0&&o.v>0?0:0))*dt;o.y+=o.v*dt;if(o.y>0){o.y=0;o.v=o.v>60?-o.v*.32:0}if('w'in o){o.r+=o.w*dt;o.w+=(-o.r*160-o.w*9)*dt}}
  if(this.sp){this.sp+=dt/1.5;if(this.sp>=1){this.sp=0;this.d.forEach(d=>d.s=(d.s+1)%4)}}else if((this.spN-=dt)<0){this.spN=rnd(13,22);this.spin()}
  // 旁邊的親戚伸筷子
  for(const i of[0,1]){const r=this.r[i];if(r){r.t+=dt;if(r.t>r.T)this.r[i]=null}else if((this.rw[i]-=dt)<0&&!this.sp&&!this.calm){this.rw[i]=rnd(4.5,9);const d=this.d.find(d=>d.s===i);if(d&&DS[d.n][3])this.r[i]={t:0,T:2.1,k:DS[d.n][3],d,q:rnd(-14,14)}}}}
 // o：1 桌子那頭、2 靠自己這頭
 draw(o){const g=D.g;const L=this.d.map(d=>[d,this.pos(d)]).sort((a,b)=>a[1][1]-b[1][1]);for(const[d,[x,y]]of L){const far=y<this.L.PY-20;if(far!==(o===1))continue;const c=spr(d.n,DS[d.n][2]*Math.round(this.cm(y)*2)/2,this.px);g.save();g.translate(x,y+d.y);if(d.r)g.rotate(d.r*.12);g.drawImage(c,-c.w/2,-c.h*.6,c.w,c.h);g.restore();
   if(d.n==='hotpot'||d.n==='greens'){const n=d.n==='hotpot'?5:3,w=c.w*.2;for(let i=0;i<n;i++){const u=(this.t*.3+i/n)%1;alpha(Math.sin(u*PI)*.4,()=>curl(x+(i-(n-1)/2)*w*.7+Math.sin(this.t+i)*4,y-c.h*.16-u*56,8+u*13,i%2?1:-1,3.4+u*2,'#fff2dc',PI/2,1.05))}}}
  if(o===1)for(const i of[0,1])if(this.r[i])this.arm(i,this.r[i])}
 // 親戚的手：從旁邊伸進來，夾走，回去
 arm(i,r){const[X,Y]=this.pos(r.d),s=i?1:-1,u=r.t/r.T,k=u<.34?eo(u/.34):u<.5?1:1-ei((u-.5)/.5),jab=u>.34&&u<.5?Math.sin((u-.34)/.16*PI*2)*4:0,ox=200+s*262,oy=this.L.TY+4,tx_=mix(ox,X+s*34+r.q*.4,k),ty_=mix(oy-30,Y-20+jab,k),a=s*.9;
  const hx=tx_+Math.sin(a)*66*1,hy=ty_-Math.cos(a)*66*.62;const g=D.g,wx=hx+s*40,wy=hy+8;for(const[c,w]of[[INK,40],[i?'#3a3a4c':'#4d5b46',33]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(ox+s*60,oy+30);g.lineTo(wx,wy);g.stroke()}
  sticks(tx_,ty_,a,96,u>.4?2:6,'#7a4a24');if(u>.42)bite(r.k,tx_,ty_-2,1.15,a);
  shp(elp(hx+s*14,hy+4,17,14,s*.3,9),'#ecc6a0',3.4);for(let j=0;j<3;j++)shp(elp(hx+s*(2+j*2),hy-3+j*7,8.4,4.6,s*.5,7),'#f2d0ac',2.6)}
}
// ---- 每個人面前自己的東西（座標是身體單位，畫在 at(人) 裡）----
const gls=(lv,c)=>{shp([[-15,-30],[15,-30],[11,14],[-11,14]],'#eef6f2cc',3.4,{pol:1,in(){if(lv>.02)fill([[-16,14-40*lv],[16,14-40*lv],[13,16],[-13,16]],c);cut([[-8,-24],[-6,8]],3,'#ffffff',.2,.2)}});shp(elp(0,-30,15,4.4,0,12),'#f8fbf6',2.4)};
export const IT={
 glass:(lv=1,c='#f1dc92')=>gls(lv,c),
 bottle(){shp([[-9,-150],[9,-150],[10,-112],[26,-84],[28,18],[22,26],[-22,26],[-28,18],[-26,-84],[-10,-112]],'#f4f0e4',4,{in(){fill([[14,-100],[30,-100],[30,30],[14,30]],'#d9cdb4')}});shp(box(-11,-164,22,20),RED,3.2,{pol:1});shp(box(-27,-66,54,62),'#c8241a',3,{pol:1});tx('高',0,-49,25,{f:F1,c:CREAM});tx('粱',0,-22,25,{f:F1,c:CREAM});cut([[-18,-92],[-19,16]],5,'#ffffff',.3,.2)},
 seeds(n=1){sha(3,8,62,20);shp(elp(0,2,56,20,0,18),'#f0c04a',3.6);shp(elp(0,1,45,14.5,0,16),'#c98a2e',2);for(let i=0;i<34*n;i++){const a=i*2.4,r=Math.sqrt(i/34)*40;at(Math.cos(a)*r,Math.sin(a)*r*.32-2-(1-r/40)*13,a,1,()=>shp([[-6,0],[0,-3.4],[7,0],[0,3.4]],i%4?'#2a1c1a':'#4a3430',1.4,{c:'#120a08'}))}},
 shells(n){for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt(i/16)*34;at(Math.cos(a)*r,Math.sin(a)*r*.34-(1-r/40)*n*.3,i*1.7,1,()=>{shp([[-7,0],[0,-4],[8,0],[0,2.6]],'#3a2a26',1.2);cut([[-4,0],[5,-.4]],1.8,'#e8d8c0',.1,.1)})}},
 bowl(r=1){sha(4,16,42,12);shp([[-40,-14],[40,-14],[33,8],[18,20],[-18,20],[-33,8]],CREAM,3.6,{in(){cut([[-40,-5],[40,-5]],4,'#2f5fa0',.8,.8);for(let i=0;i<6;i++)curl(-32+i*13,7,5,i%2?1:-1,2,'#2f5fa0',PI,1.1)}});shp(elp(0,-14,40,12,0,16),mc(CREAM,'#c9a878',.3),3);if(r)shp([[-33,-15],[-24,-28],[0,-35],[24,-28],[33,-15],[0,-7]],'#fffaf0',2.6)},
 tea(lv=1){shp([[-24,-26],[24,-26],[19,6],[11,14],[-11,14],[-19,6]],'#f2f4ea',3.6,{in(){curl(0,-6,9,1,2.4,'#2f8f78',0,1.4)}});shp(elp(0,-26,24,7,0,14),mc('#f2f4ea','#a8864a',.2),2.8);if(lv)shp(elp(0,-25,18,4.6,0,12),'#b8862a',0)},
 tan(n){shp(elp(0,0,30,28,0,12),'#ee8f2a',3.6);if(n<1){cut([[-12,-14],[-4,-19]],4,'#ffd08a',.2,.1);shp([[-4,-24],[4,-28],[8,-22]],'#4f9a4a',2)}else for(let i=0;i<7;i++)cut([[0,-18],[(i-3)*7,18]],2.4,'#fbe0b0',.4,.4)},
 peel(){for(const[a,b,r]of[[-16,4,.2],[12,7,2.6],[0,-4,1.4]])at(a,b,r,1,()=>{shp([[-15,-2],[0,-8],[16,-1],[5,6],[-9,6]],'#ee8f2a',2.8);cut([[-9,1],[9,1]],4,'#fbe8c4',.3,.3)})},
 soda(){shp([[-26,-60],[26,-60],[20,50],[-20,50]],'#d2301d',4,{pol:1,in(){fill([[-30,-22],[30,-22],[26,14],[-26,14]],CREAM);tx('大',0,-4,26,{f:F1,c:RED})}});shp(elp(0,-60,28,8,0,14),'#f3ead2',3.4);cut([[4,-62],[12,-108]],7,INK,.9,.9);cut([[4,-62],[12,-108]],3.8,'#fff',.9,.9)},
 // 雞腿：咬越多越小
 leg(n=0){shp([[-7,30],[-8,66],[-16,74],[-10,84],[0,79],[10,84],[16,74],[8,66],[7,30]],CREAM,3.6);const p=[[0,-58],[30,-46],[38,-12],[24,22],[7,36],[-7,36],[-24,22],[-38,-12],[-30,-46]];shp(p,'#c8742a',4,{in(){for(let i=0;i<n;i++){const q=[[26,-50],[-24,-52],[2,-66],[34,-20]][i];shp(elp(q[0],q[1],23,21,0,8),'#f6dcb4',3.4);for(let j=0;j<3;j++)cut([[q[0]-10+j*8,q[1]-6],[q[0]-12+j*8,q[1]+12]],2,'#d8a878',.3,.3)}}});cut([[-20,-30],[-24,-6]],6,'#f0b060',.3,.2);for(const[a,b]of[[8,-30],[16,-6],[-2,4],[4,-44]])dot(a,b,2.6,2.6,'#8a4514');},
};
