/** place-sounds.js — What each place sounds like, and how loud (roadmap item 130). Every sound is made by the browser
 * in sound-fx.js, so there is nothing to download. Always quieter than speech, and never started without a tap. */
const placeSounds=(()=>{
  "use strict";
  // noise: [center Hz, width, gain]. swell: seconds for the room to rise and fall. extras: [tone, seconds between, chance].
  const kinds=Object.freeze({
    busyroom:{noise:[620,.6,.018],swell:4,extras:[["clatter",2.6,.6],["murmur",1.7,.7]],hear:"people talking, cups and plates"},
    shop:{noise:[320,.5,.015],swell:6,extras:[["beep",2.4,.6],["murmur",2.8,.5]],hear:"a fan, beeps at the register and people talking"},
    kitchen:{noise:[760,.6,.016],swell:5,extras:[["clatter",1.5,.7],["beep",7,.6]],hear:"pans, water and a timer"},
    quiet:{noise:[1200,.8,.005],extras:[["tick",3.4,.6]],hear:"almost nothing. A page turns"},
    office:{noise:[420,.6,.009],extras:[["tick",1.4,.6],["ring",15,.4],["murmur",4.5,.4]],hear:"typing, a phone far away and quiet talking"},
    engine:{noise:[150,.7,.024],swell:7,extras:[["ding",9,.6],["whoosh",6,.6]],hear:"the engine, the door and a stop bell"},
    station:{noise:[240,.5,.022],swell:9,extras:[["ding",8,.7],["murmur",2,.6],["whoosh",5,.5]],hear:"trains, bells and a crowd"},
    outside:{noise:[2200,.4,.008],swell:8,extras:[["bird",3.6,.7]],hear:"birds and wind"},
    street:{noise:[480,.4,.017],swell:6,extras:[["whoosh",3.4,.7],["murmur",4,.4]],hear:"cars going by and people walking"},
    machines:{noise:[200,1.1,.024],swell:2.4,extras:[["thud",1.3,.8]],hear:"machines that hum and thump"},
    gym:{noise:[260,.6,.016],swell:3,extras:[["thud",1.1,.7],["murmur",3.4,.5]],hear:"music through a wall, feet and weights"},
    clinic:{noise:[380,.7,.008],extras:[["beep",6,.6],["murmur",4,.5]],hear:"a machine that beeps and quiet voices"},
    home:{noise:[180,.8,.007],extras:[["tick",2.2,.6],["bird",12,.4]],hear:"the refrigerator and a clock"},
    rain:{noise:[3200,.3,.014],swell:5,extras:[["tick",.7,.7]],hear:"rain on the roof"},
    show:{noise:[300,.5,.02],swell:5,extras:[["murmur",1.6,.7],["thud",2.2,.6]],hear:"a crowd before the show"}
  });
  /** Every place and scene, with its kind of sound. */
  const at=Object.freeze({
    cafe:"busyroom",restaurant:"busyroom",kitchen:"kitchen",store:"shop",checkout:"shop",thrift:"shop",thriftstore:"shop",pharmacy:"shop",salon:"machines",laundromat:"machines",warehouse:"machines",sortline:"machines",
    library:"quiet",classroom:"quiet",postoffice:"office",bankbranch:"office",bank:"office",office:"office",leasing:"office",idoffice:"office",apartmentoffice:"office",townhall:"office",
    bus:"engine",rides:"engine",station:"station",trainstation:"station",street:"street",park:"outside",garden:"outside",yard:"outside",farm:"outside",
    gym:"gym",bowling:"gym",center:"busyroom",communitycenter:"busyroom",centerhall:"busyroom",urgentcare:"clinic",clinic:"clinic",eyeclinic:"clinic",ward:"clinic",theater:"show",home:"home",rain:"rain"
  });
  const recipe=place=>kinds[at[place]]||null;
  /** Four steps of noise. The usual level is what the place sounds like on a normal day. */
  const levels=Object.freeze([["quiet","Quiet",.4],["usual","Usual",1],["busy","Busy",1.7],["loud","Very busy",2.4]]);
  /** The loudest background there can be, well under a voice or a tone at full volume. */
  const MOST=.07;
  /** Places to try, from a calm one to a loud one: [id, name, picture, scene, people]. */
  const tries=Object.freeze([
    ["library","Library","📚","library",["Player/book","Jordan"]],["park","Park","🌳","park",["Player","Bea/wave"]],["rain","Rainy day","🌧️","home",["Player/cup"]],["cafe","Café","☕","cafe",["Morgan/cup","Player"]],
    ["store","Store","🛒","store",["Player/basket","Harjit"]],["bus","Bus","🚌","bus",["Player","Amina"]],["kitchen","Work kitchen","🍳","kitchen",["Sam/bowl","Player"]],["station","Train station","🚉","trainstation",["Kofi","Player/bag"]]
  ]);
  /** Things people say in each place: [who, words, what they said, two other answers]. */
  const lines=Object.freeze({
    library:["Jordan","The book is on the second shelf.","The second shelf",["The second floor","The seventh shelf"]],
    park:["Bea","Let’s meet by the fountain.","By the fountain",["By the mountain","By the front gate"]],
    rain:["Dana","The bus is ten minutes late.","Ten minutes late",["Two minutes late","Ten minutes early"]],
    cafe:["Morgan","That will be four dollars.","Four dollars",["Fourteen dollars","Five dollars"]],
    store:["Harjit","The rice is in aisle nine.","Aisle nine",["Aisle five","Aisle one"]],
    bus:["Kwame","The next stop is Pine Street.","Pine Street",["Vine Street","Main Street"]],
    kitchen:["Sam","Please wash the red bowls first.","The red bowls",["The bread bowls","The red pots"]],
    station:["Kofi","The train leaves from track three.","Track three",["Track two","Track thirteen"]]
  });
  /** What can help when a place is too loud. */
  const helps=Object.freeze([
    ["🎧","Wear headphones or earplugs"],["🚪","Sit far from the door and the speakers"],["🕘","Go at a quieter time"],["🌿","Step outside for a minute"],["🔉","Ask to turn the music down"],["👋","Ask to talk somewhere quiet"]
  ]);
  const say=Object.freeze(["It’s loud in here. Can we sit somewhere quieter?","I didn’t hear you. Can you say that again, please?","I need a short break from the noise. I’ll be back."]);
  return {kinds,at,recipe,levels,MOST,tries,lines,helps,say};
})();
if(typeof module==="object"&&module.exports) module.exports=placeSounds;
