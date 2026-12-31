// 字卡：每個人講出來的話，紙不一樣
import {D,INK,RED,GOLD,TEAL,CREAM,NAVY,PAPER,PI,TAU,shp,cut,box,elp,dot,tx,F1,F2,FK,mkc,use,seedAt,mc,pol,curl,cl,at,fill,clip,puff,vol} from './ink.js';
const Z=120,PAD=16,cache=new Map();
export const wid=s=>s.length<2?1:.26+.74*s.length;
const ST={
 gu:{f:F1,bg:'#d8391f',ed:'#8f1a10',c:INK,deco(w,r){for(let i=0;i<16*w/Z;i++){const x=r()*w,y=r()*Z;at(x,y,r()*3,1,()=>fill([[-4*r()-2,-2],[3,-3],[4,3*r()+1],[-2,4]],GOLD))}}},
 bo:{f:F1,bg:'#fbf3dd',ed:'#b9a67c',c:INK,deco(w){const n=Math.round(w/Z)||1;for(let i=0;i<n;i++){const x=i*w/n,k=w/n;cut([[x+8,8],[x+k-8,Z-8]],1.6,'#d8705a',.8,.8);cut([[x+k-8,8],[x+8,Z-8]],1.6,'#d8705a',.8,.8);cut([[x+k/2,6],[x+k/2,Z-6]],1.6,'#d8705a',.8,.8);cut([[x+6,Z/2],[x+k-6,Z/2]],1.6,'#d8705a',.8,.8)}}},
 shen:{f:F2,bg:'#f2c24c',ed:'#9c6a14',c:'#5a1420',deco(w){D.g.strokeStyle='#b0301f';D.g.lineWidth=3;D.g.strokeRect(8,8,w-16,Z-16);D.g.lineWidth=1.4;D.g.strokeRect(13,13,w-26,Z-26);for(const[x,y]of[[13,13],[w-13,13],[13,Z-13],[w-13,Z-13]])dot(x,y,6,6,'#b0301f')}},
 duo:{f:F2,bg:'#3f9fb5',ed:'#1f5a6c',c:CREAM,alt:['#e0563a','#3f9fb5','#f0a63a','#5aa055','#c5628f'],alte:['#8f2a18','#1f5a6c','#a8660f','#2f6a34','#7f3258'],d3:1,deco(w){D.g.strokeStyle='#ffffff77';D.g.lineWidth=4;D.g.strokeRect(9,9,w-18,Z-18)}},
 po:{f:F1,bg:'#f4b8a8',ed:'#a8473f',c:'#7a1420',deco(w){tx('囍',w/2,Z/2,104,{c:'#ffffff48',f:F2})}},
 san:{f:F2,bg:'#2f62a8',ed:'#152f58',c:'#f4fbff',deco(w,r){for(let y=4;y<Z;y+=9){D.g.fillStyle='#ffffff16';D.g.fillRect(0,y,w,3)}for(let i=0;i<5;i++){D.g.fillStyle=['#7fe0d0','#ff8f8f','#ffffff'][i%3]+'55';D.g.fillRect(r()*w,r()*Z,18+r()*20,7)}}},
 ma:{f:FK,bg:'#fbe58a',ed:'#c9a53a',c:'#4a3524',deco(w){for(let i=1;i<4;i++)cut([[8,i*30],[w-8,i*30]],1.5,'#e0c25a',.8,.8);fill([[w/2-18,-3],[w/2+18,-3],[w/2+17,12],[w/2-17,12]],'#ffffff88')}},
 me:{f:F2,bg:'#fff6e0',ed:'#c98a1c',c:'#b3201a',deco(){}},
 win:{f:F2,bg:'#ffd84a',ed:'#b06a10',c:'#b3201a',deco(w){for(let i=0;i<9;i++)at(w/2,Z/2,i/9*TAU,1,()=>fill([[0,0],[90,-9],[90,9]],'#ffe98a'))}},
 mark:{f:F2,bg:'#c8241a',ed:'#6a0f0a',c:'#fff6e0',deco(){}},
 fart:{f:F1,bg:'#c3c75a',ed:'#6a7020',c:'#3f3f0e',deco(w){for(const[x,y,k]of[[22,96,17],[98,24,15],[96,98,11]])curl(x,y,k,1,4,'#8f9632',x,1.3)}},
 off:{f:F2,bg:'#d9d0bd',ed:'#8f8672',c:'#4a4038',deco(){}},
};
ST.all=ST.gu;ST.jie=ST.shen;ST.box={f:F2,bg:'#12233f',ed:'#0a1426',c:'#7fe0d0',deco(w){D.g.setLineDash([12,8]);D.g.strokeStyle='#7fe0d0';D.g.lineWidth=5;D.g.strokeRect(14,14,w-28,Z-28);D.g.setLineDash([])}};
function make(s,st,v,hi=1){const S=ST[st]||ST.gu,w=Z*wid(s),c=mkc((w+PAD*2)*1.15*hi,(Z+PAD*2+18)*1.15*hi);let q=v*97+s.charCodeAt(0);const r=()=>(q=(q*16807+11)%2147483647)/2147483647;use(c.getContext('2d'),g=>{g.scale(1.15*hi,1.15*hi);g.translate(PAD,PAD);seedAt(v*31+7);const bg=S.alt?S.alt[v%5]:S.bg,ed=S.alt?S.alte[v%5]:S.ed,j=()=>(r()-.5)*5;
  const B=[[0+j(),0+j()],[w*.5+j(),j()*.6],[w+j(),0+j()],[w+j()*.6,Z*.5],[w+j(),Z+j()],[w*.5,Z+j()*.6],[0+j(),Z+j()],[j()*.6,Z*.5]];
  const sd=B.map(p=>[p[0],p[1]+15]);shp(sd,mc(ed,'#1a0508',.35),5,{pol:1,in(){fill(B.map(p=>[p[0],p[1]+10]),ed);for(let i=0;i<w/16;i++)cut([[i*16+j(),Z+2],[i*16+3+j(),Z+17]],1.8,mc(ed,'#1a0508',.5),.4,.2);cut([[2,Z+5],[w*.5,Z+6],[w-2,Z+5]],2.4,mc(ed,'#fff0c8',.5),.2,.2)}});
  shp(B,bg,5,{pol:1,in(){S.deco(w,r);vol(2,()=>{const g=D.g,q=g.createLinearGradient(0,0,w*.5+Z*.3,Z*1.1);q.addColorStop(0,'rgba(255,250,225,.42)');q.addColorStop(.42,'rgba(255,250,225,0)');q.addColorStop(1,'rgba(70,6,30,.26)');g.fillStyle=q;g.fillRect(-9,-9,w+18,Z+18)});cut([[4,5],[w*.5,3.4],[w-6,5]],4.4,'#fff8e0b0',.2,.2);cut([[4.6,6],[3.6,Z*.5],[5,Z-8]],3.6,'#fff8e080',.2,.3);cut([[w-4,8],[w-3.4,Z*.5],[w-4,Z-4]],4.4,'#4a081e48',.3,.2);cut([[7,Z-3.6],[w*.5,Z-3],[w-4,Z-4]],4.4,'#4a081e50',.2,.2)}});
  if(s!=='□'){const z=S.f===FK?98:94;for(let i=0;i<s.length;i++){const x=s.length<2?w/2:w*(i+.5+.13/s.length)/(s.length+.2);const k=z*(s.length>1?.94:1),lt=/^#[f-f][0-9a-f]/i.test(S.c);tx(s[i],x+1.9,Z/2+4.4,k,{f:S.f,c:lt?'#00000066':'#ffffff70'});tx(s[i],x-.9,Z/2+.9,k,{f:S.f,c:lt?'#ffffff40':'#00000038'});tx(s[i],x,Z/2+2,k,{f:S.f,c:S.c})}}});c._w=w;c._h=hi;return c}
export function face(s,st,v=0,hi=1){const k=st+'|'+s+'|'+(v%5)+(hi>1?'H':'');let c=cache.get(k);if(!c){if(cache.size>220)cache.clear();c=make(s,st,v%5,hi);cache.set(k,c)}return c}
let S_=null;const SH=()=>{if(S_)return S_;S_=mkc(64,64);const g=S_.getContext('2d');for(let i=0;i<9;i++){const k=i*1.7;g.fillStyle=`rgba(18,2,8,${.05+.02*i})`;g.beginPath();g.moveTo(3+k+5,3+k);g.lineTo(61-k-5,3+k);g.quadraticCurveTo(61-k,3+k,61-k,8+k);g.lineTo(61-k,56-k);g.quadraticCurveTo(61-k,61-k,56-k,61-k);g.lineTo(8+k,61-k);g.quadraticCurveTo(3+k,61-k,3+k,56-k);g.lineTo(3+k,8+k);g.quadraticCurveTo(3+k,3+k,8+k,3+k);g.fill()}return S_};
export const clearTiles=()=>cache.clear();
// 畫一張：x,y 中心，z 高
export function tile(s,st,x,y,z,o={}){const c=face(s,s==='□'?'box':st,o.v||0,z>130?3:1),k=z/Z,g=D.g;g.save();g.translate(x,y);if(o.r)g.rotate(o.r);if(o.sx)g.scale(o.sx,o.sy||1);if(o.sh!==0){const w=c._w*k,l=o.lift||0,G=SH();g.globalAlpha*=.62;g.drawImage(G,-w*.5-z*.10+l*.5+z*.07,-z*.34+l*1.3+z*.16,w+z*.24,z*1.12);g.globalAlpha/=.62}g.drawImage(c,(-c._w/2-PAD)*k,(-Z/2-PAD)*k,c.width/1.15/c._h*k,c.height/1.15/c._h*k);g.restore()}
