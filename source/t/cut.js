// 查有沒有人話講到一半被蓋掉、兩個人同時講話（自動打很多場，把每一句都記下來）
window.TMm=await import('/src/temper.js');const s_=await(await fetch('t/bot.js')).text();(0,eval)(s_);const {A}=T_;
const cuts={},ov={};let n=0,nm=0,cm=0;const S0=A.say,H0=A.hush;const bill=(w,why)=>{const c=A.cur[w];if(!c)return;const p=A.pos(w);if(p<c.d-.08){const k=c.id.replace(/\d+/g,'#')+' ← '+why;(cuts[k]=cuts[k]||{n:0,p:0,d:0}).n++;cuts[k].p+=p;cuts[k].d+=c.d;if(w==='me')cm++}};
A.say=(id,o={})=>{const w=o.who||(A.V[id]||{}).w||'me';n++;if(w==='me')nm++;bill(w,'自己下一句 '+id.replace(/\d+/g,'#'));for(const q of Object.keys(A.cur))if(q!==w&&!/^k\d/.test(q)&&!/^k\d/.test(w)&&A.left(q)>.12){const k=A.cur[q].id.replace(/\d+/g,'#')+' ＋ '+id.replace(/\d+/g,'#');ov[k]=(ov[k]||0)+1}return S0(id,o)};
A.hush=who=>{const e=(new Error().stack.split('\n')[2]||'').trim().split(' ')[1];for(const w of who?[who]:Object.keys(A.cur))bill(w,'停 '+e);H0(who)};
const {allFlow,maFlow}=await import('/src/home.js');let tt={};
for(const k of(window.KS||['gu','bo','shen','duo','po','san']))for(let i=0;i<(window.NN||6);i++){const r=bot(k,[.35,.6,.9][i%3],{heat:1+(i%3)});(tt[k]=tt[k]||[]).push(r.t)}
if(!window.KS){for(const f of[allFlow,maFlow])for(let i=0;i<2;i++)bot(f===maFlow?'ma':'all',.8,{flow:f})}
const F=o=>Object.entries(o).sort((a,b)=>(b[1].n||b[1])-(a[1].n||a[1])).slice(0,26).map(([k,v])=>'  '+(v.n?`${v.n} 次 ${(v.p/v.n).toFixed(1)}/${(v.d/v.n).toFixed(1)} 秒　`:v+' 次　')+k).join('\n');
const ME=Object.fromEntries(Object.entries(cuts).filter(([k])=>/^me|m#|mine/.test(k)));return `主角被切斷的：\n${F(ME)}\n共 ${n} 句，主角 ${nm} 句，主角被切斷 ${cm} 句\n被切斷：\n${F(cuts)}\n同時講話：\n${F(ov)}\n每關秒數 ${Object.entries(tt).map(([k,v])=>k+' '+Math.round(v.reduce((a,b)=>a+b)/v.length)).join('  ')}`
