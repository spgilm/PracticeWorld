/**
 * access-kit.js — Checks that run inside the page: sideways scrolling, small targets and text, and a walk through every
 * control with the Tab key. Used by access-everywhere.spec.js and by scripts/access-audit.js.
 */

/** Things that stick out past the edge of the open dialog or the page. Runs in the page. */
const overflow=()=>{
  const dialog=[...document.querySelectorAll("dialog[open]")].pop(), root=dialog||document.documentElement;
  if(root.scrollWidth<=root.clientWidth+1) return [];
  const edge=dialog?dialog.getBoundingClientRect().left+dialog.clientLeft+dialog.clientWidth:innerWidth, out=[];
  // A box that scrolls on its own, such as a wide table, may be wider inside.
  const scrolls=node=>{ for(let p=node.parentElement;p&&p!==root;p=p.parentElement) if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
  for(const node of root.querySelectorAll("*")){
    if(node.closest("svg")&&node.nodeName!=="svg") continue;
    const box=node.getBoundingClientRect();
    if(box.width&&box.height&&box.right>edge+1&&!scrolls(node)&&!(node.parentElement!==root&&node.parentElement.getBoundingClientRect().right>edge+1&&node.children.length)) out.push(node.nodeName.toLowerCase()+"."+String(node.className.baseVal??node.className).split(" ")[0]+" \""+node.textContent.trim().slice(0,24)+"\" +"+Math.round(box.right-edge));
  }
  return ["wider by "+(root.scrollWidth-root.clientWidth),...out.slice(0,5)];
};

/** Controls under 44 by 44 pixels and text under 13 pixels. Runs in the page. */
const sizes=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, targets=new Set(), small=new Set();
  const seen=node=>{ const s=getComputedStyle(node); return node.checkVisibility?.({visibilityProperty:true,opacityProperty:true})!==false&&s.clip!=="rect(0px, 0px, 0px, 0px)"; };
  for(const node of root.querySelectorAll("button,select,summary,input:not([type=hidden]),textarea,a[href]")){
    if(!seen(node)) continue;
    // A checkbox counts together with its label. Links inside a sentence are exempt.
    const whole=/checkbox|radio/.test(node.type)&&node.closest("label")||node, box=whole.getBoundingClientRect();
    if(!box.width||(node.nodeName==="A"&&getComputedStyle(node).display==="inline"&&node.parentElement.textContent.trim().length>node.textContent.trim().length+3)) continue;
    if(box.width<43.5||box.height<43.5) targets.add((node.getAttribute("aria-label")||whole.textContent||node.type||"").trim().replace(/\s+/g," ").slice(0,30)+" "+Math.round(box.width)+"x"+Math.round(box.height));
  }
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
    const p=n.parentElement;
    if(!n.data.trim()||p.closest("script,style,svg,option")||!seen(p)||p.getBoundingClientRect().width<8) continue;
    const size=parseFloat(getComputedStyle(p).fontSize);
    if(size<13) small.add(size.toFixed(1)+"px "+n.data.trim().slice(0,30));
  }
  return {targets:[...targets].slice(0,8),text:[...small].slice(0,6)};
};

/** Where the keyboard is now: which control, whether its outline shows and whether something covers it. Runs in the page. */
const stop=()=>{
  const node=document.activeElement;
  if(!node||node===document.body||node===document.documentElement) return null;
  node.dataset.tabSeen="1";
  const s=getComputedStyle(node), box=node.getBoundingClientRect(), label=(node.getAttribute("aria-label")||node.textContent||node.name||node.id||node.nodeName).trim().replace(/\s+/g," ").slice(0,40);
  const ring=s.outlineStyle!=="none"&&parseFloat(s.outlineWidth)>=2;
  const x0=Math.max(box.left,0), x1=Math.min(box.right,innerWidth), y0=Math.max(box.top,0), y1=Math.min(box.bottom,innerHeight);
  let covered=x1<=x0||y1<=y0, by="outside the window";
  if(!covered){
    const points=[[.5,.5],[.1,.15],[.9,.15],[.1,.85],[.9,.85]].map(([a,b])=>document.elementFromPoint(x0+(x1-x0)*a,y0+(y1-y0)*b));
    const mine=points.filter(p=>p&&(node.contains(p)||p.contains(node)&&!p.closest(".sticker-card,.tour-box")||node.closest("label")?.contains(p)));
    covered=!mine.length; by=points.find(p=>p)?.closest("[class]")?.className||"something";
  }
  return {label:node.nodeName.toLowerCase()+" \""+label+"\"",ring,covered,by:String(by.baseVal??by)};
};
/** Controls the Tab key never reached. Runs in the page. */
const missed=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, out=[], groups=new Set();
  for(const node of root.querySelectorAll("button,select,summary,input:not([type=hidden]),textarea,a[href],[tabindex]")){
    const seen=node.dataset.tabSeen; delete node.dataset.tabSeen;
    if(node.type==="radio"&&seen) groups.add(node.name);
    if(seen||node.disabled||node.tabIndex<0||node.closest("[inert],[aria-hidden=true]")||!node.getClientRects().length||getComputedStyle(node).visibility==="hidden") continue;
    if(node.type==="radio"||[...document.querySelectorAll("details:not([open])")].some(d=>d.contains(node)&&!d.querySelector("summary")?.contains(node))) continue;
    out.push(node.nodeName.toLowerCase()+" \""+(node.getAttribute("aria-label")||node.textContent||node.name).trim().slice(0,40)+"\"");
  }
  return out;
};
/** Presses Tab through the whole open screen and says what a keyboard user would run into. */
async function tabThrough(page,limit=260){
  const problems=[], rings=new Set(), covers=new Set();
  await page.evaluate(()=>{ document.querySelectorAll("[data-tab-seen]").forEach(n=>delete n.dataset.tabSeen); const d=[...document.querySelectorAll("dialog[open]")].pop(); if(!d){ document.activeElement?.blur(); getSelection()?.removeAllRanges(); scrollTo(0,0); } });
  let first=null, turns=0;
  for(let i=0;i<limit;i++){
    await page.keyboard.press("Tab");
    let at=await page.evaluate(stop);
    // A window that is still scrolling to the control gets a moment to arrive: up to a second on a busy test computer.
    for(let tries=0;at?.covered&&tries<4;tries++){ await page.waitForTimeout(250); at=await page.evaluate(stop); }
    if(!at){ if(++turns>1) break; continue; }
    if(!at.ring) rings.add(at.label);
    if(at.covered) covers.add(at.label+" by "+at.by);
    if(first===null) first=at.label;
  }
  if(rings.size) problems.push("no focus outline: "+[...rings].slice(0,5).join(", "));
  if(covers.size) problems.push("covered while focused: "+[...covers].slice(0,5).join(", "));
  const left=await page.evaluate(missed);
  if(left.length) problems.push("Tab never reaches "+left.length+": "+left.slice(0,5).join(", "));
  return problems;
}
/** Words split across two lines, such as "communicatio" and "n". Runs in the page. */
const splitWords=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, out=new Set();
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
    const parent=n.parentElement;
    // Headings meant only for screen readers are one pixel wide.
    if(!parent.getClientRects().length||parent.getBoundingClientRect().width<8||parent.closest("svg,a,script,style,textarea,select")) continue;
    for(const m of n.data.matchAll(/[A-Za-z’']{3,18}/g)){
      const range=document.createRange(); range.setStart(n,m.index); range.setEnd(n,m.index+m[0].length);
      if(new Set([...range.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.top))).size>1) out.add(m[0]);
    }
  }
  return [...out].slice(0,8);
};
/** Text that stays the same size when "Larger text" is on. Runs in the page. */
const fixedText=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, html=document.documentElement, nodes=new Set();
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()) if(n.data.trim()&&n.parentElement.getClientRects().length&&!n.parentElement.closest("svg,script,style,option,.sticker-card")) nodes.add(n.parentElement);
  const size=node=>parseFloat(getComputedStyle(node).fontSize), set=on=>{ html.classList.toggle("large-text",on); document.body.classList.toggle("large",on); };
  const list=[...nodes], had=html.classList.contains("large-text"); set(false); const small=list.map(size); set(true); const big=list.map(size); set(had);
  return [...new Set(list.filter((n,i)=>big[i]<small[i]*1.08&&big[i]<21).map((n)=>n.nodeName.toLowerCase()+"."+String(n.className).split(" ")[0]+" \""+n.textContent.trim().slice(0,24)+"\" "+size(n)+"px"))].slice(0,8);
};

/** The dark theme inverts the page, which axe can't see. These are the same steps the browser takes: invert(.92), then hue-rotate(180deg). */
function darkened([r,g,b]){
  const [x,y,z]=[r,g,b].map(c=>.92*(255-c)+.08*c), keep=c=>Math.max(0,Math.min(255,c));
  return [keep(-.574*x+1.43*y+.144*z),keep(.426*x+.43*y+.144*z),keep(.426*x+1.43*y-.856*z)];
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const light=color=>{ const [r,g,b]=color.map(c=>{ c/=255; return c<=.04045?c/12.92:((c+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
const ratio=(a,b)=>{ const [x,y]=[light(a),light(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05); };
/** Contrast in the dark theme for one pair that axe measured. The page behind everything is not inverted. */
const darkRatio=(fg,bg)=>ratio(darkened(rgb(fg)),bg.toLowerCase()==="#121417"?rgb(bg):darkened(rgb(bg)));
module.exports={overflow,sizes,tabThrough,splitWords,fixedText,darkened,ratio,darkRatio};
