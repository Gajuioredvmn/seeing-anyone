// 打燈：人先畫在另一張紙上，再刻陰影排線、描暖色邊光、把影子投到牆上
import {D,TAU,PI,use,mkc,cl,vol} from './ink.js';
const W=400,P={};
// 手機跑不動時自動降一級：0 全開、1 不描邊光、2 不打燈
export const LP={q:0};
const cv=(k,w,h)=>{let c=P[k];if(!c||c.width!==w||c.height!==h){if(c)c.width=1;c=P[k]=mkc(w,h);c.g=c.getContext('2d')}return c};
// 刻刀排線：右下越來越密越粗
const HT=new Map();
function hatch(w,h,px,cx,cy,r,col){const k=[w,h,px,cx|0,cy|0,r|0,col].join();let c=HT.get(k);if(c)return c;if(HT.size>8){const f=HT.keys().next().value;HT.get(f).width=1;HT.delete(f)}c=mkc(w,h);const g=c.getContext('2d');g.scale(px,px);g.fillStyle=col;const A=-.62,ca=Math.cos(A),sa=Math.sin(A),st=6.2,R=Math.hypot(w,h)/px;
 for(let i=-R/st|0;i<R/st*2;i++){const o=i*st;let on=0,up=[],dn=[];const flush=()=>{if(up.length>2){g.beginPath();up.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));for(let j=dn.length;j--;)g.lineTo(dn[j][0],dn[j][1]);g.closePath();g.fill()}up=[];dn=[]};
  for(let s=-R;s<R*2;s+=7){const x=ca*s-sa*o,y=sa*s+ca*o+Math.sin(s*.05+i)*1.1;if(x<-9||y<-9||x>w/px+9||y>h/px+9){flush();continue}const d=((x-cx)*.86+(y-cy)*.52)/r,t=cl((d-.16)*1.35)*(1+.25*Math.sin(i*12.9+s*.21)),wd=t*3.1;if(wd<.35){flush();continue}up.push([x-sa*wd*.5*-1,y-ca*wd*.5]);dn.push([x+sa*wd*.5*-1,y+ca*wd*.5])}flush()}
 HT.set(k,c);return c}
// f 畫人；o：h 高、cx cy r 光的中心、sh 影子、rim 邊光色、hat 排線色
// hold＝同一張至少用幾秒（人物每秒重畫三十次就夠順，省一半力氣）；now、tag 用來判斷要不要重畫；ya yb 只處理有東西的那一段
export function lit(px,f,o={}){if(LP.q>=2){f();return 1}const G=D.g,y0=Math.max(0,Math.floor(o.y0||0)),h=Math.ceil((o.h||400)-y0),w=W*px|0,H=h*px|0;if(y0)o={...o,cy:(o.cy??180)-y0,hy:(o.hy??o.cy??180)-y0};const a=cv('a'+(o.key||''),w,H),b=cv('b'+(o.key||''),w,H),g=a.g,t=b.g;const put=()=>{const Y0=a.ya||0,Y1=a.yb||H,hh=Y1-Y0,u0=Y0/px,uh=hh/px;if(hh<1)return;if(o.sh!==0){const q=G.globalAlpha,c=a.s;G.globalAlpha=q*(o.sh??.42);const z=c.k;G.drawImage(c,0,Y0*z,w*z,hh*z,o.sx??24,y0+u0+(o.sy??20),W,uh);G.globalAlpha=q}G.drawImage(a,0,Y0,w,hh,0,y0+u0,W,uh)};
 if(o.hold&&a.tag===o.tag&&o.now>=a.now&&o.now-a.now<o.hold){put();return 0}a.tag=o.tag;a.now=o.now;a.ya=o.ya==null?0:Math.max(0,Math.floor((o.ya-y0)*px));a.yb=o.yb==null?H:Math.min(H,Math.ceil((o.yb-y0)*px));
 for(const c of[g,t]){c.setTransform(1,0,0,1,0,0);c.save();c.beginPath();c.rect(0,a.ya,w,a.yb-a.ya);c.clip()}
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,H);g.setTransform(px,0,0,px,0,-y0*px);use(g,()=>vol(LP.q?0:1,f));
 g.setTransform(1,0,0,1,0,0);relief(a,b,px,o);
 if(o.sh!==0){t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='source-over';t.globalAlpha=1;t.clearRect(0,0,w,H);t.drawImage(a,0,0);t.globalCompositeOperation='source-in';t.fillStyle=o.shc||'#2a0a10';t.fillRect(0,0,w,H);t.globalCompositeOperation='source-over';soft(a,b,o.sb??6)}
 g.restore();t.restore();put();if(o.free){a.width=b.width=1;delete P['a'+o.key];delete P['b'+o.key]}return 1}
// 影子縮小再放大，邊邊就軟了：離牆越遠越軟
function soft(a,b,n){const k=1/n/Math.max(1,a.width/400*.5),w=Math.ceil(a.width*k),h=Math.ceil(a.height*k);let c=a.s;if(!c||c.width!==w||c.height!==h){c=a.s=mkc(w,h);c.g=c.getContext('2d')}c.k=k;const g=c.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingQuality='high';g.drawImage(b,0,0,a.width*k,a.height*k)}
export function relief(a,b,px,o={}){const g=a.g,t=b.g,w=a.width,H=a.height,cx=o.cx??200,cy=o.cy??180,r=o.r??90;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=1;
 let q=g.createLinearGradient((cx-r*.2)*px,(cy-r*.3)*px,(cx+r*1.25)*px,(cy+r*1.15)*px);q.addColorStop(0,'rgba(120,24,30,0)');q.addColorStop(.55,`rgba(120,24,30,${.13*(o.gs??1)})`);q.addColorStop(1,`rgba(96,12,34,${.26*(o.gs??1)})`);g.fillStyle=q;g.fillRect(0,0,w,H);
 q=g.createRadialGradient((cx-r*.55)*px,(cy-r*.75)*px,4,(cx-r*.55)*px,(cy-r*.75)*px,r*1.5*px);q.addColorStop(0,'rgba(255,214,120,.30)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(0,0,w,H);
 g.drawImage(hatch(w,H,px,o.hx??cx,o.hy??cy,r,o.hat||'rgba(92,14,26,.24)'),0,0);
 if(LP.q>=1&&!o.free||o.ra===0){g.globalCompositeOperation='source-over';return}const d=(o.rw??2.1)*px;t.setTransform(1,0,0,1,0,0);t.globalAlpha=1;t.globalCompositeOperation='source-over';t.clearRect(0,0,w,H);t.drawImage(a,d*1.05,d*.95);t.globalCompositeOperation='source-out';t.drawImage(a,0,0);t.globalCompositeOperation='source-in';t.fillStyle=o.rim||'#ffcf73';t.fillRect(0,0,w,H);t.globalCompositeOperation='source-over';
 g.globalAlpha=o.ra??.8;g.drawImage(b,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
// 幾乎不動的東西：線抖動的時候（一秒五次）才重畫一次
export function held(k,px,x,y,w,h,tag,f0,dy=0){const f=()=>vol(LP.q?0:2,f0);const c=cv('h'+k,Math.ceil(w*px),Math.ceil(h*px));if(c.tag!==tag){c.tag=tag;const g=c.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(px,0,0,px,-x*px,-y*px);use(g,f)}D.g.drawImage(c,x,y+dy,c.width/px,c.height/px)}
export const layer=(k,w,h)=>cv(k,w,h);

