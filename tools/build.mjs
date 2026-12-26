import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const result=await build({entryPoints:[new URL('src/game.mjs',root).pathname],bundle:true,write:false,format:'iife',platform:'browser',target:'es2022',minify:true,legalComments:'inline'});
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const html=read('src/template.html').replace('/* STYLE */',()=>read('src/style.css')).replace('/* SCRIPT */',()=>script);
if(Buffer.byteLength(html)>15*1024*1024)throw Error('Alpha HTML exceeds 15 MiB budget');
mkdirSync(new URL('dist/',root),{recursive:true});writeFileSync(new URL('dist/index.html',root),html);console.log('Built dist/index.html ('+Buffer.byteLength(html)+' bytes)');
