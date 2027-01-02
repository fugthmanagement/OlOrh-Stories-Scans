// Fight planner (GOAP): finds a chain of moves that takes a guarded, distant opponent down.
import {makeActor,makeScene} from './cheonmah-art.js';
const move=(name,need,gives,cost,pose,reaction,effect,sfx)=>({name,need,gives,cost,pose,reaction,effect,sfx});
export const MOVES=[
 move('Close in',{range:'far'},{range:'close'},1,'Sprint','Guard','wind','TAT TAT'),
 move('Leap in',{range:'far'},{range:'close'},1.4,'Dive strike','Block','wind','HUP'),
 move('Break guard',{range:'close',guard:true},{guard:false},1,'Lunge punch','Block','impact','TOK'),
 move('Sweep the legs',{range:'close',guard:true},{guard:false},1.2,'Low sweep','Jump','impact','SWEEP'),
 move('Rising kick',{range:'close',guard:false,air:false},{air:true},1,'Rising kick','Launched','slash','KWAA'),
 move('Palm launch',{range:'close',guard:false,air:false},{air:true},1.2,'Palm strike','Launched','impact','BOOM'),
 move('Air finisher',{air:true},{down:true,air:false},1,'Flying kick','Launched','impact','KRAAK'),
 move('Rising slash',{range:'close',guard:false,air:false},{down:true},2.4,'Rising slash','Knocked back','slash','KAANG')
];
export function planMoves(seed=1){
 let a=(seed>>>0)||1;const rnd=()=>(a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296;
 const costs=MOVES.map(m=>m.cost+rnd()*1.5),open=[{s:{range:'far',guard:true,air:false,down:false},path:[],cost:0}],seen=new Set();
 while(open.length){open.sort((x,y)=>x.cost-y.cost);const n=open.shift(),key=JSON.stringify(n.s);
  if(n.s.down)return n.path;if(seen.has(key))continue;seen.add(key);
  MOVES.forEach((m,i)=>{if(Object.entries(m.need).every(([k,v])=>n.s[k]===v))open.push({s:{...n.s,...m.gives},path:[...n.path,m],cost:n.cost+costs[i]})})}
 return []}
export function planFight(attacker,defender,{seed=1,background='Courtyard',era='ancient'}={}){
 const A=attacker||makeActor(0),B=defender||makeActor(3),base=(who,p)=>({...who,id:who.id+'-f'+p.k,shot:'full',view:'side',...p});
 return planMoves(seed).map((m,k)=>{const armed=m.pose==='Rising slash'?'drawn':'none',up=m.reaction==='Launched';
  return makeScene({title:'Fight · '+m.name,background,era,height:960,seed:seed*31+k,effect:m.effect,sfx:m.sfx,actors:[
   base(A,{k,x:up?180:235,y:m.pose==='Dive strike'||m.pose==='Flying kick'?400:520,scale:2.5,facing:'right',pose:m.pose,expression:'shout',weapon:armed}),
   base(B,{k,x:up?500:545,y:up?360:500,scale:up?1.5:1.9,facing:'left',pose:m.reaction,expression:'grit',weapon:armed})]})})}
