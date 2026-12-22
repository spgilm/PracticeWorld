/**
 * ui-picture-tiles.js — Big buttons that show the place they lead to. Used on Home, Places, Play, Skills and Staff.
 * Scenes are drawn only when a tile comes near the screen, so a page of thirty pictures still opens fast.
 * The picture is decoration: the button's own words stay its name.
 */
const pictureTiles=(()=>{
  "use strict";
  /** What each activity looks like: a scene from places-art.js and who is there. */
  const scenes=Object.freeze({
    cafe:["cafe","Riley"],friend:["park","Morgan"],bowling:["bowling","Player","Sam"],apartment:["home","Player"],
    snack:["kitchen","Player"],garden:["garden","Ray"],shop:["store","Player"],pet:["kennel","Nia"],
    play:["gameroom","Player","Nia"],town:["street","Priya"],day:["home","Player","Dana"],practice:["cafe","Player","Sofia"],skills:["warehouse","Robin","Player"],
    chapters:["office","Robin"],event:["street","Gus"],album:["library","Mei"],memory:["gameroom","Lena"],find:["home","Omar"],route:["bus","Andre"],sort:["laundromat","Casey"],
    lemonade:["park","Kwame"],"main-street":["street","Rosa"],stickers:["classroom","Jamie"],"ai-partner":["cafe","Lee"],
    recipes:["kitchen","Casey"],chores:["hallway","Pat"],"grocery-trip":["store","Taylor"],meds:["pharmacy","Mei"],time:["bus","Walt"],money2:["bank","Omar"],washer:["laundromat","Lena"],
    careers:["library","Jordan"],resume:["office","Priya"],application:["office","Jamie"],workday:["warehouse","Andre"],benefits:["bank","Drew"],
    conversations:["restaurant","Sam","Taylor"],phone:["home","Rosa"],video:["office","Lee"],texting:["home","Nia"],social:["library","Alex"],tone:["classroom","Jamie"],
    advocacy:["centerhall","Dana"],"talk-board":["classroom","Lena"],
    openInterviewStudio:["office","Robin","Player"],openMoneyPractice:["bank","Omar"],openTravelTraining:["bus","Player"],openMyMeeting:["centerhall","Player","Dana"],openFeelingsPractice:["park","Sofia","Kwame"],
    lessons:["classroom","Jordan","Alex"],academy:["classroom","Jamie","Pat"],"staff-lessons":["home","Pat","Walt"],"staff-practice":["kitchen","Casey","Rosa"]
  });
  let watcher=null;
  const waiting=new WeakMap();
  /** Runs a drawing job when its box is on or near the screen. */
  function whenNear(node,job){
    if(typeof IntersectionObserver!=="function"){ job(); return; }
    watcher??=new IntersectionObserver(entries=>{
      for(const e of entries) if(e.isIntersecting){ watcher.unobserve(e.target); waiting.get(e.target)?.(); waiting.delete(e.target); }
    },{rootMargin:"500px"});
    waiting.set(node,job); watcher.observe(node);
  }
  /** The picture part of a tile. `icon` shows instead when someone picks Simplify scenery. */
  function figure([setting,...people],icon){
    const box=el("span",undefined,"launch-figure picture-figure");
    box.setAttribute("aria-hidden","true"); box.dataset.setting=setting;
    if(icon) box.append(icon);
    whenNear(box,()=>{
      const scene=sceneWithPeople(setting,"picture-scene",people);
      // Closer in, so faces read at tile size. The floor stays in view.
      scene.setAttribute("viewBox",people.length>1?"120 44 474 316":"66 44 474 316");
      box.append(scene);
    });
    return box;
  }
  /** Turns a button into a picture tile and keeps its action, name and data. */
  function dress(button,scene,{icon,note}={}){
    const name=button.getAttribute("aria-label")||button.textContent.trim(), label=el("span",undefined,"launch-label");
    label.append(el("strong",name)); if(note) label.append(note);
    button.replaceChildren(figure(typeof scene==="string"?scenes[scene]||["street"]:scene,icon||button.querySelector("svg")),label);
    button.classList.add("picture-tile");
    return button;
  }
  return {scenes,figure,dress,has:id=>Object.hasOwn(scenes,id)};
})();
