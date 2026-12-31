// 手：手腕在 (0,0)，手指朝上（-y）。先畫整隻墨色外框，再填膚色，手指之間不會露線
import {D,INK,cut,mc,dot,at,shp,elp} from './ink.js';
const cap=(L,c,e,dx=0,dy=0)=>{const g=D.g;g.strokeStyle=c;g.lineCap=g.lineJoin='round';for(const f of L){g.beginPath();g.moveTo(f[0]+dx,f[1]+dy);for(let i=2;i<f.length-1;i+=2)g.lineTo(f[i]+dx,f[i+1]+dy);g.lineWidth=f[f.length-1]+e;g.stroke()}};
// 每種手勢：q 膚色骨架、l 摺線、n 指甲[x,y,角度]
const P={
 open:{q:[[0,-2,0,-16,20],[-5,-18,5,-18,22],[-10,-22,-14,-42,8],[-3.5,-24,-5,-48,8.4],[3.5,-24,5,-47,8.2],[10,-22,14,-40,7.4],[-9,-10,-20,-22,-23,-29,8.4]],l:[[[-7,-26],[-8,-33]],[[0,-27],[0,-36]],[[7,-26],[8.5,-33]],[[-9,-15],[-3,-11],[6,-12]]],n:[[-14.5,-42],[-5,-48],[5,-47],[14,-40],[-23,-29]]},
 point:{q:[[0,-2,0,-15,20],[-3,-19,6,-18,21],[-7,-22,-9,-51,8.8],[1,-22,1,-29,9],[8,-21,8,-27,8.6],[13,-17,13,-22,7.4],[-9,-10,-14,-20,-3,-24,8.4]],l:[[[-2,-26],[5,-26]],[[4.6,-30],[4.6,-21]],[[10.8,-27],[10.8,-19]],[[-13,-20],[-4,-20.5]]],n:[[-9,-51]]},
 fist:{q:[[0,-2,0,-14,20],[-6,-19,7,-19,22],[-8,-24,-8,-29,8.6],[-1,-25,-1,-31,8.8],[6,-24,6,-30,8.6],[12,-21,12,-26,7.6],[-10,-10,-13,-19,2,-20,8.6]],l:[[[-4.5,-31],[-4.5,-22]],[[2.6,-32],[2.6,-23]],[[9,-30],[9,-20]],[[-11,-15],[3,-15.5]]]},
 pinch:{q:[[0,-2,0,-15,20],[-2,-19,7,-18,20],[-7,-22,-13,-33,-9,-42,8.4],[-9,-10,-17,-22,-13,-37,8.2],[2,-22,4,-41,8.2],[8,-21,12,-38,7.8],[13,-17,19,-31,7]],l:[[[4.6,-24],[7,-32]],[[-1.5,-24],[-1,-31]],[[10.5,-21],[14,-28]]],n:[[-9,-42],[-13,-37]]},
 grip:{q:[[0,-2,0,-15,20],[-4,-19,7,-19,22],[-9,-22,-9,-28,6,-29,8.6],[-8,-16,8,-21,8.4],[-10,-10,-15,-22,-11,-32,8.4]],l:[[[-6,-24.5],[9,-25]],[[-6,-19],[10,-19]]]},
 flat:{q:[[0,-2,0,-14,17],[0,-18,4,-24,18],[3,-26,10,-48,9],[9,-24,17,-44,8],[-4,-24,0,-47,8],[-8,-12,-14,-24,-10,-33,7.6]],l:[[[1,-28],[4,-38]],[[8,-26],[13,-38]]],n:[[10,-48],[17,-44],[0,-47]]},
 mouth:{q:[[0,-2,2,-14,17],[1,-19,10,-22,17],[8,-27,30,-31,8.2],[10,-21,33,-23,8.2],[9,-15,30,-15.5,7.8],[6,-10,25,-9,7],[-3,-22,4,-34,8,-38,7.8]],l:[[[13,-27],[28,-27.4]],[[13,-18.6],[29,-19.2]],[[11,-12.6],[25,-12]]],n:[[33,-23]]},
};
export const HANDS=Object.keys(P);
export function hand(k,sk,s=1,o={}){const h=P[k]||P.open;at(0,0,0,[s*(o.m?-1:1),s],()=>{cap(h.q,INK,6.6);cap(h.q,sk,0,.5,.4);if(o.nail)for(const n of h.n||[])at(n[0],n[1],n[0]*.02,1,()=>{shp(elp(0,-1.5,2.7,3.6,0,7),o.nail,1.3)});for(const l of h.l)cut(l,2,INK,.7,.1)})}
// 手臂：肩膀→手肘（往下撐在身側）→手。手掌順著前臂，最多偏 30 度
export function arm(sx,sy,hx,hy,o){const ex=o.ex,ey=o.ey,g=D.g,w=o.w||32,L=Math.hypot(hx-ex,hy-ey)||1,ca=(hx-ex)/L,sa=(hy-ey)/L,wl=o.wl??17,X=hx-ca*wl*0,Y=hy-sa*wl*0,cu=o.cuff??.86,qx=mx(ex,X,cu),qy=mx(ey,Y,cu),hs=o.hs||1,ww=21*hs;
 const wr=Math.max(-.52,Math.min(.52,o.wrist||0)),ha=Math.atan2(sa,ca)+Math.PI/2+wr;
 const up=(c,e,dx=0,dy=0)=>{g.strokeStyle=g.fillStyle=c;g.lineCap='round';g.beginPath();g.moveTo(sx+dx,sy+dy);g.lineTo(ex+dx,ey+dy);g.lineWidth=w+e;g.stroke()};
 const fo=(c,e,dx=0,dy=0)=>{const a=w*.5+e/2,b=w*.41+e/2;g.fillStyle=c;g.beginPath();g.arc(ex+dx,ey+dy,a,0,7);g.fill();g.beginPath();g.moveTo(ex-sa*a+dx,ey+ca*a+dy);g.lineTo(qx-sa*b+ca*e/2+dx,qy+ca*b+sa*e/2+dy);g.lineTo(qx+sa*b+ca*e/2+dx,qy-ca*b+sa*e/2+dy);g.lineTo(ex+sa*a+dx,ey-ca*a+dy);g.closePath();g.fill()};
 const wrist=()=>{g.lineCap='butt';for(const[c,e,d]of[[INK,6.6,0],[o.sk,0,.5]]){g.beginPath();g.moveTo(mx(ex,X,Math.max(.05,cu-.12))+d,mx(ey,Y,Math.max(.05,cu-.12))+d);g.lineTo(X+ca*2+d,Y+sa*2+d);g.strokeStyle=c;g.lineWidth=ww+e;g.stroke()}};
 const H=()=>o.pose==='none'?0:at(X,Y,ha,1,()=>{o.under&&o.under(hs);hand(o.pose||'open',o.sk,hs,{m:o.m,nail:o.nail});o.over&&o.over(hs)});
 up(INK,7);up(o.c,0,.8,.6);
 for(let i=0;i<3;i++){const t=.25+i*.2,px=mx(sx,ex,t),py=mx(sy,ey,t),d=o.sd||1;cut([[px+d*w*.42,py],[px+d*w*.12,py+3]],3,o.c2||INK,1,0)}
 wrist();H();fo(INK,7);fo(o.c,0,.8,.6);
 for(let i=0;i<4;i++){const t=.1+i*.17,px=mx(ex,qx,t),py=mx(ey,qy,t);cut([[px-sa*w*.4,py+ca*w*.4],[px-sa*w*.1+ca*3,py+ca*w*.1+sa*3],[px+sa*w*.12,py-ca*w*.12]],2.6,o.c2||INK,1,0)}
 if(o.trim){const k=w*.47;g.lineCap='butt';for(const[c,l]of[[INK,16],[o.trim,9.5]]){g.beginPath();g.moveTo(qx-sa*(k+(l>12?2:0)),qy+ca*(k+(l>12?2:0)));g.lineTo(qx+sa*(k+(l>12?2:0)),qy-ca*(k+(l>12?2:0)));g.strokeStyle=c;g.lineWidth=l;g.stroke()}}
 if(o.bangle){const bx=mx(qx,X,.55),by=mx(qy,Y,.55),k=ww*.62;for(const[c,l]of[[INK,9],[o.bangle,4.6]]){g.lineCap='round';g.beginPath();g.moveTo(bx-sa*k,by+ca*k);g.quadraticCurveTo(bx+ca*5,by+sa*5,bx+sa*k,by-ca*k);g.strokeStyle=c;g.lineWidth=l;g.stroke()}}
 return{x:X,y:Y,a:ha}}
const mx=(a,b,t)=>a+(b-a)*t;
