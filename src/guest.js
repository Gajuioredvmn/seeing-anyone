// 旁邊坐著的親戚、會晃的燈籠、熱氣、金粉：讓飯桌活起來
import {D,TAU,PI,cl,mix,sm,use,mkc,at,alpha,curl,dot,seedAt,back,vol} from './ink.js';
import {person} from './fig.js';
import {EX} from './face.js';
import {A} from './audio.js';
import {lantern} from './set.js';
import {relief,layer} from './light.js';
const WHO={gu:['ba','shen'],bo:['gu','jie'],shen:['jie','bo'],po:['gu','ba'],san:['bo','gu'],all:['ba','jie']};
const FC={n:{el:.72,er:.72,mc:.15},n2:{el:.72,er:.72,pu:.7,mc:.1},g:{el:.95,er:.95,br:.3,mc:.1},w:{el:1.35,er:1.35,br:1,ba:-.4,mo:.62,mw:.8},l:{hp:1,mo:.55,mc:1,mw:1.1},y:{el:.1,er:.1,mo:.7,mw:.7,br:.5,td:.6},s:{el:.5,er:.95,mc:.8,sk:.7,br:.4},o:{el:.4,er:.4,ba:.5,mc:-.5,pk:.5}};
const BA={n:{el:.6,er:.6,mc:-.1},n2:{el:.6,er:.6,pu:.6},g:{el:.6,er:.6},w:{el:1,er:1,br:.7},l:{el:.55,er:.55,mc:.3},y:{el:.08,er:.08,mo:.35,mw:.7},s:{el:.7,er:.5,mc:.15,sk:.3},o:{el:.3,er:.3,ba:.3,mc:-.3}};
const SP=new Map();export const clearGuests=()=>{for(const c of SP.values())c.width=1;SP.clear()};
const spr=(k,w,h,px,f)=>{const F=f;f=(g,c)=>vol(2,()=>F(g,c));let c=SP.get(k);if(!c){if(SP.size>44){const o=SP.keys().next().value;SP.get(o).width=1;SP.delete(o)}c=mkc(w*px,h*px);use(c.getContext('2d'),g=>{g.scale(px,px);f(g,c)});SP.set(k,c)}return c};
const GW=160,GH=280;
function face(id,st,s,px){const q=px*.8;return spr(`${id}${st}${s}${px}`,GW,GH,q,(g,c)=>{const e=(id==='ba'?BA:FC)[st],in_=-s;seedAt(100);person(id,80,112,54,{e:EX({...e,ya:in_*(st==='g'?.12:.42),lx:st==='g'?0:in_*.75,ti:in_*.05}),a:[]});c.g=c.getContext('2d');const b=layer('gb',c.width,c.height);relief(c,b,q,{cx:80,cy:120,hx:80,hy:122,r:74,ra:.6,rw:2});g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';const w=c.width,l=g.createLinearGradient(s<0?w:0,0,s<0?0:w,0);l.addColorStop(0,'rgba(60,10,26,.06)');l.addColorStop(1,'rgba(66,10,28,.34)');g.fillStyle=l;g.fillRect(0,0,w,c.height);g.globalCompositeOperation='source-over'})}
export class Guests{constructor(k,L,px){this.k=k;this.L=L;this.px=px;this.w=WHO[k]||[];this.t=Math.random()*9;this.r=0;this.rs='n';this.p=[0,0];this.m=[...Array(11)].map((_,i)=>[i*37%400,Math.random()*300,.5+Math.random(),Math.random()*9])}
 // 插話：腰坐著不動，上半身往中間傾過來、嘴巴真的在動
 talk(id,d){this.tk={id,t:0,d}}
 react(s,d=1.3){this.rs=s;this.r=d}
 step(dt){this.t+=dt;if(this.tk&&(this.tk.t+=dt)>this.tk.d)this.tk=null;this.r=Math.max(0,this.r-dt);for(const m of this.m){m[1]-=dt*9*m[2];m[0]+=Math.sin(this.t*.6+m[3])*dt*6;if(m[1]<0){m[1]=300;m[0]=Math.random()*400}}}
 // 牆前：燈籠
 back(){const L=this.L,t=this.t,T=L.TOP,LX={gu:[44,356],bo:[44],shen:[],po:[44,356],san:[356],all:[44,356]}[this.k]||[];for(const x of LX){const c=spr('lan'+this.px,90,140,this.px,(g,c)=>{lantern(45,66,1);c.g=g;relief(c,layer('gb',c.width,c.height),this.px,{cx:45,cy:64,r:34,ra:.7,rw:1.6})}),a=Math.sin(t*1.1+x)*.055;const g=D.g;
   g.save();g.globalCompositeOperation='lighter';const q=g.createRadialGradient(x,T+116,6,x,T+116,86);const k=.13+.03*Math.sin(t*3+x);q.addColorStop(0,`rgba(255,150,50,${k})`);q.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=q;g.fillRect(x-90,T+26,180,180);g.restore();at(x,T+44,a,1,()=>D.g.drawImage(c,-45,0,90,140))}}
 // 桌邊的人
 draw(hide,only){const L=this.L,t=this.t;[-1,1].forEach((s,i)=>{const id=i===1&&this.tk&&!this.w.includes(this.tk.id)?this.tk.id:this.w[i];if(!id||id===hide||only&&!(this.tk&&this.tk.id===id))return;let st=this.r>0?this.rs:(t*.5+i*1.7)%5<1?'g':Math.sin(t*5+i*2)>0&&(t*.2+i*.5)%1<.55?'n2':(q=>q<.09?'y':q<.3?'s':q>.86?'o':'n')((t*.043+i*.37)%1);const y=L.CY-8+Math.sin(t*(this.r>0&&st==='l'?16:1.7)+i*2)*(this.r>0?2.4:1.2),x=s<0?14:386,k=this.tk&&this.tk.id===id?sm(cl(this.tk.t/.22))*sm(cl((this.tk.d-this.tk.t)/.25)):0;if(this.calm&&!k)st='g';if(k>.3)st=A.mouth(id)>.24?'w':'g';const K=1+k*.1,g=D.g,wy=L.TY+14;g.save();g.translate(x,wy);g.rotate(-s*k*.3);g.scale(K,K);g.drawImage(face(id,st,s,this.px),-80,y-wy,GW,GH);g.restore()})}
 // 前景：熱氣、金粉
 front(){const L=this.L,t=this.t,y=L.TY+18;for(const m of this.m)alpha(.25+.35*Math.sin(t*1.7+m[3])**2,()=>dot(m[0],L.TOP+50+m[1],1.5*m[2],1.5*m[2],'#ffd46a'))}
}
