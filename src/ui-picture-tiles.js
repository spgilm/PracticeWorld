/**
 * ui-picture-tiles.js — Big buttons with a picture of what they open. An activity has its poster (src/posters.js). A story, a course
 * or a job task shows the place where it happens and who is there. "Riley/cup" is Riley holding a cup.
 * Scenes are drawn only when a tile comes near the screen, so a page of thirty pictures still opens fast.
 * The picture is decoration: the button's own words stay its name.
 */
const pictureTiles=(()=>{
  "use strict";
  let watcher=null;
  const waiting=new WeakMap();
  /** Runs a drawing job when its box is on or near the screen. */
  function whenNear(node,job){
    if(typeof IntersectionObserver!=="function"){ job(); return; }
    /** Runs each waiting job once its box comes within 500 pixels of the screen. */
    watcher??=new IntersectionObserver(entries=>{
      // A box that has come near: stop watching it and draw it.
      for(const e of entries) if(e.isIntersecting){ watcher.unobserve(e.target); waiting.get(e.target)?.(); waiting.delete(e.target); }
    },{rootMargin:"500px"});
    waiting.set(node,job); watcher.observe(node);
  }
  /**
   * The picture part of a tile. `icon` shows instead when someone picks Simplify scenery.
   * Tiles stay in daylight, so a place is easy to recognize at any hour. `wide` shows the whole scene, and `low` is for a
   * tile that is twice as wide as it is high.
   * @param {string|string[]} what An activity's name, for its poster or its scene, or a scene: a place and who is there.
   */
  function figure(what,{icon,wide=false,low=false,phase="day"}={}){
    const box=el("span",undefined,"launch-figure picture-figure");
    box.setAttribute("aria-hidden","true");
    if(icon) box.append(icon);
    const name=typeof what==="string"?posters.find(what):null;
    if(name){
      const img=el("img",undefined,"picture-scene poster");
      img.alt=""; img.width=400; img.height=300; img.loading="lazy"; img.decoding="async"; img.src=posters.file(name);
      // Without the picture, the small icon takes its place. The name under it is always there.
      img.addEventListener("error",()=>{ img.remove(); box.classList.add("no-poster"); });
      box.append(img); box.dataset.poster=name;
      return box;
    }
    const [setting,...people]=typeof what==="string"?["street"]:what;
    box.dataset.setting=setting;
    /** Draws the people and pets once the tile is near the screen. */
    whenNear(box,()=>{
      const crowd=people.filter(p=>!p.startsWith("pet:")), pets=people.filter(p=>p.startsWith("pet:"));
      const named=crowd.map(p=>{ const [name,doing]=p.split("/"); return doing?{name,doing}:name; });
      const scene=sceneWithPeople(setting,"picture-scene",named,{phase,season:practiceSky.now().season});
      // Closer in, so faces read at tile size. The floor stays in view, and nobody's head is cut off.
      const [x]=hobbyArt.spots(scene.dataset.setting,crowd.length)?.[0]||[262];
      const width=low?600:500, left=crowd.length>1?(720-width)/2:Math.max(0,Math.min(720-width,x-width*.4));
      scene.setAttribute("viewBox",wide?"20 40 680 320":left+" 60 "+width+" 300");
      /** Each pet stands in front of the people, side by side. */
      pets.forEach((pet,i)=>{
        const holder=document.createElementNS("http://www.w3.org/2000/svg","g");
        holder.setAttribute("transform","translate("+(388+i*78)+" 322)");
        holder.innerHTML=petCare.art(pet.slice(4),"older"); scene.append(holder);
      });
      box.append(scene);
    });
    return box;
  }
  /** Turns a button into a picture tile and keeps its action, name and data. */
  function dress(button,scene,{icon,note,wide,low,poster}={}){
    const name=button.getAttribute("aria-label")||button.textContent.trim(), label=el("span",undefined,"launch-label");
    label.append(el("strong",name)); if(note) label.append(note);
    const drawn=[poster,scene].map(x=>typeof x==="string"?posters.find(x):null).find(Boolean);
    button.replaceChildren(figure(drawn||scene,{icon:icon||button.querySelector("svg"),wide,low}),label);
    button.classList.add("picture-tile");
    // The bar with the name has the poster's own color, so an activity is easy to find again by its color, too.
    if(drawn){ const {color,words}=posters.bar(drawn); button.style.setProperty("--bar",color); button.style.setProperty("--bar-words",words); }
    return button;
  }
  return {figure,dress,has:posters.has};
})();
