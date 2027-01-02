#!/usr/bin/env node
// Build-only native artwork exporter. The Android app reads static images/text, not JavaScript.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { normalize, pageHeight } from '../../model.js';
import { renderPage } from '../../art.js';
import { presentPage, readingPassage } from '../../reading-edition.js';
import { renderScene } from '../../cheonmah-art.js';
import { directChapter } from '../../cheonmah-director.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const opt=Object.fromEntries(process.argv.slice(2).reduce((a,s,i,arr)=>{if(s.startsWith('--'))a.push([s.slice(2),arr[i+1]?.startsWith('--')?true:arr[i+1]??true]);return a},[]));
const revision=String(opt.revision||process.env.GITHUB_SHA||spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).stdout?.trim()||'');
if(!/^[a-f0-9]{7,64}$/.test(revision))throw Error('Missing source revision; supply --revision or GITHUB_SHA');
const out=path.resolve(String(opt.out||path.join(root,'native-reader'))), release=path.resolve(String(opt['release-dir']||path.join(path.dirname(out),'native-release')));
if(out===release||release.startsWith(out+path.sep)||out===root||release===root)throw Error('Output and release must be separate generated directories');
const jobs=Math.max(1,Math.min(4,Number(opt.jobs||2))),width=720, maxHeight=3600, quality=.79;
const req=createRequire(import.meta.url), playwright=req(process.env.PLAYWRIGHT_MODULE||'playwright');
const epoch=new Date('2000-01-01T00:00:00Z');
const hash=b=>createHash('sha256').update(b).digest('hex'), json=s=>Buffer.from(JSON.stringify(s,null,2)+'\n');
const read=f=>fs.readFile(path.join(root,f),'utf8').then(JSON.parse);
async function write(base,file,bytes){const f=path.join(base,file);await fs.mkdir(path.dirname(f),{recursive:true});await fs.writeFile(f,bytes);await fs.utimes(f,epoch,epoch);return {path:file,bytes:bytes.length,sha256:hash(bytes)}}
function safe(id){id=String(id);if(!/^[a-zA-Z0-9_.-]+$/.test(id)||id==='.'||id==='..')throw Error('Invalid ID '+id);return id}
const manifest=await read('adaptation-long/manifest.json'), source=await read('cheonmah-story.json'), first=await read('cheonmah.json');
const cheonRaw=(await fs.readFile(path.join(root,'story/cheonmah.txt'),'utf8')).replace(/^\uFEFF/,'');
// Manuscript metadata (e.g. @rank) precedes the first chapter and is not a chapter itself.
// Keep the actual chapter bodies byte-for-byte apart from trailing whitespace; still reject
// unexpected preamble text and any mismatch between authored and illustrated chapter titles.
const cheonHeadings=[...cheonRaw.matchAll(/^# ([^\r\n]+)$/gm)];
if(!cheonHeadings.length)throw Error('Cheon-Mah manuscript has no chapter headings');
const preamble=cheonRaw.slice(0,cheonHeadings[0].index);
if(preamble.split(/\r?\n/).some(line=>line.trim()&&!/^@rank\s+[^=\r\n]+\s*=\s*[^\r\n]+$/i.test(line.trim())))throw Error('Unexpected Cheon-Mah manuscript preamble');
const cheonManuscript=cheonHeadings.map((heading,i)=>cheonRaw.slice(heading.index,cheonHeadings[i+1]?.index??cheonRaw.length));
if(cheonManuscript.length!==source.chapters.length||cheonHeadings.some((h,i)=>h[1]!==source.chapters[i].title))throw Error('Cheon-Mah manuscript/illustrated chapter mismatch');
function cheonText(i){return cheonManuscript[i].trimEnd()+'\n'}
const mael={id:'maelstory',title:manifest.title,description:manifest.description,chapters:[]};
const cheon={id:'cheonmah',title:source.title,description:'Original Wuxia story',chapters:[]};
const tasks=[];
for(const c of manifest.chapters){const novel=await read('adaptation-long/'+safe(c.novelFile));if(!Array.isArray(novel.content))throw Error('Missing novel '+c.chapter);let pages=[];for(const p of c.parts||[]){const raw=await read('adaptation-long/'+safe(p.file));const project=normalize({...raw,pages:raw.pages.map(p=>presentPage(p,c.chapter))});if(project.pages.length!==p.pageCount||p.firstPage!==pages.length+1)throw Error(`Incomplete batch ${p.file}`);// Normalizer creates random editor IDs; stable source-derived IDs keep the build raster reproducible.
for(const [j,page] of project.pages.entries()){const original=raw.pages[j];page.id=original.id||`mael-${c.chapter}-page-${p.firstPage+j}`;page.panels.forEach((panel,k)=>{panel.id=original.panels?.[k]?.id||`${page.id}-panel-${k}`;panel.layers.forEach((layer,l)=>{layer.id=`${panel.id}-layer-${l}`})})}pages.push(...project.pages)}if(pages.length!==(c.pageCount||0))throw Error(`Page count mismatch ${c.chapter}`);mael.chapters.push({id:safe(c.chapter),number:c.chapter,title:c.title,pageCount:pages.length,pages:[],textBody:novel.content.map((v,i)=>readingPassage(c.chapter,i,v)).join('\n\n')+'\n',source:c.source});tasks.push([mael,mael.chapters.at(-1),pages.map(p=>({kind:'mael',page:p}))]);}
for(const [i,c] of source.chapters.entries()){const b=i===0?first:directChapter(source,i+1);if(b.pages.length!==c.pages.length)throw Error('Cheon-Mah page count mismatch');cheon.chapters.push({id:String(i+1),number:i+1,title:c.title,pageCount:b.pages.length,pages:[],textBody:cheonText(i)});tasks.push([cheon,cheon.chapters.at(-1),b.pages.map(p=>({kind:'cheon',page:p}))]);}
const browser=await playwright.chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const render=async(browserPage,panels,background)=>{
 const result=await browserPage.evaluate(async({panels,background,width,quality})=>{const h=panels.reduce((n,p)=>n+p.height+p.gap,0);const canvas=document.createElement('canvas');canvas.width=width;canvas.height=h;const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle=background;ctx.fillRect(0,0,width,h);let y=0;for(const p of panels){const url=URL.createObjectURL(new Blob([p.svg],{type:'image/svg+xml'}));try{let im=new Image();im.src=url;await im.decode();if(!im.naturalWidth||!im.naturalHeight)throw Error('Empty SVG');ctx.drawImage(im,0,y,width,p.height)}finally{URL.revokeObjectURL(url)}y+=p.height+p.gap}const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));if(!blob||blob.type!=='image/webp')throw Error('WebP encode failed');const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)});return {data:data.split(',')[1],height:h,width};},{panels,background,width,quality});
 const bytes=Buffer.from(result.data,'base64');if(bytes.length<1000||bytes.subarray(0,4).toString()!=='RIFF'||bytes.subarray(8,12).toString()!=='WEBP')throw Error('Invalid raster output');return {...result,bytes};
};
function segments(entry){if(entry.kind==='mael'){const h=pageHeight(entry.page);if(h>maxHeight)throw Error('Unexpected oversized Mael page; split at panels before exporting');return [[{height:h,gap:0,svg:renderPage(entry.page)}]]}let list=[],group=[],h=0;for(const scene of entry.page.scenes){const height=scene.height,gap=28;if(group.length&&h+height+gap>maxHeight){list.push(group);group=[];h=0}group.push({height,gap,scene});h+=height+gap;}if(group.length)list.push(group);return list}
try{
 await fs.mkdir(out,{recursive:true});await fs.mkdir(release,{recursive:true});let done=0,total=tasks.reduce((n,[,,p])=>n+p.length,0);
 const workers=await Promise.all(Array.from({length:jobs},async()=>{const p=await browser.newPage();await p.goto('about:blank');return p}));
 for(const [story,c,entries] of tasks){const base=`stories/${story.id}/chapters/${c.id}`;c.text=await write(out,`${base}/novel.txt`,Buffer.from(c.textBody));delete c.textBody;
 let cursor=0;const rows=new Array(entries.length);
 await Promise.all(workers.map(async bp=>{while(cursor<entries.length){const index=cursor++,entry=entries[index];const groups=segments(entry),meta=[];for(const [part,group] of groups.entries()){const id=String(index+1).padStart(4,'0')+(groups.length>1?'-'+String(part+1).padStart(2,'0'):'');const inputs=group.map(g=>({height:g.height,gap:g.gap,svg:g.svg||renderScene(g.scene)}));const bitmap=await render(bp,inputs,entry.kind==='mael'?'#fffdf9':'#090b10');const m=await write(out,`${base}/pages/${id}.webp`,bitmap.bytes);meta.push({id,...m,width:bitmap.width,height:bitmap.height,page:index+1,part:part+1,partCount:groups.length});}rows[index]=meta;done++;if(done%10===0||done===total)console.log(`Rendered ${done}/${total} original pages`);}}));
 c.pages=rows.flat();c.imageCount=c.pages.length;c.bundled=true;
 const archiveName=`chapter-${story.id}-${c.id}.zip`,archivePath=path.join(release,archiveName);await fs.rm(archivePath,{force:true});const files=[c.text.path,...c.pages.map(p=>p.path)];const zip=spawnSync('zip',['-q','-X','-6',archivePath,...files],{cwd:out,encoding:'utf8'});if(zip.status!==0)throw Error('ZIP failed '+zip.stderr);const test=spawnSync('unzip',['-tq',archivePath],{encoding:'utf8'});if(test.status!==0)throw Error('ZIP verification failed '+test.stderr);const bytes=await fs.readFile(archivePath);c.archive={url:`https://github.com/fugthmanagement/OlOrh-Stories-Scans/releases/download/android-preview-${revision.slice(0,7)}/${archiveName}`,bytes:bytes.length,sha256:hash(bytes)};
 console.log(`${story.id} ${c.id}: ${c.pageCount} original pages, ${c.imageCount} native images · ${Math.round(bytes.length/1024)} KiB`);
 }
 const catalog={schemaVersion:1,version:revision,stories:[mael,cheon],pageCount:tasks.reduce((n,[,c])=>n+c.pageCount,0),imageCount:tasks.reduce((n,[,c])=>n+c.imageCount,0)};
 await write(out,'catalog.json',json(catalog));const feed=structuredClone(catalog);for(const s of feed.stories)for(const c of s.chapters)c.bundled=false;await write(release,'native-catalog.json',json(feed));console.log(`Verified ${catalog.pageCount} authored pages, ${catalog.imageCount} raster images across ${tasks.length} chapters.`);
}finally{await browser.close()}
