// Death system: who is dead, how they fell, what killed them and what stays on the ground.
// Gore is for adults only; a child can never be turned into remains.
import {distinctFaces,rollFace} from './cheonmah-identity.js';

export const DEAD_POSES=['Dead sprawl','Dead twisted','Dead curled','Dead reach','Dead folded','Dead slumped'];
export const WOUNDS=['slash','stab','beheaded','arm','crushed'];
const rand=seed=>{let x=(seed>>>0)||7;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}};
const LOOKS=[['#4a5355','#a45547'],['#57402f','#b99a5b'],['#343e53','#cdb38a'],['#3d2b33','#8f3032'],['#46503a','#c9b184'],['#5a5a66','#d9dce0']];
export const canDie=a=>a.age!=='child'&&a.shape!=='child';
// One corpse: a pose, a wound and dead eyes. `n` keeps neighbours from repeating each other.
export function dieAs(a,seed,n=0,wound){if(!canDie(a))return a;const r=rand(seed+n*7919),how=wound||WOUNDS[(n+Math.floor(seed%5))%WOUNDS.length];
 return{...a,dead:{wound:how,eyes:r()<.5?'shut':'blank'},pose:DEAD_POSES[(n+seed%DEAD_POSES.length)%DEAD_POSES.length],view:DEAD_POSES[(n+seed%6)%6]==='Dead folded'?'back':'front',facing:r()<.5?'left':'right',weapon:'none',aura:0,expression:'closed',...(how==='arm'?{lostArm:r()<.5?'L':'R'}:{})}}
// A field of the fallen: distinct people, varied deaths, spread from far to near so they never stack.
export function battlefield(base,seed,count=7,pikes=0){const n=Math.max(0,Math.min(10-pikes,count)),faces=distinctFaces('fallen'+seed,n+pikes),r=rand(seed+31),out=[];
 const spots=[[140,610,.75],[570,600,.7],[360,640,.85],[130,690,1],[590,680,1],[340,730,1.15],[150,800,1.3],[580,780,1.3],[380,860,1.5],[660,640,.75]];
 for(let i=0;i<pikes;i++){const x=pikes===1?360:140+i*(440/(pikes-1));out.push({...base,id:'pike'+seed+'-'+i,name:'Head '+(i+1),dna:faces[n+i],x:Math.round(x+(r()-.5)*40),y:Math.round(560+r()*60),scale:1.35+r()*.3,pike:true,dead:{wound:'beheaded',eyes:r()<.5?'shut':'blank'},facing:r()<.5?'left':'right',weapon:'none'})}
 for(let i=0;i<n;i++){const [x,y,s]=spots[i],[cloth,trim]=LOOKS[(i+seed)%LOOKS.length];
  out.push(dieAs({...base,id:'dead'+seed+'-'+i,name:'Fallen '+(i+1),dna:faces[i],cloth,trim,face:i%8,hairStyle:['short','tied','long'][Math.floor(r()*3)],x:Math.round(x+(r()-.5)*50),y:Math.round(y+(r()-.5)*30),scale:s},seed,i))}
 return out}
