// Murim power scale, weakest to strongest. Stories use: "@rank jin = Transcendent" or "jin rank Peak Master".
// `aura` is how strong the ki glow is when that character is drawn (0 = none).
export const RANKS=[
 {id:'mortal',name:'Mortal',aura:0,about:'No trained ki. A starving orphan starts here.'},
 {id:'third',name:'Third Rate',aura:0,about:'Knows forms; ki is barely felt.'},
 {id:'second',name:'Second Rate',aura:0,about:'Circulates ki; stronger than any ordinary soldier.'},
 {id:'first',name:'First Rate',aura:1,about:'Sends ki through fists and blade.'},
 {id:'peak',name:'Peak Master',aura:1,about:'Wraps a weapon in visible sword energy.'},
 {id:'superpeak',name:'Super Peak',aura:1,about:'Sword energy holds its shape; a sect elder.'},
 {id:'transcendent',name:'Transcendent',aura:2,about:'Body reborn; ki answers thought.'},
 {id:'absolute',name:'Absolute Master',aura:2,about:'One person who can turn a battlefield.'},
 {id:'profound',name:'Profound Heaven Realm',aura:2,about:'Moves the energy of the world around them.'},
 {id:'divine',name:'Divine Realm',aura:3,about:'A legend sects are founded around.'},
 {id:'demongod',name:'Demon God',aura:3,about:'Summit of the demonic path. Only the first Heavenly Demon reached it.'}
];
const key=t=>String(t||'').toLowerCase().replace(/[^a-z]/g,'');
export function rankOf(text){const k=key(text);return k?RANKS.find(r=>r.id===k||key(r.name)===k||key(r.name)===k+'master'||key(r.name)===k+'realm')||null:null}
export const rankPattern=()=>RANKS.map(r=>r.name).sort((a,b)=>b.length-a.length).join('|');
