/**
 * access-kit.js — Checks that run inside the page: sideways scrolling, small targets and text, and a walk through every
 * control with the Tab key. Used by access-everywhere.spec.js and by scripts/access-audit.js.
 */

/** Things that stick out past the edge of the open dialog or the page. Runs in the page. */
const overflow=()=>{
  const dialog=[...document.querySelectorAll("dialog[open]")].pop(), root=dialog||document.documentElement;
  // Safari's engine can keep the old width for a moment after a window gets a scroll bar. Laying it out once more settles that.
  if(dialog){ dialog.style.display="none"; void dialog.offsetWidth; dialog.style.display=""; void dialog.offsetWidth; }
  if(root.scrollWidth<=root.clientWidth+1) return [];
  const edge=dialog?dialog.getBoundingClientRect().left+dialog.clientLeft+dialog.clientWidth:innerWidth, out=[];
  // A box that scrolls on its own, such as a wide table, may be wider inside.
  const scrolls=node=>{ for(let p=node.parentElement;p&&p!==root;p=p.parentElement) if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
  for(const node of root.querySelectorAll("*")){
    if(node.closest("svg")&&node.nodeName!=="svg") continue;
    const box=node.getBoundingClientRect();
    if(box.width&&box.height&&box.right>edge+1&&!scrolls(node)&&!(node.parentElement!==root&&node.parentElement.getBoundingClientRect().right>edge+1&&node.children.length)) out.push(node.nodeName.toLowerCase()+"."+String(node.className.baseVal??node.className).split(" ")[0]+" \""+node.textContent.trim().slice(0,24)+"\" +"+Math.round(box.right-edge));
  }
  // Nothing past the edge: a margin, a pseudo-element or Safari's own counting. Show one child at a time to find which one does it.
  if(!out.length){
    /** Whether something makes the page wider than the screen. */
    const wide=()=>root.scrollWidth>root.clientWidth+1, path=[];
    for(let node=root;node;){
      const next=[...node.children].find(child=>{
        const others=[...node.children].filter(x=>x!==child), was=others.map(x=>x.style.display);
        others.forEach(x=>{ x.style.display="none"; });
        const still=wide();
        others.forEach((x,i)=>{ x.style.display=was[i]; });
        return still;
      });
      if(next){ const c=getComputedStyle(next); path.push(next.nodeName.toLowerCase()+"."+String(next.className.baseVal??next.className).split(" ")[0]+" m"+c.marginLeft+"/"+c.marginRight+" w"+Math.round(next.getBoundingClientRect().width)); }
      node=next;
    }
    out.push("because of "+(path.join(" > ")||"the window itself")+(path.length?' "'+root.textContent.trim().slice(0,20)+'"':""));
  }
  return ["wider by "+(root.scrollWidth-root.clientWidth),...out.slice(0,5)];
};

/** Controls under 44 by 44 pixels and text under 13 pixels. Runs in the page. */
const sizes=()=>{
  // A window grows out of its picture for a quarter of a second. It is measured at its full size.
  for(const move of document.getAnimations()) try{ move.finish(); }catch{ /* one that never ends */ }
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, targets=new Set(), small=new Set();
  /** Whether someone can see it, not only a screen reader. */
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
const splitWords=(options)=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, out=new Set();
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
    const parent=n.parentElement;
    // Headings meant only for screen readers are one pixel wide.
    if(!parent.getClientRects().length||parent.getBoundingClientRect().width<8||parent.closest("svg,a,script,style,textarea,select")) continue;
    const choice=options?.choices ? parent.closest("button,[role=button],summary") : null;
    if(options?.choices&&!choice) continue;
    for(const m of n.data.matchAll(options?.choices ? /[\p{L}’']{2,}/gu : /[A-Za-z’']{3,18}/g)){
      const range=document.createRange(); range.setStart(n,m.index); range.setEnd(n,m.index+m[0].length);
      if(new Set([...range.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.top))).size>1) {
        const full=choice?.textContent.replace(/\s+/g," ").trim();
        out.add(choice ? 'Split word “'+m[0]+'” in “'+full+'”' : m[0]);
      }
    }
  }
  return [...out].slice(0,8);
};
/** Text that stays the same size when "Larger text" is on. Runs in the page. */
const fixedText=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.body, html=document.documentElement, nodes=new Set();
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()) if(n.data.trim()&&n.parentElement.getClientRects().length&&!n.parentElement.closest("svg,script,style,option,.sticker-card")) nodes.add(n.parentElement);
  /** The letter size of one element, and a switch for larger text. */
  const size=node=>parseFloat(getComputedStyle(node).fontSize), set=on=>{ html.classList.toggle("large-text",on); document.body.classList.toggle("large",on); };
  const list=[...nodes], had=html.classList.contains("large-text"); set(false); const small=list.map(size); set(true); const big=list.map(size); set(had);
  return [...new Set(list.filter((n,i)=>big[i]<small[i]*1.08&&big[i]<21).map((n)=>n.nodeName.toLowerCase()+"."+String(n.className).split(" ")[0]+" \""+n.textContent.trim().slice(0,24)+"\" "+size(n)+"px"))].slice(0,8);
};

/** Buttons whose text, emoji or pictures stick out of their box. A picture laid behind the words on purpose doesn't count. Runs in the page. */
const spills=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("main");
  const out=[];
  for(const b of root.querySelectorAll("button")){
    const box=b.getBoundingClientRect();
    if(!box.width||!box.height||getComputedStyle(b).visibility==="hidden") continue;
    // Text that is shortened on purpose with "…" is measured by its own box, not by the hidden part.
    const shortened=[...b.querySelectorAll("*")].filter(e=>{ const s=getComputedStyle(e); return s.textOverflow==="ellipsis"&&s.overflowX!=="visible"; });
    const rects=shortened.map(e=>e.getBoundingClientRect());
    const walk=document.createTreeWalker(b,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    for(let n=walk.nextNode();n;n=walk.nextNode()){
      if(shortened.some(e=>e.contains(n))) continue;
      if(n.nodeType===1){ if(/^(img|svg)$/i.test(n.nodeName)&&getComputedStyle(n).position!=="absolute") rects.push(n.getBoundingClientRect()); continue; }
      const range=document.createRange(); range.selectNodeContents(n); rects.push(range.getBoundingClientRect());
    }
    const shown=rects.filter(r=>r.width);
    if(!shown.length) continue;
    const over=Math.max(...shown.map(r=>Math.max(box.left-r.left,r.right-box.right)));
    if(over>3) out.push((b.getAttribute("aria-label")||b.textContent).trim().replace(/\s+/g," ").slice(0,40)+" (+"+Math.round(over)+"px)");
  }
  return out;
};

/**
 * Buttons that hold their words badly without spilling: words that touch the edge, a tower of short lines, a picture under
 * the words, words cut off by the box, or a neighbor on top. Runs in the page. For the look-over by eye (scripts/all-screens.js).
 */
const crowded=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("main"), out=[], boxes=[];
  for(const b of root.querySelectorAll("button,summary")){
    const box=b.getBoundingClientRect(), style=getComputedStyle(b), folds=b.nodeName==="SUMMARY";
    // What sits in a folded section has a size but isn't shown.
    if(!box.width||!box.height||b.checkVisibility?.({visibilityProperty:true})===false||b.closest("svg")) continue;
    // A preview that ends in "…" on purpose, such as an email's first lines.
    const shortened=[...b.querySelectorAll("*")].some(e=>{ const c=getComputedStyle(e); return c.textOverflow==="ellipsis"||c.webkitLineClamp!=="none"; });
    const label=(b.getAttribute("aria-label")||b.textContent).trim().replace(/\s+/g," ").slice(0,60), words=[], pictures=[];
    /** Writes down one problem, with the button's words and its size. */
    const say=problem=>out.push(problem+": "+label+" ["+Math.round(box.width)+"x"+Math.round(box.height)+"]");
    const walk=document.createTreeWalker(b,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    for(let n=walk.nextNode();n;n=walk.nextNode()){
      if(n.nodeType===1){ if(/^(img|svg)$/i.test(n.nodeName)&&n.getBoundingClientRect().width) pictures.push(n); continue; }
      if(!n.data.trim()||n.parentElement.closest("svg")||n.parentElement.getBoundingClientRect().width<8) continue;
      const range=document.createRange(); range.selectNodeContents(n);
      words.push(...[...range.getClientRects()].filter(r=>r.width>1));
    }
    // The title bar, an Undo note and a new sticker stay put while the rest scrolls under them.
    if(!b.closest(".audio-tools-header,.undo-note,.sticker-card")) boxes.push([box,label,b]);
    if(!words.length) continue;
    const lines=new Set(words.map(r=>Math.round(r.top/6))).size, side=Math.min(...words.map(r=>Math.min(r.left-box.left,box.right-r.right))), end=Math.min(...words.map(r=>Math.min(r.top-box.top,box.bottom-r.bottom)));
    if(lines>=4&&box.width<200) say("tower of "+lines+" lines");
    if(side<4&&box.width>60&&!folds&&!shortened) say("words "+Math.round(side)+"px from the side");
    if(end<1&&!shortened) say("words "+Math.round(end)+"px from the top or bottom");
    if(b.scrollHeight>b.clientHeight+3&&style.overflowY!=="visible") say("words cut off by "+(b.scrollHeight-b.clientHeight)+"px");
    for(const p of pictures){
      const r=p.getBoundingClientRect();
      // A scene that fills the whole button is a background, so words belong on it.
      if(r.width*r.height>box.width*box.height*.55||getComputedStyle(p).position==="absolute") continue;
      if(words.some(w=>Math.min(w.right,r.right)-Math.max(w.left,r.left)>3&&Math.min(w.bottom,r.bottom)-Math.max(w.top,r.top)>5)) say("words over the picture");
    }
  }
  for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){
    const [a,one,x]=boxes[i], [b,two,y]=boxes[j];
    if(x.contains(y)||y.contains(x)) continue;
    if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>4&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4) out.push("on top of each other: "+one+" / "+two);
  }
  return [...new Set(out)].slice(0,20);
};

/** Buttons with a picture over centered words where the words that wrap line up on the left instead. Runs in the page. */
const crooked=()=>{
  const root=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("main"), out=[];
  for(const b of root.querySelectorAll("button")){
    const s=getComputedStyle(b);
    if(!b.getClientRects().length||!s.display.includes("flex")||s.flexDirection!=="column"||s.alignItems!=="center"||/center/.test(s.textAlign)) continue;
    const lines=[...b.querySelectorAll("*"),b].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).some(e=>{ const r=document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size>1; });
    if(lines) out.push(b.textContent.trim().replace(/\s+/g," ").slice(0,40));
  }
  return out;
};

/**
 * Presses every tab in the open window, inner ones too, and calls work(name) on each. The sweeps used to look only at the
 * page a window opens on. Pass the same `seen` set for all windows, so a tab shared by two of them is done once.
 */
const everyTab=async(page,seen,work)=>{
  for(let i=0;i<120;i++){
    const name=await page.evaluate(done=>{
      const d=[...document.querySelectorAll("dialog[open]")].pop(), title=d?.querySelector("h2")?.textContent||"";
      // Inner groups first: pressing an outer tab changes what is in them.
      for(const group of [...d?.querySelectorAll(".page-choices")||[]].reverse())
        for(const b of group.children){
          const key=title+" / "+group.getAttribute("aria-label")+" / "+b.textContent.trim();
          if(!b.getClientRects().length||done.includes(key)) continue;
          b.click();
          return key;
        }
      return null;
    },[...seen]);
    if(!name) return;
    seen.add(name);
    await page.waitForTimeout(120);
    await work(name);
  }
};

module.exports={overflow,sizes,tabThrough,splitWords,fixedText,spills,crowded,crooked,everyTab};
