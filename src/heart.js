// 個性的另一面：講到一半漏出一句真心話，你要頂回去還是接住；旁邊的親戚也會插話
import {D,INK,CREAM,RED,GOLD,F1,F2,FK,PI,cl,mix,sm,eo,back,rnd,at,alpha,shp,box,tx,elp,burst} from './ink.js';
import {BARK,strip} from './data.js';
import {A} from './audio.js';
import {tile,wid} from './tile.js';
import {toast} from './toast.js';
// 誰會插話：[誰, 哪一句, 第幾句]
export const SIDE={gu:[['shen','s_gu',0],['ba','s_gu',0]],bo:[['gu','s_bo',0],['jie','s_bo',0]],shen:[['bo','s_shen',0],['jie','s_shen',0]],duo:[['ma','s_duo',0],['ma','s_duo',1]],po:[['gu','s_po',0],['ba','s_po',0]],san:[['bo','s_san',0],['gu','s_san',0]]};
export function*side(B,i){const q=SIDE[B.id]&&SIDE[B.id][i];if(!q||B.dead)return;const[w,k,n]=q;B.set('idle');yield .15;const d=B.bark(k,{who:w,i:n}),gi=B.gs?B.gs.w.indexOf(w):1;if(B.bub)B.bub.g=gi<0?1:gi;if(B.gs)B.gs.talk(w,d+.3);yield*B.hear(.6,.04);B.asd=gi===0?-1:1;B.set('aside');A.sfx('nose',{v:.6});if(B.hp>B.max*.1)B.dmg(B.max*.022,{quiet:1});B.bark('side',{i});yield*B.hear(.8,.12);B.set('idle');yield .15}
// 真心話
export function*heart(B){const id=B.id,L=B.L,ch=BARK.me['h_'+id];if(!ch||B.dead)return;B.S=null;B.act=null;B.hold=null;B.hmT=1;B.set('heart');if(B.gs)B.gs.calm=1;A.duck(7);yield 1.2;B.bark('heart');yield*B.hear(.5,.3);
 let t=0,pk=-1,ft=0;const S=ch.map(c=>strip(c[0]).replace(/—/g,'')),Z=S.map(s=>Math.min(50,326/wid(s))),Y=()=>[L.PY-8,L.PY+74],hit=(x,y)=>Y().findIndex((q,i)=>Math.abs(y-q)<Z[i]*.5+12&&Math.abs(x-200)<wid(S[i])*Z[i]/2+14);
 B.noStick=0;B.act={heart:1,step(dt){t+=dt;if(pk>=0)ft+=dt},down(x,y){if(pk<0&&t>.35){const i=hit(x,y);if(i>=0){pk=i;A.sfx('pick')}}return 1},ys:Y,
  draw(){const q=Y();S.forEach((s,i)=>{const k=back(cl((t-i*.12)/.28));if(k<=0)return;let x=200+(1-Math.min(1,k))*(i?260:-260),y=q[i]+Math.sin(B.rt*2.2+i)*2,z=Z[i]*Math.max(.3,Math.min(1.06,k)),a=1,r=(i?.012:-.012);if(pk>=0){if(i===pk){const u=eo(ft/.38);x=mix(200,B.x,u);y=mix(q[i],L.CY+40,u)-Math.sin(u*PI)*40;z*=mix(1,.34,u);a=cl((.46-ft)*10)}else a=cl(1-ft*5)}alpha(a,()=>{tile(s,i?'me':'gu',x,y,z,{r,v:i+1});if(pk<0)at(x-wid(s)*z/2+16,y-z*.5-13,i?.1:-.1,1,()=>{shp(box(i?-23:-16,-13,i?46:32,26),i?'#2f7a5a':INK,3.4,{pol:1});tx(i?'接住':'頂',0,1,i?18:19,{f:F2,c:CREAM})})})});if(pk<0&&t>.5){B.cueY=Math.max(L.H-L.BOT-168,Y()[1]+Z[1]*.5+32);B.cue_('這句是真心話。你要……',Math.min(1,(t-.5)*3))};if(t>7&&pk<0)alpha(cl(t-7)*.8,()=>tx('不說話也可以',200,L.PY+116,15,{f:FK,c:CREAM,s:INK,sw:4}))}};
 yield()=>pk>=0&&ft>.4||pk<0&&t>10.5;B.act=null;B.cueY=null;
 if(pk>=0){const e=A.say(`me.h_${id}.${pk}`,{who:'me',text:ch[pk][0]});B.meB={s:ch[pk][0].replace(/。$/,''),w:'me',id:`me.h_${id}.${pk}`,t:0,d:e+.35,vd:e,big:1};B.mpT=e+.4;yield*B.hear(.5,.25);
  if(pk===0){B.set('sting');A.sfx('hurt');B.dmg(B.max*.13,{stop:.07});B.cold=1;B.spd*=1.05;B.bark('hr',{i:0});yield*B.hear(.5,.5)}
  else{B.set('touch');A.sfx('warm');B.warm_=1;B.spd*=.93;B.me=Math.min(B.maxMe,B.me+1);B.say('面子 +1',330,L.H-L.BOT-150,{z:22,c:'#9ff0b0',L:1.4});for(let i=0;i<9;i++)B.part({k(p,u){alpha(1-u,()=>shp(elp(p.x,p.y,5.4,3.6,p.a,6),'#ffd9b0',1.6))},x:B.x+rnd(-90,90),y:L.CY+rnd(20,120),vx:rnd(-14,14),vy:rnd(-60,-24),l:1.7,va:2});B.bark('hr',{i:1});yield*B.hear(.5,.5);if(id==='bo'&&!B.dead){B.hmT=.45;yield*toast(B,{mine:1})}}
  B.o.onHeart&&B.o.onHeart(id,pk)}
 B.hmT=0;if(B.gs)B.gs.calm=0;B.set('idle');yield .35}
