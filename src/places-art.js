/** Shared original environments. No IDs, remote images or player text in SVG markup. */
const placeArt=(()=>{
 "use strict";
 const aliases={
  town:"street",community:"street",outdoor:"park",picnic:"park",concert:"street",travel:"bus",transit:"bus",
  apartment:"home",residence:"home",daily:"home",living:"home",quiet:"home",entry:"home",
  "cafe-interior":"cafe",sandwich:"kitchen",fruit:"kitchen",till:"checkout",register:"checkout",market:"store",laundry:"laundromat",custodial:"hallway",janitor:"hallway",mail:"mailroom",lawn:"yard",landscaping:"yard",
  shopping:"store",stock:"warehouse",work:"warehouse",school:"classroom",
  arcade:"gameroom",atm:"bank",teller:"bank",doctor:"clinic",health:"clinic",appointment:"clinic"
 };
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
 const rect=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
 const path=(d,color)=>`<path d="${d}" fill="${color}"/>`;
 const circle=(cx,cy,r,color)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
 const oval=(cx,cy,rx,ry,color)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
 const at=(x,y,art,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
 const ink="#213951",wood="#b77954",teal="#196c69",paper="#fff6df",gold="#edb26e";
 const covers=[teal,"#bf674c",gold,"#556685","#789d90"];
 /** A window that shows the same hour and season as the street outside. */
 function windowView(phase,season){
  return rect(0,0,216,170,ink,4)+at(7,7,outdoorArt.view(phase,season),.28)+rect(7,105,202,58,phase==="night"?"#1d3157":phase==="evening"?"#7b5687":season==="winter"?"#dbe7ee":"#80a6ab")+
   path("M7 7H97L32 163H7ZM118 7H143L78 163H53Z","#ffffff33")+rect(103,4,8,163,ink)+rect(0,91,215,6,ink)+rect(-6,165,228,10,wood);
 }
 /** A potted plant that sways. */
 function plant(){
  return '<g class="anim-sway">'+path("M34 68Q-9 42 5 12Q37 27 33 58Q17 8 41 0Q55 24 37 58Q45 20 71 26Q70 56 34 68",teal)+
   path("M34 63Q0 65 0 38Q23 36 34 63Q57 37 72 48Q56 69 34 63","#569682")+
   path("M10 63H60L53 112H17Z","#cd734b")+path("M34 63H60L53 112H40Z","#a05342")+'</g>';
 }
 /** A shelf with three rows: boxes, or books of different heights. */
 function shelf(boxes){
  /** Each row of the shelf. */
  return rect(0,0,188,210,ink,3)+repeat(3,row=>at(9,10+row*64,
   rect(0,0,170,55,"#344c60")+(boxes?repeat(3,j=>at(j*57,9,rect(0,0,51,46,"#cb9061")+rect(21,0,10,19,paper)+rect(5,29,21,10,"#f9d9ab")+rect(43,0,8,46,"#a76d4d"))):
    repeat(12,j=>{const h=29+(j*13+row*7)%22;return rect(j*14,55-h,12,h,covers[(j+row)%5])+rect(j*14+2,46,8,3,paper);}))+
   rect(-6,55,182,7,wood)));
 }
 /** A tiled floor whose lines run toward the back. */
 function tileFloor(color,line){
  return rect(0,240,720,120,color)+repeat(9,i=>path(`M${i*90-2} 240H${i*90+2}L${i*120-80} 360H${i*120-84}Z`,line))+rect(0,286,720,3,line)+rect(0,330,720,3,line);
 }
 const added={};
 /** The inside of a place: floor, walls and the things that belong to that kind of place, lit for the time of day. */
 function inside(kind,phase,season){
  const base=rect(0,0,720,360,"#ede3d1")+rect(0,213,720,28,"#74999a")+rect(0,240,720,120,"#c8b194")+
   path("M0 252H720V273H0ZM0 322H720V325H0ZM166 240H170L87 360H80ZM550 240H554L640 360H633Z","#b59b80")+
   path("M0 0H720V22H0ZM0 0L132 242H0Z","#283b5114");
  const window=at(42,38,windowView(phase,season));
  const counter=rect(340,166,369,95,teal)+rect(331,157,387,14,wood,3)+repeat(9,i=>rect(349+40*i,174,4,83,"#175858"));
  const desk=rect(368,137,140,13,wood)+rect(382,150,110,12,ink);
  // Rooms that load with their feature (town-art.js).
  if(Object.hasOwn(added,kind)) return added[kind]({repeat,rect,path,circle,oval,at,tileFloor,plant,shelf,windowView,base,window,counter,ink,wood,teal,paper,gold},phase,season);
  switch(kind){
   case "store":
    // Grocery aisle: produce bins on the left, a drinks cooler on the right, an aisle sign overhead.
    return base+tileFloor("#dcd6c8","#c7bfae")+rect(286,0,4,40,ink)+rect(430,0,4,40,ink)+rect(266,36,188,42,teal,8)+rect(286,52,98,9,paper,3)+rect(394,52,40,9,gold,3)+
     rect(28,104,214,40,"#4f8a49",8)+rect(46,118,120,10,paper,3)+
     repeat(3,i=>at(24+i*76,176,rect(0,14,70,58,"#8a5a3c",6)+rect(4,18,62,8,"#a87452",3)+
      repeat(7,j=>circle(10+(j%4)*16,8+Math.floor(j/4)*12,9,["#c9503f","#e8963a","#6fa35a"][i]))+rect(22,52,26,12,paper,2)))+
     rect(20,248,236,12,wood,4)+rect(30,260,10,52,ink)+rect(236,260,10,52,ink)+
     rect(516,34,190,224,"#c9d6dc",8)+rect(526,44,82,206,"#e3f3f7",4)+rect(616,44,82,206,"#e3f3f7",4)+rect(512,28,198,12,ink,4)+
     repeat(4,r=>rect(526,90+r*48,172,4,"#9fb4bd")+repeat(8,j=>rect(532+j*21+(j>3?8:0),62+r*48,12,28,["#d9574a","#4f8fbf","#f0c24f","#7cb26a","#f4f4f0","#e8963a"][(j+r)%6],3)))+
     rect(600,120,5,46,"#7c8f98",2)+rect(690,120,5,46,"#7c8f98",2);
   case "checkout":
    // Checkout lane: snack rack, lane light, conveyor belt, register screen and card reader.
    return base+tileFloor("#dcd6c8","#c7bfae")+rect(0,0,720,213,"#eef0ea")+
     rect(28,92,150,150,ink,6)+repeat(3,r=>rect(36,100+r*46,134,36,"#344c60")+repeat(6,j=>rect(40+j*22,106+r*46,18,28,covers[(j+r)%5],3)))+
     rect(228,30,8,206,ink)+rect(210,20,44,40,teal,8)+circle(232,40,11,paper)+
     rect(326,206,394,74,"#2f5d6b",8)+rect(318,194,402,16,"#cfd8dc",5)+rect(336,176,250,20,"#2b2f36",6)+repeat(10,i=>rect(346+i*24,180,3,12,"#444b55"))+
     rect(368,150,30,28,gold,3)+rect(410,146,18,32,teal,4)+circle(450,166,11,"#c9503f")+rect(476,158,36,20,"#f4f4f0",3)+
     rect(606,128,12,68,ink)+rect(574,90,78,50,ink,6)+rect(581,97,64,36,"#9fd3e0",3)+rect(640,150,26,36,"#556685",5)+rect(645,156,16,9,"#bfe3ea",2)+
     path("M664 150H708L704 196H668Z","#c9a77a")+rect(664,146,44,8,"#b48f62",2);
   case "warehouse":
    // Stockroom: tall pallet racks, a safety line on concrete, boxes on a pallet and a caution sign.
    {const rack=x=>rect(x,24,10,236,"#d9772f")+rect(x+176,24,10,236,"#d9772f")+repeat(3,r=>rect(x,92+r*80,186,9,"#33617e"))+
      repeat(3,r=>repeat(3,j=>rect(x+16+j*56,46+r*80+(j%2)*6,48,46-(j%2)*6,["#cb9061","#b98257","#d8a372"][(j+r)%3],3)+rect(x+34+j*56,46+r*80+(j%2)*6,12,14,paper)));
     return base+rect(0,0,720,213,"#dfe3e3")+rect(0,213,720,28,"#8b979c")+rect(0,240,720,120,"#b9bcbc")+rect(0,304,720,7,"#e6c34a")+
      rack(14)+rack(520)+rect(292,38,136,50,"#f1d04b",6)+repeat(5,i=>path(`M${300+i*26} 80L${314+i*26} 46H${322+i*26}L${308+i*26} 80Z`,ink))+
      rect(28,318,124,14,"#a5774f",3)+repeat(2,j=>rect(34+j*58,272,54,46,"#cb9061",3)+rect(55+j*58,272,12,14,paper))+rect(62,228,54,44,"#d8a372",3)+rect(83,228,12,14,paper)+
      at(612,252,rect(0,0,8,86,ink,3)+rect(0,80,44,8,ink,3)+circle(10,92,9,"#203145")+circle(38,92,9,"#203145"));}
   case "laundromat":
    // Laundromat: a row of washers under stacked dryers, a folding table and a laundry basket.
    {const machine=(x,y,dryer)=>at(x,y,rect(0,0,100,100,"#f4f6f7",8)+rect(0,0,100,18,dryer?"#d7dee2":"#c9d3d8",8)+circle(18,9,4,"#7f97a3")+rect(60,6,30,6,"#7f97a3",3)+
       circle(50,58,30,"#7f97a3")+circle(50,58,23,dryer?"#3c4b5e":"#bfe0ea")+(dryer?"":path("M30 62Q50 52 70 62V72Q50 84 30 72Z","#7da7c4")));
     return base+rect(0,0,720,213,"#dbe9ee")+tileFloor("#e7e2d6","#d3ccbb")+
      [14,130].map(x=>machine(x,14,true)).join("")+[490,606].map(x=>machine(x,14,true)).join("")+
      rect(256,32,208,52,teal,8)+rect(280,50,110,10,paper,3)+circle(430,58,14,paper)+
      repeat(6,i=>machine(14+i*116,124,false))+
      rect(20,262,206,14,wood,4)+rect(30,276,8,60,ink)+rect(208,276,8,60,ink)+
      at(60,226,path("M0 10H96L88 38H8Z","#d8b56d")+repeat(3,i=>rect(10+i*28,0,26,12,["#d9574a","#4f8fbf","#7cb26a"][i],3)))+
      at(606,282,path("M0 6H88L80 54H8Z","#e2c78f")+repeat(4,i=>rect(10+i*20,10,4,40,"#c9a86a")));}
   case "hallway":
    // Custodial job: a school or office hallway with doors and lockers, a cleaning cart and a wet floor sign.
    return base+rect(0,0,720,213,"#e8edf0")+tileFloor("#d8dde0","#c3cacf")+
     [[40,"#7f97a3"],[300,"#5b8fb0"],[560,"#7f97a3"]].map(([x,c])=>at(x,60,rect(0,0,110,180,"#c9d3d8",4)+rect(8,8,94,172,c,3)+circle(88,96,6,"#e8edf0")+rect(30,24,50,30,"#f4f6f7",4))).join("")+
     at(330,84,circle(25,15,12,"#203145")+rect(15,28,20,22,"#203145",4))+
     repeat(4,i=>rect(170+i*30,70,26,140,i%2?"#4f8fbf":"#5b9bcb",3))+
     at(30,232,rect(0,0,120,70,"#3d6a87",8)+rect(10,-36,46,40,"#f0c24f",6)+rect(70,-24,16,28,"#7cb26a",4)+rect(90,-24,16,28,"#d9574a",4)+rect(56,-90,6,96,"#8a5a3c")+path("M44 2H74L70 14H48Z","#bbb")+circle(18,78,10,"#203145")+circle(102,78,10,"#203145"))+
     at(620,226,path("M0 90L30 0H50L80 90Z","#f1d04b")+rect(22,30,36,6,ink)+rect(26,46,28,6,ink));
   case "mailroom":
    // Office and mailroom job: a wall of mail cubbies, a sorting table, a rolling bin, packages and a copier.
    return base+rect(0,0,720,213,"#ecebe4")+
     at(40,30,rect(0,0,300,170,"#b98a5e",6)+repeat(24,i=>rect(10+(i%6)*48,10+Math.floor(i/6)*39,42,33,"#f1e6d2",3)+(i%4===1?rect(16+(i%6)*48,22+Math.floor(i/6)*39,28,16,"#ffffff",2):"")))+
     at(530,96,rect(0,0,150,140,"#d7dee2",8)+rect(0,0,150,28,"#9fb4bd",8)+rect(20,40,60,26,"#3c4b5e",4)+rect(24,44,52,18,"#9fd3e0",2)+rect(96,44,40,10,"#7f97a3",3)+rect(10,90,130,18,"#c9d3d8",3)+rect(10,114,130,18,"#c9d3d8",3))+
     rect(28,250,240,16,wood,4)+rect(40,266,10,70,ink)+rect(246,266,10,70,ink)+repeat(3,i=>at(44+i*70,222,repeat(4,j=>rect(j*3,j*-5+28,58,10,["#ffffff","#f3e6c8"][j%2],2))))+
     at(600,262,rect(0,0,90,60,"#4f8fbf",8)+circle(16,68,8,"#203145")+circle(74,68,8,"#203145"))+
     at(420,276,rect(0,20,70,50,"#cb9061",3)+rect(10,-10,50,32,"#d8a372",3)+rect(30,20,10,14,paper));
   case "library":
    return base+at(24,34,shelf(false))+at(509,34,shelf(false))+
     rect(264,41,192,47,teal,4)+rect(293,59,135,10,paper)+at(560,223,plant(),.74);
   case "office":case "classroom":
    return base+window+rect(330,40,340,147,ink,6)+rect(337,47,326,133,kind==="office"?paper:"#286261")+
     repeat(3,i=>rect(365,69+i*34,176-i*26,7,kind==="office"?teal:paper))+rect(570,68,62,80,gold)+
     rect(327,185,351,8,wood)+at(32,166,plant())+rect(443,232,238,50,ink)+rect(431,222,261,15,wood,5)+
     (kind==="office"?rect(511,164,92,58,"#577389",5)+rect(550,187,12,10,paper):rect(529,208,77,14,"#c35d4d"));
   case "bank":
    // Teller counter behind glass, a queue rope and an ATM: recognizable without any words.
    return base+rect(0,0,720,213,"#e6e9ee")+rect(236,30,250,50,ink,8)+'<circle cx="361" cy="55" r="17" fill="'+gold+'"/>'+rect(357,43,8,24,ink,2)+
     rect(300,96,404,70,"#cfe9f2")+repeat(5,i=>rect(300+i*100,96,5,70,ink))+rect(292,160,420,14,wood,3)+rect(300,174,404,86,"#5d6f86")+
     repeat(4,i=>rect(322+i*100,182,56,70,"#4b5b70",4))+rect(330+0,150,30,10,paper,2)+rect(530,150,30,10,paper,2)+
     rect(34,104,88,150,"#3c4b5e",10)+rect(46,118,64,40,"#9fd3e0",4)+rect(52,166,52,34,paper,4)+repeat(3,i=>rect(57+i*16,171,10,8,"#8a9aab",2))+rect(56,214,44,7,ink,3)+
     rect(166,232,7,58,ink,2)+rect(262,232,7,58,ink,2)+rect(160,286,19,6,ink,3)+rect(256,286,19,6,ink,3)+
     '<path d="M173 242Q217 266 262 242" fill="none" stroke="#a33b3b" stroke-width="6" stroke-linecap="round"/>'+at(620,182,plant(),.7);
   case "clinic":
    // Waiting room with a reception desk and a health cross sign; chairs leave room for people.
    return base+rect(0,0,720,213,"#e3eff3")+rect(300,30,96,96,"#ffffff",14)+rect(336,44,24,68,"#d64545",3)+rect(314,66,68,24,"#d64545",3)+
     rect(432,170,270,90,"#eef6f8")+rect(424,160,286,14,"#7fb3c2",4)+rect(560,112,76,46,ink,5)+rect(566,118,64,34,"#9fd3e0",2)+rect(592,158,12,6,ink)+
     repeat(3,i=>rect(442+i*86,184,64,6,"#c3dde5",3))+rect(470,140,40,20,paper,3)+
     repeat(3,i=>rect(36+i*78,192,62,46,teal,8)+rect(36+i*78,232,62,14,"#15504e",5)+rect(42+i*78,246,6,40,ink)+rect(86+i*78,246,6,40,ink))+
     at(268,166,plant(),.8)+rect(36,40,170,104,"#ffffff",8)+rect(46,52,150,8,"#7fb3c2")+repeat(4,i=>rect(46,70+i*16,120-i*18,6,"#c3d1d9"));
   case "kitchen":
    // Home kitchen: cabinets, a window over the sink, a stove with a pot, a fruit bowl and a fridge with notes on it.
    return rect(0,0,720,360,"#f1e7d3")+rect(0,120,720,100,"#dfe9e4")+repeat(18,i=>rect(i*42,120,2,100,"#c9d8d1"))+rect(0,168,720,2,"#c9d8d1")+tileFloor("#d9cdb8","#c4b59c")+
     repeat(3,i=>at(8+i*74+(i===2?342:0),14,rect(0,0,70,88,"#2c8079",4)+rect(6,6,58,76,"#37918a",3)+circle(i%2?14:56,68,3.4,gold)))+at(168,8,windowView(phase,season),.88)+
     path("M392 14H474L492 62H374Z","#8fa0aa")+rect(374,62,118,12,"#76868f",3)+
     rect(0,206,560,14,"#8a5a3c",3)+rect(0,220,560,86,"#2c8079")+repeat(4,i=>rect(10+i*90,230,80,66,"#37918a",4)+rect(42+i*90,238,18,4,gold,2))+
     rect(376,214,112,92,"#e9eef0",4)+rect(388,244,88,50,"#2f3b45",5)+rect(394,250,76,38,phase==="night"||phase==="evening"?"#ffb866":"#4b5a66",4)+repeat(4,i=>circle(394+i*25,230,5,ink))+rect(376,208,112,8,"#3d4a55",2)+
     rect(398,176,56,32,"#c9503f",5)+rect(392,174,68,7,"#a93f31",3)+rect(420,166,12,8,"#a93f31",3)+rect(384,184,14,5,ink,2)+rect(454,184,14,5,ink,2)+
     `<g class="anim-sway">${path("M414 160Q406 148 414 138T412 116","none").replace("/>",' stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".75"/>')}${path("M434 160Q426 146 435 134T432 108","none").replace("/>",' stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".75"/>')}</g>`+
     path("M232 206V178Q232 166 246 166T260 178","none").replace("/>",' stroke="#9fb1bd" stroke-width="7" stroke-linecap="round"/>')+rect(210,202,86,8,"#b9c7cf",3)+
     path("M70 206Q74 182 40 182H142Q108 182 112 206Z","#e6d7bb")+circle(62,174,13,"#c9503f")+circle(86,170,14,"#e8963a")+circle(110,174,13,"#6fa35a")+path("M78 158Q98 140 122 156Q104 154 92 168Z","#f2cf52")+
     rect(520,176,26,32,"#e0a434",3)+rect(520,184,26,14,paper)+
     rect(574,50,132,256,"#e3ebee",10)+rect(574,140,132,5,"#b4c3ca")+rect(588,84,7,40,"#8fa0aa",3)+rect(588,158,7,56,"#8fa0aa",3)+rect(622,74,30,34,"#fff3a8",2)+rect(660,84,32,24,"#f7c9d6",2)+rect(626,164,54,40,paper,2)+path("M632 198L646 178L656 190L664 182L674 198Z",teal);
   case "gameroom":
    // Game room: two arcade machines, a big screen, a table game and floor cushions under string lights.
    return rect(0,0,720,360,"#3a3668")+rect(0,0,720,120,"#443f7a")+repeat(9,i=>rect(i*84,0,3,240,"#4c4786"))+rect(0,236,720,10,"#2a2750")+rect(0,246,720,114,"#584f91")+repeat(5,i=>oval(90+i*140,318,58,16,i%2?"#6a60a8":"#4b4482"))+
     repeat(2,i=>at(26+i*96,72,rect(0,0,82,192,i?"#1f7a73":"#c86a4c",8)+rect(6,6,70,24,i?"#ffd65a":"#fff0b8",4)+(i?path("M41 9L45 16H53L47 21L49 28L41 24L33 28L35 21L29 16H37Z",ink):repeat(3,j=>circle(24+j*17,18,6,["#c9503f","#3d6cb3","#4f8a49"][j])))+
      rect(10,38,62,56,"#15233f",4)+(i?rect(18,72,46,5,"#8fe0d4")+circle(34,58,6,"#ffd65a")+rect(48,50,9,22,"#ff9fb2",2):repeat(3,r=>repeat(5,j=>rect(16+j*11,46+r*9,8,5,["#ff9fb2","#ffd65a","#8fe0d4"][r],1)))+rect(32,84,18,4,"#ffffff",2))+
      path("M2 104H80L90 126H-8Z",i?"#175e58":"#a24f36")+rect(18,98,5,16,ink,2)+circle(20.5,96,6,"#c9503f")+circle(46,115,5,"#ffd65a")+circle(60,115,5,"#8fe0d4")+rect(14,140,54,40,i?"#175e58":"#a24f36",4)+rect(36,150,10,16,"#15233f",2)))+
     rect(262,54,206,122,"#1a1838",8)+rect(270,62,190,106,"#7fc4e9",4)+path("M270 140Q310 110 350 132T460 122V168H270Z","#6fa35a")+circle(428,84,12,"#ffe9a8")+at(318,100,rect(0,0,30,24,"#556685",6)+rect(5,6,20,9,"#d5ebf0",3)+rect(4,24,7,6,ink,2)+rect(19,24,7,6,ink,2)+rect(14,-7,3,7,ink)+circle(15.5,-8,3,"#ff9fb2"))+repeat(3,i=>path("M0 -7L2 -2L7 -2L3 1L5 7L0 3L-5 7L-3 1L-7 -2L-2 -2Z","#ffffff").replace("/>",` transform="translate(${374+i*22} ${112-i*8})"/>`))+rect(344,176,42,10,"#1a1838")+rect(322,186,86,7,"#1a1838",3)+
     at(512,166,rect(0,0,190,20,"#fff6df",5)+rect(8,-6,174,14,"#5fb7c9",4)+rect(93,-6,4,14,"#ffffff")+circle(52,1,6,"#c9503f")+circle(140,1,6,"#ffd65a")+path("M12 20H178L166 82H24Z","#2f6f8f")+rect(26,82,14,24,ink,3)+rect(150,82,14,24,ink,3))+
     rect(536,62,138,48,"#2a2750",10)+path("M560 86a10 10 0 0 1 10-10h22a10 10 0 0 1 10 10l3 14a7 7 0 0 1-13 4l-3-5h-16l-3 5a7 7 0 0 1-13-4z","#ffd65a")+circle(622,86,13,"#ff9fb2")+path("M642 98L654 74L666 98Z","#8fe0d4")+
     '<path d="M0 22Q90 58 180 26T360 26T540 26T720 22" fill="none" stroke="#241f4a" stroke-width="3"/>'+repeat(17,i=>{const x=16+i*43,y=34+Math.sin(i*1.35)*9;return circle(x,y,12,["#ffd65a","#ff9fb2","#8fe0d4"][i%3]).replace("/>",' opacity=".2"/>')+circle(x,y,5.5,["#ffd65a","#ff9fb2","#8fe0d4"][i%3]);})+
     path("M226 330Q222 286 262 288Q306 288 300 330Z","#e8833a")+path("M226 330Q224 306 262 306T300 330Z","#f19a55");
   case "cafe":
    return base+window+counter+desk+rect(377,46,267,76,ink,4)+repeat(3,i=>rect(393,59+i*20,177-i*14,5,paper)+rect(598,59+i*20,25,5,gold))+
     at(600,78,plant(),.7)+repeat(3,i=>at(78+105*i,0,rect(0,0,3,47,ink)+path("M-25 64L-10 42H12L27 64Z",gold)))+
     rect(39,215,201,13,wood,6)+rect(115,228,19,66,ink)+rect(82,289,84,8,ink);
   case "pharmacy":
    // Pharmacy: a pick-up counter with a sign, medicine shelves behind it and waiting chairs.
    return base+tileFloor("#e4e8ea","#cfd6da")+rect(0,0,720,213,"#eef3f1")+
     rect(300,30,400,130,"#dfe9e6",6)+repeat(3,r=>rect(312,48+r*38,376,6,"#9fb4bd")+repeat(14,j=>rect(318+j*26,28+r*38,16,20,["#f4f4f0","#d9574a","#4f8fbf","#f0c24f"][(j+r)%4],3)))+
     counter+rect(470,58,120,40,teal,8)+rect(484,72,92,12,paper,3)+
     repeat(3,i=>at(40+i*74,232,rect(0,0,56,10,"#4f8fbf",4)+rect(4,-34,48,36,"#5f9bd0",6)+rect(6,10,6,34,ink)+rect(44,10,6,34,ink)));
   case "salon":
    // Hair salon: chairs facing mirrors, a wash sink and a wall of style photos.
    return base+tileFloor("#efe6ea","#dccfd5")+rect(0,0,720,213,"#f6ecef")+
     repeat(3,i=>at(60+i*200,30,rect(0,0,120,150,"#cfe3ea",10)+rect(6,6,108,138,"#e8f4f7",8)+path("M20 30L60 10M30 60L90 20","none").replace("/>",' stroke="#fff" stroke-width="5"/>')))+
     repeat(3,i=>at(80+i*200,206,rect(0,0,80,40,"#2b2f36",10)+rect(8,-50,64,54,"#3d4450",12)+rect(34,40,12,44,"#9aa3ad")+rect(16,80,48,8,"#9aa3ad",3)))+
     at(620,230,rect(0,0,80,36,"#f4f4f0",12)+rect(36,-30,8,34,"#9aa3ad"));
   case "gym":
    // Gym: front desk, treadmills, a weight rack and a cleaning spray station.
    return base+rect(0,0,720,213,"#e8edf0")+rect(0,240,720,120,"#5b6573")+rect(0,213,720,28,"#3d4450")+
     at(20,140,rect(0,0,170,80,teal,6)+rect(-6,-8,182,12,wood,3)+rect(20,20,60,30,"#9fd3e0",3))+
     repeat(2,i=>at(240+i*140,150,path("M0 90L110 70L116 84L6 104Z","#2b2f36")+rect(90,0,8,78,"#9aa3ad")+rect(70,-6,48,24,"#3d4450",4)+rect(78,0,32,12,"#9fd3e0",2)))+
     at(540,120,rect(0,0,8,110,"#9aa3ad")+rect(150,0,8,110,"#9aa3ad")+repeat(3,r=>rect(0,20+r*34,158,6,"#9aa3ad")+repeat(5,j=>circle(18+j*30,16+r*34,9,"#2b2f36"))))+
     at(470,40,rect(0,0,60,80,"#f4f4f0",6)+rect(14,20,14,40,"#4f8fbf",4)+rect(34,26,14,34,"#6fa35a",4));
   case "postoffice":
    // Post office: counter with a scale, P.O. boxes on the wall and a "take a number" sign.
    return base+tileFloor("#e1e4e8","#cbd0d6")+rect(0,0,720,213,"#e9eef3")+
     at(24,30,rect(0,0,250,170,"#b9c4cf",6)+repeat(5,r=>repeat(7,j=>rect(8+j*34,8+r*32,28,26,"#d7dee6",3)+circle(30+j*34,21+r*32,3,ink))))+
     counter+at(420,140,rect(0,0,70,14,"#9aa3ad",3)+rect(10,-12,50,12,"#cfd8dc",3)+rect(24,6,22,8,"#2b2f36",2))+
     at(560,40,rect(0,0,130,60,"#3d6cb3",8)+rect(12,14,106,12,paper,3)+circle(65,44,10,"#e0a434"));
   case "restaurant":
    // Sit-down restaurant: booths, a host stand and a menu board.
    return base+tileFloor("#d8c3a8","#c4ad90")+rect(0,0,720,213,"#f3e4d4")+
     rect(40,40,180,110,"#2b2f36",6)+repeat(4,i=>rect(56,58+i*22,120,8,paper,3)+rect(184,58+i*22,24,8,gold,3))+
     repeat(2,i=>at(270+i*230,150,rect(0,0,200,20,"#b4544a",6)+rect(0,-70,24,90,"#9b3f37",6)+rect(176,-70,24,90,"#9b3f37",6)+rect(40,-14,120,12,wood,3)+rect(92,-2,16,60,ink)))+
     at(40,200,rect(0,0,70,90,wood,6)+rect(-6,-8,82,12,"#8a5a3c",3)+rect(16,16,38,22,paper,3));
   case "theater":
    // Movie theater: a glowing screen, dim rows of seats and an aisle light strip.
    return rect(0,0,720,360,"#1e2233")+rect(60,24,600,170,"#e8eef6",6)+rect(60,24,600,170,"#bcd2f0",6).replace("/>",' opacity=".5"/>')+
     path("M120 160Q260 70 380 120T620 90","none").replace("/>",' stroke="#9bb4d8" stroke-width="10" opacity=".6"/>')+
     repeat(3,r=>repeat(9,j=>at(24+j*76,214+r*46,rect(0,0,64,34,"#7a2e3a",10)+rect(4,-16,56,22,"#8f3644",10))))+
     rect(0,350,720,6,"#e0a434").replace("/>",' opacity=".7"/>');
   case "centerhall":
    // Community center: a bulletin board, a sign-up sheet on a table and folding chairs.
    return base+tileFloor("#e6dccb","#d2c6b0")+window+
     at(300,36,rect(0,0,220,130,"#c9a77a",6)+rect(8,8,204,114,"#d9b98d",4)+repeat(6,i=>rect(18+(i%3)*66,18+Math.floor(i/3)*54,54,42,[paper,"#ffd65a","#cfe3ea","#ffd6de","#d2f6d9",paper][i],2)))+
     at(560,190,rect(0,0,140,14,wood,3)+rect(10,14,8,60,ink)+rect(122,14,8,60,ink)+rect(30,-10,60,12,paper,2))+
     repeat(4,i=>at(40+i*60,230,rect(0,0,40,8,"#9aa3ad",3)+rect(0,-30,40,32,"#b6c6e2",4)+rect(2,8,4,40,"#9aa3ad")+rect(34,8,4,40,"#9aa3ad")));
   case "leasing":
    // Apartment office: a leasing desk, a rent drop box and a notice board.
    return base+tileFloor("#dcd3c2","#c8bda8")+window+desk+rect(360,150,160,100,"#a86f4c",4)+
     at(560,60,rect(0,0,140,110,"#c9a77a",6)+repeat(4,i=>rect(10+(i%2)*66,10+Math.floor(i/2)*50,58,40,[paper,"#ffd65a","#cfe3ea",paper][i],2)))+
     at(200,170,rect(0,0,60,80,"#556685",6)+rect(10,12,40,6,"#2b2f36",2)+rect(16,30,28,14,paper,2));
   case "idoffice":
    // ID office: a ticket machine, numbered service windows and a photo spot.
    return base+tileFloor("#e1e4e8","#cbd0d6")+rect(0,0,720,213,"#e9eef3")+
     repeat(3,i=>at(220+i*160,40,rect(0,0,130,120,"#cfd8dc",6)+rect(10,10,110,70,"#e8f4f7",4)+rect(40,90,50,22,"#3d6cb3",4)+rect(56,96,18,10,paper,2)))+
     at(40,120,rect(0,0,60,120,"#2b2f36",8)+rect(10,14,40,30,"#9fd3e0",3)+rect(18,56,24,8,"#e0a434",2))+
     at(620,180,rect(0,0,80,100,"#b6c6e2",4)+circle(40,-10,10,ink));
   case "urgentcare":
    // Urgent care: check-in desk, waiting chairs and a doorway to an exam room.
    return base+tileFloor("#e8eef0","#d2dade")+rect(0,0,720,213,"#eef5f6")+
     at(30,140,rect(0,0,200,80,"#4f8fbf",6)+rect(-6,-8,212,12,"#cfd8dc",3)+rect(20,20,50,30,"#9fd3e0",3))+
     at(250,30,rect(0,0,90,90,"#fff",8)+rect(38,16,14,58,"#d6503f")+rect(16,38,58,14,"#d6503f"))+
     repeat(3,i=>at(380+i*70,224,rect(0,0,56,10,"#6fa35a",4)+rect(4,-34,48,36,"#86bd73",6)+rect(6,10,6,34,ink)+rect(44,10,6,34,ink)))+
     at(610,40,rect(0,0,90,190,"#cfd8dc",4)+rect(8,8,74,182,"#e8f4f7",3));
   case "hotelroom":
    // Hotel room: a made bed with a headboard, a side table lamp, a window and a housekeeping cart.
    return base+tileFloor("#d9cfe0","#c6bacd")+window+
     at(250,120,rect(0,0,260,30,"#6d4232",6)+rect(-10,30,280,90,"#f4f4f0",10)+rect(-10,30,280,26,"#cfe3ea",10)+rect(20,40,70,26,"#fff",10)+rect(170,40,70,26,"#fff",10))+
     at(540,150,rect(0,0,60,70,"#a86f4c",4)+rect(20,-40,20,40,"#ffd65a",8)+rect(28,0,4,10,ink))+
     at(40,200,rect(0,0,120,90,"#9aa3ad",6)+rect(10,10,100,24,"#f4f4f0",4)+rect(10,40,100,24,"#cfe3ea",4)+circle(16,96,8,ink)+circle(104,96,8,ink));
   case "kennel":
    // Animal shelter: kennel runs with gates, a water bowl and a food bin.
    return base+rect(0,0,720,213,"#e6efe8")+tileFloor("#cfd8cf","#b9c4b9")+
     repeat(3,i=>at(30+i*230,60,rect(0,0,200,180,"#dfe9e0",6)+repeat(9,j=>rect(8+j*22,0,5,180,"#9aa3ad"))+rect(0,0,200,8,"#7c8690")+
      path("M60 150Q80 120 110 130Q140 120 150 150Z",["#8a5a3c","#d08a4c","#d9d2c7"][i])+circle(130,126,14,["#8a5a3c","#d08a4c","#d9d2c7"][i])+rect(20,160,36,12,"#4f8fbf",6)))+
     at(620,250,rect(0,0,80,60,"#6fa35a",8)+rect(10,-10,60,14,"#4f8a49",6));
   case "carwash":
    // Car wash: a bay with brushes and spray arches, a car and a hose reel.
    return rect(0,0,720,360,"#dfe9f0")+rect(0,240,720,120,"#8d98a3")+rect(0,300,720,6,"#e6c34a")+
     at(80,20,rect(0,0,560,24,"#3d6cb3",4)+rect(0,24,16,210,"#3d6cb3")+rect(544,24,16,210,"#3d6cb3")+repeat(10,i=>circle(40+i*52,38,6,"#bfe6ff")))+
     repeat(2,i=>at(130+i*400,80,rect(0,0,40,160,"#1e8fd0",20).replace("/>",' opacity=".8"/>')))+
     at(220,190,path("M0 60Q20 10 90 10H190Q250 10 270 60V90H0Z","#d6503f")+rect(40,20,80,32,"#cfe3ea",6)+rect(140,20,80,32,"#cfe3ea",6)+circle(56,92,20,"#2b2f36")+circle(214,92,20,"#2b2f36"))+
     repeat(8,i=>circle(260+i*28,170+(i%3)*8,5,"#fff").replace("/>",' opacity=".8"/>'))+
     at(650,180,circle(0,0,26,"#4f8a49")+circle(0,0,10,"#2b2f36"));
   case "bowling":
    // Bowling alley: lanes running back to a row of pins, a ball return and a score screen.
    return base+rect(0,150,720,210,"#d9b27c")+repeat(4,i=>path(`M${120+i*130} 150H${200+i*130}L${230+i*150} 360H${40+i*150}Z`,i%2?"#e8c48e":"#f0d3a3"))+
     repeat(4,i=>repeat(4,j=>at(140+i*130+j*12,128,rect(0,0,8,22,"#fff",4)+rect(0,6,8,3,"#d6503f")))) +
     rect(40,40,180,70,ink,6)+rect(50,50,160,50,"#163a52",4)+repeat(3,i=>rect(62+i*48,62,36,26,gold,3))+
     at(600,250,rect(0,0,90,40,"#5c3b30",8)+circle(22,4,14,"#3d6cb3")+circle(50,4,14,"#d6503f")+circle(76,6,12,"#4f8a49"));
   default:
    return base+window+rect(381,149,288,100,teal,18)+rect(360,192,330,83,"#24605e",18)+rect(402,184,245,51,"#57928b",10)+
     path("M415 164L466 154L477 205L426 212Z",gold)+at(25,157,plant())+rect(426,42,126,84,ink)+
     rect(434,50,110,68,paper)+path("M434 118L469 76L490 99L511 68L544 118Z","#759999");
  }
 }
 // Shared finishing pass (art style guide): soft top light, floor shade and edge vignette on every scene.
 function finish(outdoor){
  return '<g class="scene-finish" pointer-events="none">'+rect(0,0,720,120,"#ffffff",0).replace("/>",' opacity=".06"/>')+
   rect(0,312,720,48,ink).replace("/>",' opacity=".09"/>')+rect(0,0,28,360,ink).replace("/>",' opacity=".05"/>')+rect(692,0,28,360,ink).replace("/>",' opacity=".05"/>')+
   (outdoor?"":path("M120 40L250 40L420 360L210 360Z","#fff5d6").replace("/>",' opacity=".07"/>'))+'</g>';
 }
 // Town growth: things the town gains as stickers add up (town-growth.js). Drawn at the edges so the
 // middle ground stays clear for people.
 function growth(ids){
  const has=id=>ids.includes(id);
  let g="";
  if(has("mural")) g+=at(28,104,rect(0,0,150,86,"#f3e2c7",4)+rect(8,8,134,70,"#7fc4c9",3)+circle(44,44,22,"#ffd65a")+path("M8 78Q50 30 92 64T142 50V78Z","#5c9a5a")+path("M96 22l8 8 8-8 8 8","none").replace("/>",' stroke="#fff" stroke-width="3"/>'));
  if(has("bakery")) g+=at(196,112,rect(0,0,120,98,"#f6d7b0",4)+repeat(6,i=>rect(i*20,0,20,18,i%2?"#fff":"#d6503f"))+rect(14,34,40,30,"#cfe3e4",3)+rect(70,40,34,58,"#9b5d44",3)+circle(34,49,7,"#e0a434"));
  if(has("bookstore")) g+=at(412,112,rect(0,0,120,98,"#c9d8f0",4)+repeat(6,i=>rect(i*20,0,20,18,i%2?"#fff":"#3d6cb3"))+rect(12,34,46,30,"#fff3c4",3)+repeat(5,i=>rect(16+i*8,40,6,22,["#d6503f","#4f8a49","#e9b949","#3d6cb3","#9b5d44"][i]))+rect(72,40,34,58,"#6d4232",3));
  if(has("fountain")) g+=at(584,190,`<ellipse cx="60" cy="56" rx="62" ry="18" fill="#9fb3c8"/><ellipse cx="60" cy="50" rx="54" ry="13" fill="#7fc4e9"/>`+rect(54,14,12,38,"#9fb3c8",3)+path("M60 14Q40 -4 30 30M60 14Q80 -4 90 30","none").replace("/>",' stroke="#bfe6ff" stroke-width="4" class="anim-sway"/>'));
  if(has("flowers")) g+=[18,128,604].map(x=>at(x,198,rect(0,10,96,16,"#9b5d44",3)+repeat(6,i=>circle(10+i*15,8,7,["#ff9fb2","#ffd65a","#c39bff"][i%3])))).join("");
  if(has("lights")) g+='<path d="M0 34Q180 84 360 40Q540 84 720 34" fill="none" stroke="#4b5565" stroke-width="2"/>'+repeat(16,i=>{const x=22+i*44,y=Math.abs(Math.sin((x/360)*Math.PI))*42+34;return circle(x,y,6,["#ffd65a","#ff9fb2","#9fe0ff","#b6f0a8"][i%4]);});
  return g?'<g class="scene-growth">'+g+'</g>':"";
 }
 const cache=new Map();
 /** `state` is what a hobby scene should show (hobby-art.js), or {shops} for the street: the five buildings from left to right. */
 function draw(setting,cls="avatar-backdrop",when,state){
  const kind=Object.hasOwn(aliases,setting)?aliases[setting]:setting;
  const outdoor=outdoorArt.kinds.includes(kind);
  const sky=when||globalThis.practiceSky?.now()||{phase:"day",season:"none"};
  if(hobbyArt.kinds.includes(kind)){
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg"), {back,front}=hobbyArt.draw(kind,state,sky);
   svg.setAttribute("viewBox","0 0 720 360");svg.setAttribute("preserveAspectRatio","xMidYMid slice");
   svg.setAttribute("aria-hidden","true");svg.dataset.setting=kind;svg.classList.add(...cls.split(" "));
   if(["lake","golf","square"].includes(kind)){svg.dataset.phase=sky.phase;svg.dataset.season=sky.season;}
   svg.innerHTML=back+'<g class="scene-people"></g>'+front;
   return svg;
  }
  const grown=["street","crossing","pickup"].includes(kind)?(globalThis.townGrowth?.current()||[]).map(f=>f.id):[];
  const shops=kind==="street"&&state?.shops?.map(id=>outdoorArt.shopKinds[id]);
  const key=[kind,sky.phase,sky.season,shops||"",...grown].join("|");
  if(!cache.has(key)){
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
   svg.setAttribute("viewBox","0 0 720 360");svg.setAttribute("preserveAspectRatio","xMidYMid slice");
   svg.setAttribute("aria-hidden","true");svg.dataset.setting=kind;
   if(outdoor){svg.dataset.phase=sky.phase;svg.dataset.season=sky.season;}
   if(grown.length) svg.dataset.growth=grown.join(" ");
   svg.innerHTML=(outdoor?outdoorArt.draw(kind,sky.phase,sky.season,growth(grown),shops||undefined):inside(kind,sky.phase,sky.season))+finish(outdoor);
   cache.set(key,svg);
  }
  const copy=cache.get(key).cloneNode(true);copy.classList.add(...cls.split(" "));return copy;
 }
 /** Adds rooms: {name:(tools,phase,season)=>svg}. */
 const add=rooms=>Object.assign(added,rooms);
 return {draw,add,has:kind=>Object.hasOwn(added,kind)};
})();
