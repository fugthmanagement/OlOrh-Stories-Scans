import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dest=path.resolve(process.argv[2]||path.join(root,'android/app/build/generated/olorh-assets'));
const approvedBase=path.resolve(root,'android/app/build');
if(dest!==approvedBase&&!dest.startsWith(approvedBase+path.sep))throw Error('Output directory must be under android/app/build');
const dirs=['adaptation','adaptation-long','beginning','worlds_after','constellations_daily_life','cheonmah','assets'];
const allowedRoot=/^(?!package(?:-lock)?\.json$)[A-Za-z0-9._-]+\.(?:js|css|html|json|png|jpe?g|webp|svg)$/i;
const safeAsset=/\.(?:json|png|jpe?g|webp|svg|txt)$/i;
const hashes={};
const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://fugthmanagement.github.io; font-src 'self' data:; worker-src 'self' blob:; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'";
async function put(rel, bytes){
  const output=path.join(dest,rel); await fs.mkdir(path.dirname(output),{recursive:true}); await fs.writeFile(output,bytes);
  hashes[rel]={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};
}
async function copyTree(rel){
  let entries;try{entries=await fs.readdir(path.join(root,rel),{withFileTypes:true})}catch(e){if(e.code==='ENOENT')return;throw e}
  for(const entry of entries){
    const p=rel+'/'+entry.name; if(entry.isDirectory())await copyTree(p);else if(entry.isFile()&&safeAsset.test(entry.name))await put(p,await fs.readFile(path.join(root,p)));
  }
}
await fs.rm(dest,{recursive:true,force:true});await fs.mkdir(dest,{recursive:true});
for(const entry of await fs.readdir(root,{withFileTypes:true})){
  if(entry.isFile()&&allowedRoot.test(entry.name)){
    let bytes=await fs.readFile(path.join(root,entry.name));
    if(entry.name.endsWith('.html')){
      const html=bytes.toString('utf8');
      if(!/<head>/i.test(html))throw Error('Missing HTML head');
      bytes=Buffer.from(html.replace(/<head>/i,'<head><meta http-equiv="Content-Security-Policy" content="'+csp+'">'));
    }
    await put(entry.name,bytes);
  }
}
for(const dir of dirs)await copyTree(dir);
for(const rel of ['index.html','workspace-update.json','workspace-update.js','studio.js','art.js','compiler.js','story-reader.js','story-guide.json','adaptation-long/manifest.json','adaptation-long/chapter1.json','adaptation-long/chapter11.json'])if(!hashes[rel])throw Error('Missing offline asset: '+rel);
for(const name of Object.keys(hashes).filter(x=>x.endsWith('.js'))){
  const js=await fs.readFile(path.join(dest,name),'utf8');
  for(const match of js.matchAll(/(?:from\s*|import\s*)['"](\.\/[^'"?]+)(?:\?[^'"]*)?['"]/g)){
    const target=path.posix.normalize(path.posix.join(path.posix.dirname(name),match[1]));
    if(!hashes[target])throw Error('Missing local module: '+name+' → '+target);
  }
}
const manifest=JSON.parse(await fs.readFile(path.join(dest,'adaptation-long/manifest.json'),'utf8'));
let pages=0;
for(const c of manifest.chapters||[]){
  pages+=Number(c.pageCount||0);
  for(const field of ['file','novelFile','outlineFile','manuscriptFile'])if(c[field]&&!hashes['adaptation-long/'+c[field]])throw Error('Missing chapter '+c[field]);
  for(const part of c.parts||[])if(!hashes['adaptation-long/'+part.file])throw Error('Missing storyboard '+part.file);
}
if((manifest.chapters||[]).length<12||pages<366)throw Error('Offline story catalog incomplete');
const pilot=JSON.parse(await fs.readFile(path.join(dest,"cheonmah.json"),"utf8"));pages+=pilot.pages.length;
const report={schema:1,edition:'OlOrh Studio bundled offline',files:hashes,chapters:manifest.chapters.length+1,illustratedPages:pages};
await fs.writeFile(path.join(dest,'bundled-inventory.json'),JSON.stringify(report,null,2));
console.log('Bundled '+Object.keys(hashes).length+' exact local files; '+report.chapters+' chapters / '+pages+' illustrated pages');
