// Produce a data-only versioned release manifest. Run after changing any story
// JSON, then include content-update.json in the same GitHub push.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import{allowedContentPath,canonicalFiles,validateBundle,validateUpdate}from '../content-store.js';
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'content-update.json');
const files=[],rows=[];
async function walk(relative=''){for(const d of await fs.readdir(path.join(root,relative),{withFileTypes:true})){const f=path.posix.join(relative,d.name);if(d.isDirectory()){if(relative||['adaptation','adaptation-long','beginning','worlds_after','constellations_daily_life'].includes(f))await walk(f)}else if(d.isFile()&&allowedContentPath(f)){const bytes=await fs.readFile(path.join(root,f));files.push({path:f,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});rows.push([f,bytes.toString('utf8')])}}}
await walk();files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
const revision=createHash('sha256').update(JSON.stringify(canonicalFiles(files))).digest('hex');
let old=null;try{old=JSON.parse(await fs.readFile(out,'utf8'))}catch{}
const sequence=old?.revision===revision?old.sequence:(Number.isInteger(old?.sequence)?old.sequence:0)+1;
const index={schema:1,project:'fugthmanagement/OlOrh-Stories-Scans',sequence,revision,totalBytes:files.reduce((s,f)=>s+f.bytes,0),files};
await validateUpdate(index);const counts=validateBundle(index,rows);
if(process.argv.includes('--check')){if(JSON.stringify(index)!==JSON.stringify(old))throw Error('Run node tools/content-manifest.mjs and commit the refreshed content-update.json.')}
else await fs.writeFile(out,JSON.stringify(index)+'\n');
console.log('Content release '+sequence+': '+files.length+' files, '+index.totalBytes+' bytes, '+counts.chapters+' chapters, '+counts.pages+' pages. '+revision);
