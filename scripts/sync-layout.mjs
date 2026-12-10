// No dependencies. Run from the repository root: node scripts/sync-layout.mjs
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
const home=readFileSync('index.html','utf8');
const block=(name)=>new RegExp('<!-- shared-'+name+':start -->[\\s\\S]*?<!-- shared-'+name+':end -->');
const header=home.match(block('header'))?.[0],footer=home.match(block('footer'))?.[0];
if(!header||!footer)throw new Error('Missing shared layout markers in index.html');
for(const file of readdirSync('.').filter(x=>x.endsWith('.html')&&x!=='index.html')){
 const original=readFileSync(file,'utf8');
 if(!block('header').test(original)||!block('footer').test(original))continue;
 const path='/'+file.slice(0,-5);
 const active=header.replace(/ aria-current="page"/g,'').replace(/<a href="([^"]+)">/g,(m,p)=>p===path?'<a href="'+p+'" aria-current="page">':m);
 const next=original.replace(block('header'),()=>active).replace(block('footer'),()=>footer);
 if(next!==original){writeFileSync(file,next);console.log('Updated '+file);}
}
