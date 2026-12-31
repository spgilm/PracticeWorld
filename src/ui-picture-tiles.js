/**
 * ui-picture-tiles.js — Big buttons that show the place they lead to. Used on every page of the main menu.
 * Scenes are drawn only when a tile comes near the screen, so a page of thirty pictures still opens fast.
 * The picture is decoration: the button's own words stay its name.
 */
const pictureTiles=(()=>{
  "use strict";
  /** What each activity looks like: a scene from places-art.js and who is there. "Riley/cup" is Riley holding a cup. */
  const scenes=Object.freeze({
    "cross-street":["crossing","Player/point"],
    "ride-bus":["bus","Player","Nia"],
    "my-door":["home","Player"],
    "interview-ride":["home","Player/phone","Nia"],
    "interview-day":["office","Player"], "plan-meeting":["centerhall","Jamie/clipboard","Player"], "my-ride":["street","Player/phone"], "loud-work":["warehouse","Player/ears","Pat"], "should-answer":["home","Player/phone"], "lost-phone":["library","Player/think"], "share-screen":["office","Player/think"], "fair-day":["blockparty","Player/wave","Kwame"], "dog-walk":["park","Player","pet:dog"], camping:["garden","Player/bag","Omar/wave"],
    "let-me-try":["kitchen","Player/bowl","Kwame"],
    "other-helper":["home","Player","Robin/wave"],
    "find-group":["centerhall","Player/think","Nia/wave","Omar"],
    "power-out":["home","Player/think","Omar"],
    "lost-keys":["street","Player/think","Robin/wave"],
    karaoke:["cafe","Player/wave","Kwame/shrug"],
    "broken-talker":["home","Player/shrug","Nia"],
    elevator:["hallway","Player","Harjit/wave"],
    "laundromat":["laundromat","Player/basket","Ray"],
    "strange-call":["home","Player/phone"],
    "haircut":["salon","Player","Tomas"],
    "smoke-alarm":["kitchen","Player","Nia"],
    "order-counter":["cafe","Player","Morgan/tray"],
    "call-work":["home","Player/phone","Sofia"],
    "join-in":["centerhall","Player/wave","Kwame","Ines"],
    "first-shift":["store","Player/wave","Sofia"],
    "check-in":["clinic","Player","Dana/clipboard"],
    "pay-checkout":["checkout","Player/bag","Mei"],
    cafe:["cafe","Riley"],friend:["park","Morgan/wave"],bowling:["bowling","Player/ball","Sam/wave"],apartment:["home","Player/wave"],
    snack:["kitchen","Player"],garden:["garden","Ray"],shop:["store","Player"],pet:["park","Nia/wave","pet:dog","pet:cat"],
    play:["gameroom","Player/controller","Nia/wave"],town:["street","Priya/wave"],day:["home","Player/cup","Dana"],practice:["cafe","Player/wave","Sofia/cup"],skills:["warehouse","Robin/clipboard","Player/box"],
    "body-map":["clinic","Player/point","Casey"],paint:["studio","Player/brush"],comic:["classroom","Ines/wave","Player"],"scene-maker":["park","Player/wave","Rosa","Walt"],jigsaw:["gameroom","Walt/wave"],words:["library","Kofi/book"],together:["gameroom","Player/wave","Bea/wave"],"my-garden":["garden","Player/can"],"pet-school":["park","Player","pet:dog","pet:rabbit"],surprise:["street","Gus/wave","Player"],"cook-along":["kitchen","Player/bowl"],"place-sounds":["cafe","Player","Bea/cup"],"health-cards":["clinic","Priya/clipboard","Player"],"calm-plan":["park","Player"],movement:["gym","Player/wave","Drew"],"wind-down":["home","Player/book"],"food-labels":["store","Player/box"],"my-apartment":["home","Player/wave"],"street-walk":["street","Player/wave"],"town-map":["bus","Player/phone","Priya"],decide:["library","Player/think","Lee"],voting:["centerhall","Player","Dana/clipboard"],letters:["office","Player/brush"],"home-choice":["leasing","Drew/clipboard","Player"],celebrate:["street","Morgan/wave","Rosa/tray"],"work-supports":["office","Pat","Player/point"],"job-tasks":["warehouse","Player/box","Kwame"],"music-maker":["music","Nia/wave","Kwame"],"make-story":["classroom","Mei/brush","Lee/think"],chapters:["office","Robin/clipboard"],event:["street","Gus/wave"],album:["library","Mei/phone"],memory:["gameroom","Lena"],find:["home","Omar"],route:["bus","Andre/phone"],
    "my-home":["kitchen","Player/basket","Omar"],"out-in-town":["bus","Player/bag","Priya/wave"],"people-feelings":["park","Player","Lena/wave"],"health-visits":["clinic","Player","Dana/clipboard"],"work-hands-on":["store","Player/clipboard","Pat"],"phone-safety":["library","Player/phone","Rosa"],"my-people":["home","Player/wave","Kwame/clipboard"],"my-choice":["park","Player/think","pet:dog"],"skills-tried":["office","Player/wave","Robin/clipboard"],
    lemonade:["park","Kwame/cup"],"main-street":["street","Rosa/bag"],stickers:["classroom","Jamie/book"],"ai-partner":["cafe","Lee"],
    recipes:["kitchen","Casey"],chores:["hallway","Pat/basket"],"grocery-trip":["store","Taylor"],meds:["pharmacy","Mei"],time:["bus","Walt/cup"],money2:["bank","Omar"],washer:["laundromat","Lena"],
    careers:["library","Jordan/book"],resume:["office","Priya/clipboard"],application:["office","Jamie"],workday:["warehouse","Andre/box"],"work-week":["store","Player/clipboard","Tomas"],"pay-basics":["bank","Player/money","Omar"],"job-site":["library","Player/phone"],"job-shadow":["cafe","Riley/cup","Player"],"small-business":["street","Player/box","Amina/bag"],benefits:["bank","Drew/clipboard"],
    "practice-phone":["cafe","Player/phone"],conversations:["restaurant","Sam/cup","Taylor/wave"],phone:["home","Rosa/phone"],video:["office","Lee/wave"],texting:["home","Nia/phone"],social:["library","Alex/phone"],tone:["classroom","Jamie/wave"],
    advocacy:["centerhall","Dana"],"talk-board":["classroom","Lena"],
    openInterviewStudio:["office","Robin/clipboard","Player"],openMoneyPractice:["bank","Omar"],openTravelTraining:["bus","Player/phone"],openMyMeeting:["centerhall","Player/clipboard","Dana"],openFeelingsPractice:["park","Sofia","Kwame"],
    picnic:["park","Player/basket","Morgan"],center:["centerhall","Dana/wave"],lane:["alley","Kwame/ball"],studio:["gallery","Lena/brush"],pets:["home","Omar/petbrush","pet:cat"],"pet-room":["home","Omar/petbrush","pet:cat"],"art-studio":["gallery","Lena/brush"],"garden-beds":["garden","Ray"],festival:["square","Morgan/wave","Nia"],
    golf:["golf","Andre/putter"],fishing:["lake","Walt/rod"],music:["park","Kofi/guitar"],photo:["park","Mei/camera"],gallery:["gallery","Rosa/wave"],
    lessons:["classroom","Jordan/book","Alex"]
  });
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
    if(typeof what==="string"&&posters.has(what)){
      const img=el("img",undefined,"picture-scene poster");
      img.alt=""; img.width=400; img.height=300; img.loading="lazy"; img.decoding="async"; img.src=posters.file(what);
      // Without the picture, the small icon takes its place. The name under it is always there.
      img.addEventListener("error",()=>{ img.remove(); box.classList.add("no-poster"); });
      box.append(img); box.dataset.poster=what;
      return box;
    }
    const [setting,...people]=typeof what==="string"?scenes[what]||["street"]:what;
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
    const drawn=[poster,scene].find(x=>typeof x==="string"&&posters.has(x));
    button.replaceChildren(figure(drawn||scene,{icon:icon||button.querySelector("svg"),wide,low}),label);
    button.classList.add("picture-tile");
    // The bar with the name has the poster's own color, so an activity is easy to find again by its color, too.
    if(drawn){ const {color,words}=posters.bar(drawn); button.style.setProperty("--bar",color); button.style.setProperty("--bar-words",words); }
    return button;
  }
  return {scenes,figure,dress,has:id=>posters.has(id)||Object.hasOwn(scenes,id)};
})();
