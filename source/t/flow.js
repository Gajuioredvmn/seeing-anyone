window.TMm=await import("/src/temper.js");const s=await(await fetch('t/bot.js')).text();(0,eval)(s);localStorage.clear();const H=await import('/src/home.js');const LOG=[];const E=T_;let n=0,cur=null,f=null,t0=0,last='';const nm=s=>s?s.constructor.name:'';
const press=id=>{T_.draw();const h=U.hits.find(h=>h.id===id);if(!h)return 0;T_.dn(h.x+h.w/2,h.y+h.h/2);T_.up(h.x+h.w/2,h.y+h.h/2);return 1};
E.sv.lv=0;E.sv.bk={};E.sv.st={};E.sv.sl={};E.sv.heat={};E.sv.tch={};E.sv.done=0;let end=0,stall=0;
while(n++<60*60*40&&!end){T_.step(1/60);const s=U.scr,c=nm(s);const tag=c+(s&&s.k&&typeof s.k==='string'?':'+s.k:'')+(c==='Result'?(s.w?'贏':'輸'):'');if(tag!==last){LOG.push((n/60|0)+'s '+tag);last=tag;stall=0;T_.draw();if(window.SH)await shot(tag)}stall++;if(stall>60*420){LOG.push('卡住 '+tag+' '+JSON.stringify({st:s.st,t:s.t,i:s.i}));break}if(n%30===0)T_.draw();if(U.trans)continue;
 if(c==='Title'){if(!s.st&&s.t>1){const q=s.tileP(4);T_.dn(q[0],q[1]);T_.up(q[0],q[1])}}
 else if(c==='Table'){if(E.sv.done){end=1;break}if(s.t>1)press('start')}
 else if(c==='Story'){if(s.t>s.d+.3)s.tap()}
 else if(c==='Tip'){if(s.t>1)s.down()}
 else if(c==='Battle'){if(cur!==s){cur=s;f=mkbot(s,.7)}if(s.forceOpen&&!s.hold&&s.act&&n%60===0){s.down(62,E.L.H-E.L.BOT-72);s.move(120,500);s.move(200,E.L.CY);s.up()}f();if(s.act&&s.act.up&&!s.S&&s.mode==='show'){} }
 else if(c==='Result'){if(s.t>1.5){if(s.w)press('next');else press('retry')}}
 else if(c==='PutBack'){if(!s.st&&s.t>1.5){s.down(s.x,s.y);s.move(134,E.L.PY+20);s.up()}}
 else if(c==='DadCar'){if(s.W&&!s.W.done&&s.W.t>1&&n%20===0){const p=s.W.parts.find(p=>!p.keep&&!p.g);if(p){const P=await import('/src/parts.js');const b=P.PARTS[s.W.c][p.n].b,[X,Y,z]=s.pos();const x=X+((b[0]+b[2])/2-50)*z,y=Y+((b[1]+b[3])/2-50)*z;s.down(x,y);if(!s.p)LOG.push('拆不到 '+s.W.c+p.n);s.move(x,y-60);s.move(x,y-110);s.up()}}}
 else if(c==='Ending'){if(s.sub){if(s.sub.t>s.sub.d+.3)s.sub.tap()}else if(s.st===0&&s.t>1){s.down(266,E.L.H*.5);s.up()}else if(s.st===5){if(!s.pk&&s.t>1)s.down(104,E.L.H*.36);else if(s.pk&&s.t>3.5)s.down(1,1)}}
}
LOG.push('結束 '+(n/3600).toFixed(1)+' 分 lv='+E.sv.lv+' done='+E.sv.done+' 語錄='+Object.keys(E.sv.bk).length+' 星='+JSON.stringify(E.sv.st));return LOG.join('\n')
