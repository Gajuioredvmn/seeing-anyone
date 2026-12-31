// 對手的招牌：平常的樣子、講話、被頂到、嚼東西……座標是頭半徑 100 的單位，桌緣約在 y=168
import {D,INK,GOLD,CREAM,PI,cl,mix,sm,back,shp,at,elp,box,cut} from './ink.js';
import {EX} from './face.js';
import {seedp,cup,phone,leg,mega,cane} from './prop.js';
import {A} from './audio.js';
import {frame1} from './temper.js';
import {perform,KNOW} from './play.js';
const sn=Math.sin,H=(x,y,pose,o={})=>({x,y,pose,...o}),OFF={off:1};
const chew=(t,a,b)=>({e:{pu:1,el:1.15,er:.5+.4*sn(t*9),br:.6,ba:-.5,ti:sn(t*8)*.05,sy:1+sn(t*16)*.02},a:[a||H(-58,124+sn(t*8)*5,'fist'),b||H(58,124+sn(t*8+1)*5,'fist')]});
// 每個人：st 狀態 → 樣子
export const FOE={
 gu:{n:'二姑',full:'吳麗卿',tag:'嗑瓜子像機關槍',hp:285,T:[5.6,3.9],bar:'氣勢',R:73,mus:'gu',
  tip:['她的話會變成字卡。點一下，就把那個字夾掉。','脾氣：急。瓜子殼亂吐，蓋住字就撥開。','罩門：搶在她講完前頂，她會噎到。'],
  pat:[['q','q','seed','q','q','q'],['q','near','q','q','seed','q','ult']],
  P:{
   idle(t){const k=(t*.55)%1,u=k<.35?sm(k/.35):k<.6?1:k<.8?1-sm((k-.6)/.2):0;return{e:{el:.55,er:.55,ly:.5,br:.25,ba:.15,mc:.7,pi:.13,ya:sn(t*.7)*.12,pu:0,mo:k>.62&&k<.7?.25:0,mw:.9},a:[H(-104,150,'flat',{wrist:.2}),H(mix(96,38,u),mix(140,74,u),'pinch',{over:()=>seedp(-9,-46,1,.3)})]}},
   say(t,v){return{e:{el:1,er:.85,br:.55,ba:.3,mc:.3,pi:.08,ya:sn(t*2.2)*.16,ti:sn(t*3)*.04,mw:1.05},a:[H(-122+sn(t*5)*10,66+sn(t*7)*12,'open',{wrist:sn(t*7)*.3}),H(108,140,'pinch')],lean:sn(t*1.4)*.12}},
   wait(t){return{e:{el:.7,er:1.15,br:.5,ba:.35,mc:.8,ly:.4,pi:.1,ti:-.05,mw:.85},a:[H(-46,112,'mouth',{wrist:.1}),H(108,144,'pinch')],lean:.08}},
   hit(t){return{e:{el:1.4,er:1.4,br:1,ba:-.9,mo:.95,mw:.85,sw:1,sh:.5*Math.max(0,1-t*2),ya:-.25,ti:-.12,pi:.15},a:[H(-128,16,'open'),H(128,22,'open')],lean:-.3}},
   laugh(t){return{e:{hp:1,mo:.55+.3*Math.abs(sn(t*11)),mc:1,pi:.16,ti:sn(t*6)*.05,mw:1.15},a:[H(-38,92,'mouth'),H(104+sn(t*12)*8,100,'open',{wrist:sn(t*12)*.3})],lean:sn(t*6)*.05}},
   chew:t=>chew(t),
   inhale(t){const k=cl(t/1.1);return{e:{el:1.2,er:1.2,br:.9,mo:.3+k*.3,mw:.5,pi:.2*k,sx:1+k*.07,sy:1+k*.05,ba:.4},a:[H(-120,60-k*30,'open'),H(120,60-k*30,'open')]}},
   spit(t){return{e:{el:.8,er:.8,ba:.6,pu:0,mo:.28,mw:.45,ti:sn(t*20)*.03,pi:.05},a:[H(-90,140,'flat'),H(42,96,'pinch')]}},
   near(t){return{e:{el:1.2,er:1.2,br:.5,mc:.5,mw:1.05,ly:.3},a:[H(-60,120,'mouth'),OFF]}},
   lose(t){return{e:{hp:1,mo:.7,mc:1,tr:.25,red:.3,ti:sn(t*5)*.06},a:[H(-124,30+sn(t*9)*14,'open'),H(124,30-sn(t*9)*14,'open')]}},
  }},
 bo:{n:'大伯',full:'吳國棟',tag:'講話前一定先嘆氣',hp:335,T:[6.6,4.7],bar:'氣勢',R:73,mus:'bo',
  tip:['他的話沒有標點。手指從上往下劃過去，就把句子切斷。','脾氣：最討厭插嘴。他舉手指，就先別動。','罩門：聽完再頂，打得更重。'],
  pat:[['q','q','cup','q','q','sigh','q'],['q','sigh','q','cup','q','ult','q']],
  P:{
   idle(t,v,B){const k=(t*.3)%1,g=k<.18;return{e:{el:.5,er:.5,ly:.4,ba:.45,mc:-.45,pi:.14,ya:sn(t*.5)*.14,red:B?B.drunk*.22:0},a:[H(-100,136,'grip',{under:()=>cup(-3,-30,1.15,0,.8)}),g?H(66,34,'point',{wrist:-.4}):H(100,146,'fist')]}},
   say(t,v,B){return{e:{el:.9,er:.8,ba:.65,br:.25,mc:-.2,pi:.1,ya:sn(t*1.5)*.14,red:B?B.drunk*.22:0},a:[H(-104,138,'grip',{under:()=>cup(-3,-30,1.15,0,.8)}),H(112+sn(t*6)*3,34+sn(t*6)*12,'point',{wrist:sn(t*6)*.18})]}},
   wait(t,v,B){return{e:{el:.55,er:.95,ba:.5,br:.4,mc:-.35,pi:.16,ly:.5,red:B?B.drunk*.22:0},a:[H(-94,120,'fist'),H(94,120,'fist')]}},
   hit(t){return{e:{el:1.35,er:1.35,br:1,ba:-.7,mo:.8,mw:.7,sw:1,ya:.25,ti:.12,sh:.5*Math.max(0,1-t*2),red:.35},a:[H(-120,80,'open'),H(74,8,'open',{wrist:-.3})],lean:.3}},
   laugh(t){return{e:{hp:1,mo:.4+.25*Math.abs(sn(t*8)),mc:.9,pi:.18},a:[H(-100,132,'grip',{under:()=>cup(-3,-30,1.15,0,.8)}),H(98,120,'fist')]}},
   chew:t=>chew(t),
   inhale(t){return{e:{el:0,er:0,ba:-.5,br:.5,pi:.2*cl(t),mo:0,mc:-.6,sy:1.03},a:[H(-96,140,'fist'),H(96,140,'fist')]}},
   hush(t,v,B){return{e:{el:.08,er:.08,ba:.4,br:.8,mc:-.35,pi:-.16,ti:.05,mo:v*.4,red:B?B.drunk*.22:0},a:[H(-104,138,'grip',{under:()=>cup(-3,-30,1.15,0,.8)}),H(122,mix(60,-22,cl(t*6))+sn(t*3)*3,'point',{wrist:.06})],lean:-.06}},
   scold(t,v,B){const q=Math.max(0,1-t*2);return{e:{el:1.35,er:1.35,ba:1,br:-.15,mo:.75,mw:1.15,mc:-.6,red:.45,pi:.12,sh:q*.6},a:[H(-106,140-q*30+sn(t*30)*4*q,'fist'),H(112,mix(150,60,cl(1-t*5))+sn(t*30)*4*q,'flat',{wrist:1.2})],lean:.12}},
   sigh(t){return{e:{el:0,er:0,ba:-.7,br:.4,mo:.75,mw:.6,pi:-.12,ti:.05},a:[H(-96,140,'fist'),H(54,16,'open',{wrist:-.4})]}},
   cup(t,v,B){return{e:{el:.8,er:.8,mc:.7,ba:.2,br:.4,red:.2+B.drunk*.22,mo:.15},a:[H(-30,100+sn(t*3)*4,'grip',{under:()=>cup(-3,-32,1.3,0,.9)}),H(100,140,'fist')]}},
   ult(t){return{e:{el:.6,er:.6,ba:-.3,br:.7,pi:.3,mc:.3,ya:-.3},a:[H(-120,20,'open'),H(110,120,'fist')]}},
   lose(t){return{e:{el:.5,er:.5,ba:-.5,mc:.5,tr:.3,red:.4},a:[H(-34,92,'grip',{under:()=>cup(-3,-32,1.3,0,.9)}),H(40,118,'flat')]}},
  }},
 shen:{n:'嬸嬸',full:'李美鳳',tag:'三句不離她兒子',hp:290,T:[5.9,4.05],bar:'面子',R:70,mus:'shen',
  tip:['把一個字拖到另一個字上面，兩個就會對調。','脾氣：愛面子。會拿獎狀擋在胸前。','罩門：堂哥偷塞字給你，拿去砸獎狀。'],
  pat:[['q','q','photo','q','q','help','q'],['q','photo','q','ult','q','q','photo']],
  P:{
   idle(t){const k=(t*.35)%1,u=k<.5;return{e:{el:.45,er:.45,ly:.3,br:.35,mc:.75,pi:.18,ya:.14+sn(t*.6)*.1,hp:u?0:1,mo:u?0:.15+.12*Math.abs(sn(t*9))},a:[u?H(-98,120,'flat',{wrist:.3}):H(-12,96,'mouth'),H(94,104,'grip',{under:()=>phone(0,-34,1)})]}},
   say(t){return{e:{el:.7,er:.7,br:.5,ba:.1,mc:.5,pi:.14,ya:sn(t*1.6)*.18,mw:1.05},a:[H(-108+sn(t*4)*8,66+sn(t*4)*8,'flat',{wrist:.3}),H(100,96,'grip',{under:()=>phone(0,-34,1)})]}},
   wait(t){return{e:{el:.4,er:.4,br:.5,mc:.85,pi:.2,ya:-.18,ly:.5},a:[H(-10,98,'mouth'),H(100,112,'grip',{under:()=>phone(0,-34,1)})]}},
   hit(t){return{e:{el:1.4,er:1.4,br:1,ba:-.6,mo:.9,mw:1.2,sw:1,sh:.5*Math.max(0,1-t*2),hb:1,ya:-.2,ti:-.1,red:.4},a:[H(-74,-10,'open',{wrist:.2}),H(110,20,'open')],lean:-.25}},
   laugh(t){return{e:{hp:1,mc:1,mo:.35+.3*Math.abs(sn(t*10)),pi:.2,ti:sn(t*5)*.05},a:[H(-10,94,'mouth'),H(104,90,'flat')]}},
   chew:t=>chew(t),
   inhale(t){return{e:{te:1,ba:1,el:1.1,er:1.1,red:.6*cl(t),mw:1.2,mc:-.3,hb:cl(t)*sn(t*20)},a:[H(-108,40,'fist'),H(108,40,'fist')]}},
   photo(t){return{e:{hp:1,mc:1,mo:.4,pi:.12},a:[H(-108,40+sn(t*9)*12,'flat'),H(116,44,'grip',{under:()=>phone(0,-36,1.2)})]}},
   lose(t){return{e:{el:1.2,er:1.2,ba:-1,mo:.9,mc:-.6,tr:.9,sh:.2,mw:1.2},a:[H(-74,-4,'open'),H(74,-4,'open')]}},
  }},
 duo:{n:'多多',full:'六歲又八個月',tag:'他只是好奇',hp:345,T:[3.85,2.6],bar:'電力',R:62,mus:'duo',
  tip:['他講得快，字卡是積木，會彈來彈去。','脾氣：愛亂加字。多出來的「屁」也要夾掉。','罩門：把「屁」丟回去，他笑到沒力。'],
  pat:[['q','q','q','why','q','steal','q'],['q','q','ult','q','why','q','steal']],
  P:{
   idle(t){return{e:{el:1.1,er:1.1,mc:.9,br:.4,ya:sn(t*2)*.3,ti:sn(t*2.4)*.1,mo:.12},a:[H(-108,40+sn(t*6)*26,'open'),H(108,40-sn(t*6)*26,'open')]}},
   say(t){return{e:{el:1.2,er:1.2,br:.6,mc:.5,ya:sn(t*3)*.15,mw:1.05},a:[H(-104,90,'fist'),H(98+sn(t*8)*5,20,'point')],lean:.05}},
   wait(t){return{e:{el:1.1,er:1.1,br:.6,mc:.8,to:.4,mo:.14,ti:sn(t*5)*.12},a:[H(-70,100,'fist'),H(70,100,'fist')]}},
   hit(t){return{e:{dz:.8*Math.max(0,1-t),el:1.4,er:1.4,br:1,mo:.8,mw:.8,ti:.15,sh:.5*Math.max(0,1-t*2)},a:[H(-120,-10,'open'),H(120,-10,'open')],lean:-.2}},
   laugh(t){return{e:{hp:1,mo:.8,mc:1,ti:sn(t*10)*.08},a:[H(-116,-20+sn(t*14)*20,'open'),H(116,-20-sn(t*14)*20,'open')]}},
   chew(t){return{e:{pu:1,hp:1,br:.6,ti:sn(t*8)*.08},a:[H(-110,20,'open'),H(110,20,'open')]}},
   inhale(t){return{e:{el:1.2,er:1.2,ba:.5,mc:.6,pi:.2*cl(t)},a:[H(-100,60,'fist'),H(84,60,'grip',{under:()=>mega(8,-26,1.1,-.5)})]}},
   fart(t){return{e:{el:.12,er:1.35,br:.7,mc:.9,mo:.42,mw:.9,to:1,pi:.05,ti:sn(t*11)*.13},a:[H(-120,-6+sn(t*17)*9,'open',{wrist:.5}),H(120,-6-sn(t*17)*9,'open',{wrist:-.5})],mid:()=>at(0,0,sn(t*11)*.13,1,()=>{const w=sn(t*13)*4;shp([[-15,46],[15,46],[17+w*.4,72],[w,90],[-17+w*.4,72]],'#e8604f',4);cut([[0,50],[w*.6,76]],3,'#a83232',.4,.6)})}},
   shout(t){return{e:{hp:1,ba:.4,mo:.95,pi:.1,ya:.22,mw:1.1},a:[H(-100,60,'fist'),H(54,92,'grip',{under:()=>mega(8,-26,1.2,-.12)})]}},
   why(t){return{e:{el:1.3,er:1.3,br:.9,mo:.4+.2*sn(t*9),mc:.3},a:[H(-110,10,'open'),H(110,10,'open')]}},
   tired(t){return{e:{el:.5,er:.5,ba:-.4,mo:.3,sw:1,mc:-.2,dz:0},a:[H(-80,130,'fist'),H(80,130,'fist')],lean:.1}},
   lose(t){return{e:{el:.8,er:.8,ba:-.5,mc:-.4,ya:.2,pu:.3,ly:.4},a:[OFF,H(50,70,'point')]}},
  }},
 po:{n:'姑婆',full:'吳罔腰',tag:'作媒六十年，湊成六十八對',hp:340,T:[4.7,3.25],bar:'功力',R:74,mus:'po',
  tip:['夾掉客氣的那個字，相片會變成真的樣子。','脾氣：什麼都要湊一對。先劃斷紅線，才夾得走。','罩門：牙齒不好，塞貢丸她要嚼很久。'],
  pat:[['q','q','huh','q','q','line','q'],['q','line','q','ult','q','huh','q']],
  P:{
   idle(t){const k=(t*.28)%1;return{e:{el:.5,er:.6,mc:.6,pi:.08,ya:k<.4?-.3:sn(t)*.1,ti:k<.4?.08:0},a:[H(-96,140,'flat'),k<.4?H(92,2,'open',{wrist:-.4}):H(92,130,'fist')]}},
   say(t){return{e:{el:.8,er:.7,br:.35,mc:.4,ya:sn(t*1.2)*.14,ti:sn(t*1.8)*.05},a:[H(-92+sn(t*3)*8,84+sn(t*3)*10,'flat',{wrist:sn(t*3)*.3}),H(96,128,'fist')]}},
   wait(t){return{e:{el:.6,er:.9,br:.5,mc:.7,ya:-.2,ti:.07},a:[H(-90,126,'flat'),H(92,0,'open',{wrist:-.4})]}},
   hit(t){return{e:{el:1.35,er:1.35,br:1,mo:.9,ti:-.13,sw:.8,sh:.4*Math.max(0,1-t*2)},a:[H(-104,20,'open'),H(96,10,'open')],lean:-.2}},
   laugh(t){return{e:{hp:1,mo:.5+.2*Math.abs(sn(t*6)),mc:1,ti:sn(t*4)*.05},a:[H(-40,96,'mouth'),H(92,120,'fist')]}},
   chew(t){return{e:{pu:.7,el:.4,er:.4,ba:-.6,sy:1+sn(t*5)*.05,mo:0},a:[H(-54,110,'fist'),H(54,110,'fist')]}},
   inhale(t){return{e:{el:1.2,er:1.2,ba:.8,mc:.5,red:.3*cl(t),pi:.12},a:[H(-108,30,'open'),H(108,30,'open')]}},
   huh(t){return{e:{el:1.1,er:.4,br:.6,mo:.4,ya:-.4,ti:.14},a:[H(-92,136,'flat'),H(86,-6,'open',{wrist:-.42})],lean:.12}},
   line(t){return{e:{hp:1,mc:1,mo:.3},a:[H(-112,36+sn(t*7)*12,'pinch'),H(112,36-sn(t*7)*12,'pinch')]}},
   lose(t){return{e:{hp:1,mc:.8,tr:.2},a:[H(-90,90+sn(t*3)*8,'flat'),H(90,130,'fist')]}},
  }},
 san:{n:'三叔',full:'吳國樑 Michael',tag:'從美國打視訊來',hp:345,T:[4.7,3.2],bar:'訊號',R:64,mus:'san',tab:1,
  tip:['他的話缺一個字，從下面挑一個補進去。','脾氣：愛撂英文。看不懂，就等它翻面。','罩門：他當機的時候，在他臉上畫畫。'],
  pat:[['q','q','freeze','q','q','q'],['q','freeze','q','ult','q','q','freeze']],
  P:{
   idle(t){return{e:{el:.9,er:.9,mc:.8,br:.3,pi:.12,ya:sn(t*.9)*.2,mo:.08},a:[H(-104,120,'fist'),H(104+sn(t*8)*8,30,'open',{wrist:sn(t*8)*.35})]}},
   say(t){return{e:{el:1,er:1,br:.5,ba:.15,mc:.5,ya:sn(t*1.9)*.2,mw:1.1},a:[H(-122+sn(t*3)*12,60,'flat'),H(122-sn(t*3)*12,60,'flat')]}},
   wait(t){return{e:{el:.8,er:1.1,br:.6,mc:.7,ya:.15,sx:1.04,sy:1.04},a:[H(-100,120,'fist'),H(90,6,'open',{wrist:-.3})]}},
   hit(t){return{e:{el:1.4,er:1.4,br:1,mo:.95,mw:.9,ti:.12,sw:.6,sh:.5*Math.max(0,1-t*2)},a:[H(-76,-6,'open'),H(76,-6,'open')]}},
   laugh(t){return{e:{hp:1,mo:.8,mc:1,pi:.2},a:[H(-104,110,'fist'),H(110,50,'fist')]}},
   chew(t){return{e:{el:1.2,er:.6,br:.7,ba:-.3,mo:.2},a:[H(-100,120,'fist'),H(100,40,'open')]}},
   inhale(t){return{e:{hp:1,mo:.7,mc:1,pi:.15},a:[H(-120,20,'open'),H(120,20,'open')]}},
   lose(t){return{e:{el:.7,er:.7,mc:.6,ba:-.5,tr:.35},a:[H(-100,120,'fist'),H(96,50,'fist')]}},
  }},
 ma:{n:'媽媽',full:'林淑惠',tag:'她說沒關係',hp:100,T:[99,99],bar:'嘴硬',R:73,mus:'ma',tip:[],pat:[[],[]],P:{
   idle(t){return{e:{el:.6,er:.6,ly:.8,mc:.2,ba:-.25,ya:-.35},a:[H(-44+sn(t*4)*14,142,'flat'),H(46+sn(t*4+1)*12,140,'grip')]}},
   say(t){return{e:{el:.7,er:.7,ly:.5,lx:-.3,mc:.2,ba:-.35,ya:-.2},a:[H(-44+sn(t*3)*10,142,'flat'),H(46,140,'grip')]}},
   wait(t){return{e:{el:.45,er:.45,ly:.9,mc:0,ba:-.4,ya:-.3},a:[H(-44+sn(t*3)*10,142,'flat'),H(46,140,'grip')]}},
   hit(t){return{e:{el:1.05,er:1.05,br:.6,ba:-.7,mc:-.1,ya:.05},a:[H(-52,140,'fist'),H(50,140,'fist')]}},
   soft(t){return{e:{el:.75,er:.75,br:.3,ba:-.6,mc:.5,tr:.1,ya:.06},a:[H(-40,132,'fist'),H(36,136,'fist')]}},
   look(t){return{e:{el:.9,er:.9,ba:-.6,br:.35,mc:.35,ya:0},a:[H(-46,136,'fist'),H(46,136,'fist')]}},
   cry(t){return{e:{hp:1,mc:.7,ba:-.7,br:.4,tr:.8},a:[H(-34,120,'fist'),H(34,122,'fist')]}},
  }},
 all:{n:'全家',full:'吳家全體',tag:'對象幾點到？',hp:100,T:[6.4,5.6],bar:'謊話',R:70,mus:'all',tip:['大家輪流問，夾、斷、換、補都用得到。','你每頂一句，謊話就再大一點。'],pat:[[],[]],P:{}},
};
FOE.all.P=FOE.gu.P;
FOE.ba={n:'爸爸',full:'吳國平',tag:'一次只講一個字',R:73,mus:'ba',tip:[],P:{idle(t){return{e:{el:.6,er:.6,mc:-.12,ya:Math.sin(t*.4)*.1,ly:.1},a:[]}}}};
// 演技：看台灣過年短劇學的。身體跟著話頓、轉頭去看旁邊的親戚、被頂到有三種反應輪流
const SW={gu:1,bo:.7,shen:.8,duo:1.3,po:.6,san:1.1,ma:.5,ba:.25};
const pulse=(t,a,l)=>{const u=(t-a)/l;return u<0||u>1?0:u<.22?sm(u/.22):u>.75?1-sm((u-.75)/.25):1};
function act(id,st,t,v,B,r){const k=SW[id]??.7,e={...r.e};let a=r.a,lean=r.lean||0;
 if(st==='hit'&&B&&id!=='ba'&&id!=='ma'){const h=(B.hv||0)%3,g=cl(t/.14);
  if(h===1){const p=sn(t*17)*Math.exp(-t*1.6);Object.assign(e,{el:.06,er:.06,br:.9,ba:-.7,mo:.5,mw:1.15,mc:-.3,te:0,ti:-.2*g,pi:-.18*g,ya:-.34*g});lean=-.42*g;a=[{x:-128+p*16,y:92-p*20,pose:'open',wrist:-.25},{x:104-p*18,y:104+p*18,pose:'open',wrist:.3}]}
  else if(h===2){Object.assign(e,{el:1.05,er:1.4,br:.4,ba:.5,mo:.72,mw:.8,mc:-.4,ti:.13*g,ya:.42*g,sw:.4});lean=.26*g;a=[{x:-96,y:128,pose:'fist'},{x:mix(90,126,g),y:mix(120,64,g)+sn(t*13)*5,pose:'point',wrist:.35}]}}
 else if(st==='say'){e.ti+=sn(t*3.7)*.05*k+v*.05*sn(t*1.3);e.pi=(e.pi||0)+v*.07*k;e.ya+=sn(t*.9+.6)*.16*k;lean+=(sn(t*2.3)*.09+v*.07)*k;a=a.map((h,i)=>h.off?h:{...h,y:h.y-v*16*k*(i?.6:1)})}
 else if((st==='idle'||st==='wait')&&B&&B.gs){const c=(t+(id.charCodeAt(0)%5))%7.4,q=pulse(c,2.4,1.5),w=pulse(c,5.2,1.2);if(q||w){const s=q?-1:1,u=q||w;e.ya=mix(e.ya,.46*s,u);e.lx=mix(e.lx||0,.7*s,u);e.ti=(e.ti||0)+.09*s*u;e.br=(e.br||0)+.3*u;lean+=.22*s*u*k}}
 else if(st==='laugh'){e.pi=(e.pi||0)-.1;lean+=sn(t*7)*.09*k;e.ti+=sn(t*7+.8)*.05}
 else if(st==='near'&&t<.75){const s=sn(t*8.4)>0?1:-1;e.ya=.45*s;e.lx=.8*s}
 if(B&&B.rage&&!B.dead&&['idle','say','wait','near','photo','shout'].includes(st)){Object.assign(e,{hp:0,ba:Math.max(e.ba||0,.8),br:Math.min(e.br||0,.1),el:Math.max(e.el??1,1.05),er:Math.max(e.er??1,1.05),mc:Math.min(e.mc||0,-.25),red:(e.red||0)+.3+.08*sn(t*5),ly:Math.min(e.ly||0,.2)});lean+=sn(t*23)*.012}
 if(id==='shen'&&B&&B.shd&&['idle','say','wait','photo','hit'].includes(st)){const k=B.shd,q=back(cl(k.t/.3)),j=sn(t*2.1)*3;if(!B.rage)e.mc=Math.max(e.mc||0,.7);e.ti=(e.ti||0)*.5;const Y=mix(250,112,q)+k.sh*9;a=[{x:-101+j,y:Y+30,pose:'grip',wrist:.5},{x:101+j,y:Y+30,pose:'grip',wrist:-.5}];r.mid=()=>at(j,Y,sn(t*1.7)*.025+k.sh*sn(t*50)*.06,1.2,()=>frame1(k.s,k.hp,k.max-k.hp));return{...r,e,a,lean:lean*.4}}
 // 手不蓋住臉：放耳朵邊的手畫在頭後面，其他的往外讓
 a=a.map((h,i)=>{if(h.off||h.pose==='mouth'||h.pose==='pinch'||h.pose==='none'||h.y>=62)return h;const sg=i?1:-1;if((st==='wait'||st==='idle')&&h.pose==='open'&&h.y<20)return{...h,x:sg*Math.max(104,Math.abs(h.x)),behind:1};return Math.abs(h.x)<112?{...h,x:sg*(112+Math.max(0,sg*(e.ya||0))*26)}:h});
 return{...r,e,a,lean}}
export function poseOf(id,st,t,v,B){if(KNOW(id))return perform(id,st,t,v,B);const F=FOE[id],P=F.P[st]||F.P.idle;const r=act(id,st,t,v,B,P(t,v,B));if(v>.02&&!r.e.pu&&st!=='chew')r.e={...r.e,mo:Math.max((r.e.mo||0)*.4,v*.95)};return r}
