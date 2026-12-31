// 木刻年畫的刀和墨：粗細不一的墨線、套色錯位、刻刀排線
export const TAU=Math.PI*2,PI=Math.PI;
export const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export const eo=t=>1-(1-cl(t))**3,ei=t=>cl(t)**2.4,back=t=>{t=cl(t);return 1+2.7*(t-1)**3+1.7*(t-1)**2},elas=t=>{t=cl(t);return t===0?0:t===1?1:2**(-9*t)*Math.sin((t*8-.75)*TAU/3)+1};
export const INK='#1e1411',PAPER='#f6e7c8',RED='#d2301d',GOLD='#eda92a',TEAL='#1f7f76',PINK='#ec8577',NAVY='#27365f',CREAM='#fff6e0';
export const F1='Carve,"Noto Serif TC","PingFang TC",serif',F2='CarveB,"Noto Sans TC","PingFang TC",sans-serif',FK='Kai,"LXGW WenKai TC","PingFang TC","Noto Sans TC",sans-serif';
export const D={g:null,q:1,v:0};
// ---- 立體：光從左上前方來。D.v 0 不做、1 人（大塊才做）、2 事先印好的圖（小塊也做）----
export const vol=(v,f)=>{const o=D.v;D.v=v;f(D.g);D.v=o};
// 現在畫的座標系裡，光在哪個方向（東西轉了、鏡射了，光還是從同一邊來）
export const lightAt=()=>{const T=D.g.getTransform(),s=T.a*T.d-T.b*T.c<0?-1:1,x=(T.d*-.62-T.c*-.78)*s,y=(-T.b*-.62+T.a*-.78)*s,l=Math.hypot(x,y)||1;return[x/l,y/l]};
const pa=(g,q,x,y)=>{g.moveTo(q[0][0]+x,q[0][1]+y);for(let i=1;i<q.length;i++)g.lineTo(q[i][0]+x,q[i][1]+y);g.closePath()};
// 一塊形狀做成鼓起來的：受光面、背光面、刀刻的影子邊、反光。k<0＝凹下去
export function puff(q,k=1,sk=0){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of q){if(p[0]<a)a=p[0];if(p[0]>b)b=p[0];if(p[1]<c)c=p[1];if(p[1]>d)d=p[1]}const w=b-a,h=d-c,s=Math.min(w,h),lim=D.v>1?9:21;if(s<lim||w>390||h>620)return;const g=D.g,[lx0,ly0]=lightAt(),sg=k<0?-1:1,lx=lx0*sg,ly=ly0*sg,K=Math.abs(k),cx=(a+b)/2,cy=(c+d)/2,e=Math.abs(lx)*w/2+Math.abs(ly)*h/2,m=Math.max(1.6,Math.min(s*.17,20));
 g.save();g.beginPath();pa(g,q,0,0);g.clip();const G=g.createLinearGradient(cx+lx*e,cy+ly*e,cx-lx*e,cy-ly*e);G.addColorStop(0,`rgba(255,240,200,${.40*K})`);G.addColorStop(.34,`rgba(255,230,180,${.08*K})`);G.addColorStop(.5,'rgba(110,20,40,0)');G.addColorStop(1,sk?`rgba(150,42,40,${.52*K})`:`rgba(74,8,40,${.46*K})`);g.fillStyle=G;g.fillRect(a-1,c-1,w+2,h+2);
 const cr=(o,col)=>{g.beginPath();pa(g,q,0,0);pa(g,q,lx*o,ly*o);g.fillStyle=col;g.fill('evenodd')};
 cr(m,sk?`rgba(142,40,40,${.30*K})`:`rgba(80,10,40,${.27*K})`);if(s>40){cr(m*.3,`rgba(255,176,120,${.30*K})`)}cr(-m*.42,`rgba(255,250,226,${.34*K})`);g.restore()}
// 圓柱（手臂、筷子、瓶子）：從 a 到 b，半徑 r，回傳橫切的漸層
export function tube(ax,ay,bx,by,r,k=1){const[lx,ly]=lightAt(),L=Math.hypot(bx-ax,by-ay)||1;let nx=-(by-ay)/L,ny=(bx-ax)/L,f=nx*lx+ny*ly;if(f<0){nx=-nx;ny=-ny;f=-f}const G=D.g.createLinearGradient(ax+nx*r,ay+ny*r,ax-nx*r,ay-ny*r),hi=.18+.3*f,lo=.30+.24*f;G.addColorStop(0,`rgba(255,240,205,${hi*.55*k})`);G.addColorStop(.2,`rgba(255,246,214,${hi*k})`);G.addColorStop(.42,'rgba(255,236,190,0)');G.addColorStop(.56,'rgba(90,14,40,0)');G.addColorStop(.86,`rgba(74,8,40,${lo*k*1.25})`);G.addColorStop(.93,`rgba(82,14,44,${lo*k*.95})`);G.addColorStop(1,`rgba(170,60,60,${lo*k*.7})`);return G}
// 軟軟的一團影子／亮光
export const blob=(x,y,a,b,c,r=0)=>{const g=D.g;g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(1,b/a);const q=g.createRadialGradient(0,0,0,0,0,a);q.addColorStop(0,c);q.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.beginPath();g.arc(0,0,a,0,TAU);g.fill();g.restore()};
const R=new Float32Array(1024);{let s=7;for(let i=0;i<1024;i++){s=(s*16807)%2147483647;R[i]=s/2147483647*2-1}}
let sd=0,cn=0;export const boil=t=>{sd=((t*5|0)%4)*211;cn=0};export const seedAt=n=>{cn=n};
export const use=(g,f)=>{const o=D.g;D.g=g;f(g);D.g=o};
export const at=(x,y,r,s,f)=>{const g=D.g;g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1&&s!=null)Array.isArray(s)?g.scale(s[0],s[1]):g.scale(s,s);f(g);g.restore()};
export const alpha=(a,f)=>{if(a<=.004)return;const g=D.g,o=g.globalAlpha;g.globalAlpha=o*cl(a);f(g);g.globalAlpha=o};
const hx=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),MC=new Map();
export const mc=(a,b,t)=>{t=Math.round(cl(t)*24)/24;if(!t)return a;const k=a+b+t;let v=MC.get(k);if(!v){const A=hx(a),B=hx(b);v='#'+A.map((x,i)=>Math.round(mix(x,B[i],t)).toString(16).padStart(2,'0')).join('');MC.set(k,v)}return v};
// 曲線取樣：通過每一點
export function smp(p,close,st=7){const o=[],n=p.length,m=close?n:n-1;for(let i=0;i<m;i++){const b=p[i],c=p[(i+1)%n],a=close?p[(i-1+n)%n]:p[Math.max(0,i-1)],d=close?p[(i+2)%n]:p[Math.min(n-1,i+2)],L=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.max(2,Math.min(9,Math.round(L/st)));for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(3*b[0]-a[0]-3*c[0]+d[0])*t3),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(3*b[1]-a[1]-3*c[1]+d[1])*t3)])}}if(!close)o.push(p[n-1]);return o}
// 直邊取樣（角保留）
export function pol(p,st=26){const o=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],k=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let j=0;j<k;j++)o.push([mix(a[0],b[0],j/k),mix(a[1],b[1],j/k)])}return o}
export const path=q=>{const g=D.g;g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)g.lineTo(q[i][0],q[i][1]);g.closePath()};
export const fill=(q,c,dx=0,dy=0)=>{const g=D.g;g.beginPath();g.moveTo(q[0][0]+dx,q[0][1]+dy);for(let i=1;i<q.length;i++)g.lineTo(q[i][0]+dx,q[i][1]+dy);g.closePath();g.fillStyle=c;g.fill()};
// 外框：右下粗、左上細，邊緣帶刀痕
export function rim(q,lw,c=INK,j=.35){const n=q.length;if(n<3)return;const g=D.g,O=[],I=[];const c0=cn++;for(let i=0;i<n;i++){const a=q[(i-1+n)%n],b=q[(i+1)%n];let dx=b[0]-a[0],dy=b[1]-a[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const nx=dy,ny=-dx,k=nx*.5+ny*.86,w=lw*(.62+.62*Math.abs(k)*(k>0?1.15:.35))*(1+.16*R[(i*13+c0*37+sd)&1023])/2,e=j*R[(i*7+c0*53+sd+99)&1023];O.push(q[i][0]+nx*(w+e),q[i][1]+ny*(w+e));I.push(q[i][0]-nx*(w-e),q[i][1]-ny*(w-e))}
 g.beginPath();g.moveTo(O[0],O[1]);for(let i=1;i<n;i++)g.lineTo(O[i*2],O[i*2+1]);g.closePath();g.moveTo(I[0],I[1]);for(let i=1;i<n;i++)g.lineTo(I[i*2],I[i*2+1]);g.closePath();g.fillStyle=c;g.fill('evenodd')}
export const area=q=>{let s=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];s+=a[0]*b[1]-b[0]*a[1]}return s};
// 一塊色＋墨框（顏色故意印歪一點點）
export function shp(p,c,lw=3,o={}){let q=o.raw?p:o.pol?pol(p,o.st):smp(p,1,o.st);if(area(q)>0)q=[...q].reverse();if(c)fill(q,c,o.mx??1.1,o.my??.8);if(o.in){const g=D.g;g.save();path(q);g.clip();o.in(g);g.restore()}if(D.v&&c&&o.v!==0)puff(q,o.v||1);if(lw)rim(q,lw,o.c||INK,o.j);return q}
// 一刀：兩頭尖
export function cut(p,w=3,c=INK,a=.1,b=.1,o={}){const q=o.raw?p:p.length>2?smp(p,0,o.st):pol2(p[0],p[1]),n=q.length,g=D.g,A=[],B=[],c0=cn++;for(let i=0;i<n;i++){const u=q[Math.max(0,i-1)],v=q[Math.min(n-1,i+1)];let dx=v[0]-u[0],dy=v[1]-u[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const t=i/(n-1),s=Math.min(1,Math.sin(PI*(t*.86+.07))**.7*1.12),W=w*mix(t<.5?a:b,1,s)*(1+.14*R[(i*11+c0*29+sd)&1023])/2;A.push([q[i][0]-dy*W,q[i][1]+dx*W]);B.push([q[i][0]+dy*W,q[i][1]-dx*W])}
 g.beginPath();g.moveTo(A[0][0],A[0][1]);for(let i=1;i<n;i++)g.lineTo(A[i][0],A[i][1]);for(let i=n;i--;)g.lineTo(B[i][0],B[i][1]);g.closePath();g.fillStyle=c;g.fill()}
const pol2=(a,b)=>{const k=Math.max(3,Math.min(9,Math.hypot(b[0]-a[0],b[1]-a[1])/9|0)),o=[];for(let i=0;i<=k;i++)o.push([mix(a[0],b[0],i/k),mix(a[1],b[1],i/k)]);return o};
export const elp=(x,y,a,b=a,r=0,n=10)=>{const o=[],c=Math.cos(r),s=Math.sin(r);for(let i=0;i<n;i++){const t=i/n*TAU,u=Math.cos(t)*a,v=Math.sin(t)*b;o.push([x+u*c-v*s,y+u*s+v*c])}return o};
export const dot=(x,y,a,b,c)=>{const g=D.g;g.beginPath();g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),0,0,TAU);g.fillStyle=c;g.fill()};
export const clip=(q,f)=>{const g=D.g;g.save();path(q);g.clip();f(g);g.restore()};
export const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
// 排線：一組平行刀痕
export function hat(x,y,n,gx,gy,len,ang,w=2.2,c=INK,bend=0){const dx=Math.cos(ang),dy=Math.sin(ang);for(let i=0;i<n;i++){const X=x+gx*i,Y=y+gy*i,l=len*(1-.45*Math.abs(i/(n-1||1)-.45)+.1*R[(i*17+n)&1023]);cut([[X,Y],[X+dx*l*.5-dy*bend,Y+dy*l*.5+dx*bend],[X+dx*l,Y+dy*l]],w,c,1,0)}}
// 祥雲卷
export function curl(x,y,r,dir=1,w=2.6,c=INK,a0=0,turn=1.6){const p=[];for(let i=0;i<=14;i++){const t=i/14,a=a0+dir*t*TAU*turn,k=r*(1-t*.86);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k])}cut(p,w,c,.5,.3)}
export const FT={};
export function tx(s,x,y,z,o={}){const g=D.g;g.save();g.translate(x,y);if(o.r)g.rotate(o.r);if(o.sx)g.scale(o.sx,o.sy||1);g.font=`${z}px ${o.f||F2}`;g.textAlign=o.al||'center';g.textBaseline=o.bl||'middle';g.lineJoin='round';g.miterLimit=2;const dy=o.bl?0:z*.04;if(o.s){g.strokeStyle=o.s;g.lineWidth=o.sw||z*.2;g.strokeText(s,0,dy)}if(o.s2){g.strokeStyle=o.s2;g.lineWidth=(o.sw2||z*.1);g.strokeText(s,0,dy)}g.fillStyle=o.c||INK;g.fillText(s,0,dy);g.restore()}
export const tw=(s,z,f)=>{const g=D.g;g.font=`${z}px ${f||F2}`;return g.measureText(s).width};
const WC=new Map(),NOHEAD='，。！？、～」…──：；）!?,.',SEG=(()=>{try{return new Intl.Segmenter('zh-Hant',{granularity:'word'})}catch(e){return null}})();
export function wrap(s,z,mw,f){const key=s+z+'|'+mw+f;let r=WC.get(key);if(r)return r;r=[];for(const q of s.split('\n'))r.push(...wrap1(q,z,mw,f));if(WC.size>600)WC.clear();WC.set(key,r);return r}
// 換行：先算最少幾行，再讓每行差不多長，優先斷在標點後面，不切斷詞
function wrap1(s,z,mw,f){if(!s)return[];if(tw(s,z,f)<=mw)return[s];const C=[...s],n=C.length,ok=[1],bad=new Set();let L=1,l='';for(const ch of C){if(tw(l+ch,z,f)>mw&&!NOHEAD.includes(ch)){L++;l=ch}else l+=ch}
 if(SEG){let k=0;for(const w of SEG.segment(s)){const m=[...w.segment].length;for(let i=1;i<m;i++)bad.add(k+i);k+=m}}
 const W=(a,b)=>tw(C.slice(a,b).join(''),z,f),avg=tw(s,z,f)/L,INF=1e9;const go=(a,k)=>{if(k===1){const w=W(a,n);return w>mw+z*.6?[INF]:[((w-avg)/mw)**2*2,n]}let best=[INF];for(let b=a+1;b<=n-k+1;b++){if(NOHEAD.includes(C[b]))continue;const w=W(a,b);if(w>mw+(NOHEAD.includes(C[b-1])?z*.6:0))break;const m=C.slice(a,b).join('').length;const c=((w-avg)/mw)**2*2+(NOHEAD.includes(C[b-1])?0:.1)+(bad.has(b)?.35:0)+(m<3?.3:0);if(c>=best[0])continue;const r=memo(b,k-1);if(c+r[0]<best[0])best=[c+r[0],b,...r.slice(1)]}return best};
 const M={},memo=(a,k)=>M[a+','+k]??(M[a+','+k]=go(a,k));let r=memo(0,L);if(r[0]>=INF)r=memo(0,L+1);if(r[0]>=INF){const o=[];let l='';for(const ch of C){if(tw(l+ch,z,f)>mw&&!NOHEAD.includes(ch)){o.push(l);l=ch}else l+=ch}if(l)o.push(l);return o}
 const o=[];let a=0;for(const b of r.slice(1)){o.push(C.slice(a,b).join(''));a=b}return o}
// 放射刀痕（漫畫集中線）
export function rays(x,y,r0,r1,n,w,c,jit=.4,ph=0){const g=D.g;g.fillStyle=c;const c0=cn++;for(let i=0;i<n;i++){const a=ph+(i+.5*jit*R[(i*19+c0+sd)&1023])/n*TAU,q=r0*(1+jit*.5*R[(i*31+c0*3+sd)&1023]),k=w*(1+.5*R[(i*23+sd)&1023]);g.beginPath();g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);g.lineTo(x+Math.cos(a-k)*r1,y+Math.sin(a-k)*r1);g.lineTo(x+Math.cos(a+k)*r1,y+Math.sin(a+k)*r1);g.closePath();g.fill()}}
export function burst(x,y,r,n,c,lw=3,k=.62,ph=0,col=INK){const p=[];for(let i=0;i<n*2;i++){const a=ph+i*PI/n,q=r*(i%2?k:1+.13*R[(i*41+sd)&1023]);p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}return shp(p,c,lw,{pol:1,st:999,c:col})}
export const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
