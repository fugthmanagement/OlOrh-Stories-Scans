// Full web workspace snapshots are explicitly trusted as OlOrh publisher updates.
// They are not APK updates and contain no Android native code.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'workspace-update.json');
const dirs=['adaptation','adaptation-long','beginning','worlds_after','constellations_daily_life','cheonmah','assets'];
const rootFile=/^(?!package(?:-lock)?\.json$|workspace-update\.json$|pocket-stories\.json$)[A-Za-z0-9._-]+\.(?:js|css|html|json|png|jpe?g|webp|svg)$/i;
const assetFile=/^[A-Za-z0-9._-]+\.(?:json|png|jpe?g|webp|svg|txt)$/i;
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=[];
async function add(rel){const bytes=await fs.readFile(path.join(root,rel));if(!bytes.length||bytes.length>16*1024*1024)throw Error('Invalid workspace asset size: '+rel);files.push({path:rel,bytes:bytes.length,sha256:hash(bytes)})}
async function walk(rel){let entries;try{entries=await fs.readdir(path.join(root,rel),{withFileTypes:true})}catch(e){if(e.code==='ENOENT')return;throw e}for(const ent of entries){if(!/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(ent.name)||ent.name.includes('..'))continue;const name=rel+'/'+ent.name;if(ent.isDirectory())await walk(name);else if(ent.isFile()&&assetFile.test(ent.name))await add(name)}}
for(const ent of await fs.readdir(root,{withFileTypes:true}))if(ent.isFile()&&rootFile.test(ent.name)&&!ent.name.includes('..'))await add(ent.name);
for(const dir of dirs)await walk(dir);
files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
const revision=hash(JSON.stringify(files.map(f=>[f.path,f.bytes,f.sha256])));
let old;try{old=JSON.parse(await fs.readFile(out,'utf8'))}catch{}
const sequence=old?.revision===revision?old.sequence:Math.max(0,Number(old?.sequence)||0)+1;
const index={schema:1,project:'fugthmanagement/OlOrh-Stories-Scans',sequence,revision,totalBytes:files.reduce((sum,f)=>sum+f.bytes,0),files};
if(index.files.length>900||index.totalBytes>128*1024*1024)throw Error('Workspace snapshot exceeds size limit');
for(const p of ['index.html','studio.js','reader-app.js','content-update.json','workspace-update.js'])if(!files.some(x=>x.path===p))throw Error('Incomplete workspace: '+p);
if(process.argv.includes('--check')){if(JSON.stringify(index)!==JSON.stringify(old))throw Error('Run node tools/workspace-manifest.mjs and commit workspace-update.json')}else await fs.writeFile(out,JSON.stringify(index)+'\n');
console.log('Workspace release '+sequence+': '+files.length+' files, '+index.totalBytes+' verified bytes, '+revision);
