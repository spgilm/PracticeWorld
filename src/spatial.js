(()=>{
"use strict";
const X=typeof module!=="undefined"?require("./explore.js"):globalThis.exploreKit;
const labels={home:["Kitchen counter","Sofa"],street:["Tree","Bench"],store:["Produce shelf","Display"],stock:["Stock cart","Boxes"],checkout:["Checkout counter","Bag rack"],bus:["Shelter","Bench"],cafe:["Table","Counter"],entry:["Coat rack","Console"],living:["Sofa","Bookshelf"],kitchen:["Counter","Table"],quiet:["Armchair","Lamp"]};
const dirs={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]},width=7,height=5;
function room(role,id){const n=X.map(role).find(n=>n.id===id);if(!n||!Object.hasOwn(labels,id))throw Error("Unknown room");return {role,id,width,height,label:n.label,props:labels[id].map((label,i)=>({id:"object-"+i,label,x:i?4:2,y:i?3:1})),npc:n.person?{name:n.person,x:5,y:1}:null};}
function same(a,b){return !!a&&!!b&&a.x===b.x&&a.y===b.y;}
function inside(p){return !!p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<width&&p.y<height;}
function blocked(r,p){return !inside(p)||r.props.some(o=>same(o,p))||same(r.npc,p);}
function start(role,id){room(role,id);return {role,id,x:0,y:4,paused:false,notice:"Explore at your own pace.",inspected:[]};}
function current(s){return room(s.role,s.id);}
function step(s,dir){if(!Object.hasOwn(dirs,dir))throw Error("Unknown direction");if(s.paused)return s;const [dx,dy]=dirs[dir],p={x:s.x+dx,y:s.y+dy};return blocked(current(s),p)?s:{...s,...p,notice:"Moved "+dir+"."};}
function route(r,from,to){if(blocked(r,from)||blocked(r,to))return null;const queue=[{p:from,path:[]}],seen=new Set([from.x+","+from.y]);for(let i=0;i<queue.length;i++){const {p,path}=queue[i];if(same(p,to))return path;for(const [dx,dy] of Object.values(dirs)){const n={x:p.x+dx,y:p.y+dy},k=n.x+","+n.y;if(!blocked(r,n)&&!seen.has(k)){seen.add(k);queue.push({p:n,path:[...path,n]});}}}return null;}
function walk(s,to){if(s.paused)return s;const path=route(current(s),s,to);if(!path)return s;return {...s,x:to.x,y:to.y,notice:path.length?"Moved to column "+(to.x+1)+", row "+(to.y+1)+".":"Already here."};}
function near(s,p){return !!p&&Math.abs(s.x-p.x)+Math.abs(s.y-p.y)===1;}
function approach(s,id){if(s.paused)return s;const r=current(s),target=id==="person"?r.npc:r.props.find(x=>x.id===id);if(!target)throw Error("Unknown target");if(near(s,target))return s;const paths=Object.values(dirs).map(([dx,dy])=>({x:target.x+dx,y:target.y+dy})).map(p=>({p,path:route(r,s,p)})).filter(x=>x.path!==null).sort((a,b)=>a.path.length-b.path.length);return paths.length?walk(s,paths[0].p):s;}
function inspect(s,id){if(s.paused)return s;const o=current(s).props.find(x=>x.id===id);if(!o)throw Error("Unknown object");if(!near(s,o))return {...s,notice:"Move closer to "+o.label+" to inspect it."};return {...s,inspected:[...new Set([...s.inspected,id])],notice:o.label+". You can look around or choose another activity."};}
function canTalk(s){return !s.paused&&near(s,current(s).npc);}
function pause(s){return {...s,paused:true};}
function resume(s){return {...s,paused:false};}
const api={room,start,current,step,route,walk,approach,inspect,canTalk,pause,resume,blocked,near,dirs};if(typeof module!=="undefined")module.exports=api;else globalThis.spatialKit=api;
})();