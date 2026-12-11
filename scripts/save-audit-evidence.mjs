import sharp from 'sharp';
import {readFile, writeFile, copyFile, mkdir} from 'node:fs/promises';
const input='output/playwright/audit', dest='docs/audit-2026-12-11/evidence';await mkdir(dest,{recursive:true});
const screens=[];
for(const version of ['before','after']) for(const width of [390,1440]) for(const section of ['hero','selection','parts','about','contacts','projects','terms']) screens.push(`${version}-${section}-${width}`);
for(const width of [360,390,768,1024,1440]) {screens.push(`published-${width}`);for(let i=1;i<=3;i++)screens.push(`after-${width}-slide${i}`);}
for(const id of ['reference-clean','research-rks','research-rutector','research-airgroup','research-dalgakiran','research-compressorcenter','research-topcompressor','research-atlas','research-kaeser'])screens.push(id);
for(const name of screens) await sharp(`${input}/${name}.png`).webp({quality:88}).toFile(`${dest}/${name}.webp`);
for(const version of ['before','after'])await sharp(`${input}/${version}-page.png`).resize({width:720}).webp({quality:88}).toFile(`${dest}/${version}-page.webp`);
for(const name of ['check','visual','edges','final-interactions','links-keyboard']) {
 try{const raw=await readFile(`${input}/${name}.log`,'utf8');const data=JSON.parse(raw.split('### Result\n')[1].split('\n###')[0]);await writeFile(`${dest}/${name}.json`,JSON.stringify(data,null,2));}catch{console.log(`${name}: result not ready`);}
}
await copyFile('output/playwright/external-links.json',`${dest}/external-links.json`);
await copyFile(`${input}/build.log`,`${dest}/build.txt`);
console.log(`Saved ${screens.length+2} optimized screenshots.`);
