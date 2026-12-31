// 真人動作：CMU 動作捕捉的上半身，轉成這個遊戲的座標（頭在 0,0，肩膀 y≈140，桌緣 y≈263，桌面上約 285~305）
import {cl,mix,sm} from './ink.js';
const C={};let FPS=15,K=26;export const TB=263;
export async function loadMo(){const j=await(await fetch('a/mo.json')).json();FPS=j.fps;for(const n in j.c){const q=j.c[n],b=atob(q.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);C[n]={n:q.n,l:q.l,d:new Int16Array(u.buffer)}}}
export const has=n=>!!C[n];export const len=n=>C[n]?(C[n].n-1)/FPS:1;
const at_=(c,f,o)=>{f=cl(f,0,c.n-1.001);const i=f|0,k=f-i;for(let j=0;j<K;j++)o[j]=(c.d[i*K+j]*(1-k)+c.d[(i+1)*K+j]*k)/100;return o};
const X=new Float32Array(K),Y=new Float32Array(K);
// 取某一刻的原始資料；會循環的，頭尾用 .5 秒接起來
export function raw(n,t,out=new Float32Array(K)){const c=C[n];if(!c)return out.fill(0);const T=(c.n-1)/FPS;if(!c.l)return at_(c,t*FPS,out);const B=Math.min(.55,T*.25),P=T-B;t=((t%P)+P)%P;at_(c,t*FPS,out);if(t<B){at_(c,(P+t)*FPS,X);const k=sm(t/B);for(let j=0;j<K;j++)out[j]=X[j]*(1-k)+out[j]*k}return out}
const soft=(x,a,b,k)=>{const s=Math.sign(x),v=Math.abs(x);return v<a?x:s*(a+(b-a)*(1-Math.exp(-(v-a)/k)))};
// 轉成手臂座標。o：amp 手勢大小、S 肩寬、y0 低於這裡就放到桌上、pitch 頭低多少算多少
export function rig(r,o={}){const S=o.S||118,A=o.amp??1,U=7,out={a:[],sh:[cl(-r[18]*5,-26,12),cl(-r[19]*5,-26,12)]};
 for(const i of[0,1]){const b=i*9,s=i?1:-1,ex=r[b],ey=r[b+1],ez=r[b+2],wx=r[b+3]*A,wy=r[b+4],wz=r[b+5],fx=r[b+6],fy=r[b+7],fz=r[b+8];const wl=cl((-10-wy)/34),low=sm(wl);
  let y=wy>-12?140-wy*U*(wy>0?.82:1):224+(o.rest??74)*(1-Math.exp((wy+12)/15)),x=s*(S-15)+wx*U*mix(1,.3,low)-s*low*34;x=soft(x,140,o.xm||188,90);
  const Ey=140-ey*U,Ex=soft(s*(S-15)+ex*U,165,214,70),on=y>TB+4;
  out.a.push({x,y,ex:on?mix(Ex,s*(S+26),low):Ex,ey:on?Math.min(Ey,244):Math.min(Ey,252),z:cl(1+wz/60*.2,.92,1.22),dir:Math.hypot(fx,fy)>9?Math.atan2(fx,fy)*1:null,fl:Math.hypot(fx,fy)/30,h:wy,on,low})}
 out.lean=cl(r[20]*.022,-.4,.4);out.lz=cl(r[21]/30,-1,1);out.tw=cl(r[22]/30*.5,-.35,.35);out.hy=cl(r[23]/30*.62,-.52,.52);out.hp=cl(r[24]/30*(o.pitch??.55),-.42,.5);out.hr=cl(r[25]/30*.7,-.34,.34);return out}
export const clip=(n,t,o)=>rig(raw(n,t),o);
// 兩隻手直接指定位置（拿東西、碰東西）；手肘自動擺在身側
export const reach=(a,i,x,y,k=1,o={})=>{const s=i?1:-1,S=o.S||118,on=y>TB+4,ex=o.ex??(on?s*(S+24):s*(S+mix(46,14,cl((y-40)/200)))),ey=o.ey??(on?242:cl(y+96,206,262)),q=a[i]||{x,y,ex,ey};a[i]={...q,x:mix(q.x,x,k),y:mix(q.y,y,k),ex:mix(q.ex??ex,ex,k),ey:mix(q.ey??ey,ey,k),z:mix(q.z||1,o.z||1,k),dir:k>.5?(o.dir??null):q.dir,on:mix(q.y,y,k)>TB+4,...(k>.4&&o.pose?{pose:o.pose}:{}),...(o.under&&k>=(o.g??.5)?{under:o.under}:{}),...(o.over&&k>=(o.g??.5)?{over:o.over}:{}),wrist:o.wrist};return a};
// 關鍵格：[[秒,{值}],...]，中間平滑接過去
export const key=(t,L,ez=sm)=>{if(t<=L[0][0])return{...L[0][1]};for(let i=1;i<L.length;i++)if(t<L[i][0]){const A=L[i-1],B=L[i],k=ez((t-A[0])/(B[0]-A[0])),o={};for(const q in{...A[1],...B[1]}){const a=A[1][q]??B[1][q],b=B[1][q]??a;o[q]=typeof a==='number'?mix(a,b,k):k<.5?a:b}return o}return{...L.at(-1)[1]}};
export const pul=(t,a,b,r=.18)=>sm(cl((t-a)/r))*sm(cl((b-t)/r));
