import{buildDrawingNotes,validateDrawingNotes,CAMERAS,MOTIONS,SURFACES,LETTERING}from './drawing-notes.js?v=1.17';
import{inspectManuscript}from './compiler.js?v=1.17';
const $=id=>document.getElementById(id);
const fields=['scene','cast','camera','action','gesture','expression','environment','aftermath','lettering','motion','surface','strength'];
const pretty={auto:'Automatic',wide:'Wide / establish',medium:'Medium shot',close:'Close-up',detail:'Detail insert','over-shoulder':'Over shoulder','low-angle':'Low angle','high-angle':'High angle',selective:'Only essential narration',speech:'Speech, not narration',silent:'Silent visual action',environment:'Environmental lettering',none:'No motion effect','head-turn':'Head turn',stride:'Movement / stride',takeoff:'Jump / push-off',landing:'Landing',impact:'Impact / deflection',sweep:'Swing / sweep'};
export function initDrawingNotes({metadata,download}){
 let script=null,spans=[],selected=0;
 const help=s=>$('drawing-summary').textContent=s;
 function inspect(){return inspectManuscript($('compile-text').value,metadata()).paragraphs}
 function generate(show=true){try{spans=inspect();script=buildDrawingNotes(spans);selected=0;if(show){$('drawing-editor').hidden=false;fill();help(spans.length+' source-linked drawing notes. Select a passage, then refine camera, action, contact and lettering.')}return script}catch(e){help(e.message);return null}}
 function fill(){if(!script)return;const select=$('drawing-passage');select.replaceChildren(...spans.map((s,i)=>new Option((i+1)+' · '+s.text.trim().replace(/\s+/g,' ').slice(0,65),i)));select.value=String(selected);loadRow()}
 function loadRow(){const n=script?.notes[selected];if(!n)return;$('drawing-source').textContent=spans[selected]?.text||'';for(const key of fields)$('drawing-'+key).value=key==='cast'?n.cast.join(', '):String(n[key]??'')}
 function update(){if(!script?.notes[selected])return;const n=script.notes[selected];for(const key of fields){let v=$('drawing-'+key).value;n[key]=key==='cast'?v.split(',').map(s=>s.trim()).filter(Boolean).slice(0,8):key==='strength'?+v:v}script=validateDrawingNotes(script,spans)}
 for(const [name,values] of [['camera',CAMERAS],['motion',MOTIONS],['surface',SURFACES],['lettering',LETTERING],['strength',[1,2,3]]])$('drawing-'+name).replaceChildren(...values.map(v=>new Option(pretty[v]||v,v)));
 $('drawing-generate').onclick=()=>generate();$('drawing-passage').onchange=()=>{update();selected=+$('drawing-passage').value;loadRow()};for(const key of fields)$('drawing-'+key).addEventListener('change',update);
 $('drawing-export').onclick=async()=>{try{const notes=current();if(!notes)return;await download(new Blob([JSON.stringify(notes,null,2)],{type:'application/json'}),'OlOrh-Drawing-Notes.json');help('Detailed drawing notes exported separately from the original novel.')}catch(e){help(e.message)}};
 $('drawing-import').onclick=()=>$('drawing-file').click();$('drawing-file').onchange=async()=>{try{const f=$('drawing-file').files[0];if(!f||f.size>4*1024*1024)throw Error('Choose a drawing-notes JSON file under 4 MB.');spans=inspect();script=validateDrawingNotes(JSON.parse(await f.text()),spans);selected=0;$('drawing-editor').hidden=false;fill();help('Restored matching source-linked notes.')}catch(e){help(e.message)}finally{$('drawing-file').value=''}};
 function current(){const found=inspect();if(script){try{update();script=validateDrawingNotes(script,found);spans=found;return script}catch{help('Manuscript changed. Rebuilt matching drawing notes; previous notes were not applied to another passage.')}}spans=found;script=buildDrawingNotes(spans);selected=0;if(!$('drawing-editor').hidden)fill();return script}
 return {current,generate};
}
