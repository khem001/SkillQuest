import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const code=['logic','animation','renderer','world','game'].map(name=>read('src/'+name+'.mjs').replace(/^import .*;\s*$/gm,'').replace(/^export\s+/gm,'')).join('\n');
const html=read('src/template.html').replace('/* STYLE */',()=>read('src/style.css')).replace('/* SCRIPT */',()=>code);
mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});writeFileSync(new URL('../dist/index.html',import.meta.url),html);console.log('Built dist/index.html ('+Buffer.byteLength(html)+' bytes)');
