// story/cheonmah.txt -> cheonmah-story.json -> cheonmah.json (chapter 1), all through the director.
import fs from 'node:fs/promises';
import {parseStory,directChapter} from '../cheonmah-director.js';
const at=f=>new URL('../'+f,import.meta.url);
const story=parseStory(await fs.readFile(at('story/cheonmah.txt'),'utf8'),'Cheon-Mah');
// Page flags live beside the text so the story file stays easy to write.
for(const chapter of story.chapters)for(const page of chapter.pages){const m=page.title.match(/^(.*?)\s*\[(.+)\]$/);if(!m)continue;page.title=m[1];for(const flag of m[2].split(',').map(x=>x.trim())){const [k,v]=flag.split(' ');if(k==='scarf')page.scarf=true;else (page[k]??=[]).push(v)}}
await fs.writeFile(at('cheonmah-story.json'),JSON.stringify(story,null,1)+'\n');
await fs.writeFile(at('cheonmah.json'),JSON.stringify(directChapter(story,1))+'\n');
for(const [i,c] of story.chapters.entries())console.log('Chapter',i+1,c.title,c.pages.length,'pages',c.pages.reduce((n,p)=>n+p.beats.length,0),'panels');
