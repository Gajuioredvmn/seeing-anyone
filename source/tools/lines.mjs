import {allLines} from '../src/data.js'; import fs from 'fs';
const L=allLines(); fs.writeFileSync('/home/claude/g/voice/lines.json',JSON.stringify(L)); const c={}; let n=0; for(const x of L){c[x.who]=(c[x.who]||0)+1;n+=x.text.length} console.log(L.length,'句',n,'字',c); const ids=new Set(); for(const x of L){if(ids.has(x.id))console.log('重複',x.id);ids.add(x.id)}
