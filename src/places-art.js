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
 /** A line with round ends. */
 const stroke=(d,color,w)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const fade=(art,opacity)=>`<g opacity="${opacity}">${art}</g>`;
 /** Pictures for signs, about 40 wide around 0,0. A sign shows a picture, because a line without words tells nobody anything. */
 const symbols={
  cup:path("M-14 -8H9V6Q9 15 0 15H-5Q-14 15 -14 6Z",paper)+stroke("M9 -5H13Q18 -5 18 0T10 7",paper,3.4)+stroke("M-8 -20Q-4 -17 -8 -13M2 -20Q6 -17 2 -13",paper,3),
  book:path("M0 -9Q-10 -17 -21 -12V12Q-10 7 0 15Q10 7 21 12V-12Q10 -17 0 -9Z",paper)+stroke("M0 -8V13M-15 -6L-6 -4M-15 1L-6 3M15 -6L6 -4M15 1L6 3",teal,2.6),
  apple:path("M0 -7Q-15 -15 -16 2Q-14 17 -5 17Q0 14 5 17Q14 17 16 2Q15 -15 0 -7Z","#e2604f")+stroke("M0 -8Q0 -14 4 -18",wood,3)+path("M4 -12Q10 -22 18 -17Q14 -9 4 -12Z","#8cc27a"),
  carrot:path("M-14 16Q-12 -2 2 -8L9 -1Q4 13 -14 16Z","#ef9a45")+stroke("M5 -5L10 -17M7 -4L18 -13M8 -2L20 -3","#8cc27a",4),
  bottle:path("M-5 -18H5V-9Q10 -5 10 2V17H-10V2Q-10 -5 -5 -9Z",paper)+rect(-10,2,20,9,"#4f8fbf"),
  wash:circle(0,0,16,paper)+path("M-12 1Q-6 -4 0 1T12 1Q11 12 0 12T-12 1Z","#6fb0d0")+circle(-4,-6,2.4,"#6fb0d0")+circle(5,-7,1.8,"#6fb0d0"),
  pill:`<g transform="rotate(-38)">${rect(-19,-8,38,16,paper,8)}${path("M0 -8H11A8 8 0 0 1 11 8H0Z","#ef8a7a")}</g>`,
  mail:rect(-20,-13,40,27,paper,3)+stroke("M-18 -11L0 4L18 -11","#3d6cb3",3),
  scissors:stroke("M-9 -17L7 8M9 -17L-7 8",paper,4.4)+`<g fill="none" stroke="${paper}" stroke-width="3.8"><circle cx="-10" cy="12" r="5.6"/><circle cx="10" cy="12" r="5.6"/></g>`,
  key:`<g fill="none" stroke="${paper}" stroke-width="5"><circle cx="-10" cy="0" r="8"/></g>`+stroke("M-2 0H18V8M10 0V7",paper,5),
  paw:oval(0,8,11,9,paper)+oval(-14,-3,4.6,6,paper)+oval(-5,-11,4.6,6.4,paper)+oval(5,-11,4.6,6.4,paper)+oval(14,-3,4.6,6,paper),
  cross:rect(-6,-17,12,34,"#d6503f",2)+rect(-17,-6,34,12,"#d6503f",2),
  heart:path("M0 15Q-20 1 -17 -9Q-11 -19 0 -8Q11 -19 17 -9Q20 1 0 15Z","#e2604f"),
  coin:circle(0,0,16,gold)+circle(0,0,12,"#f6cf8b")+stroke("M5 -4Q3 -7 -1 -6.5Q-5 -5.5 -4 -2.5Q-3 0 0 0Q4 .5 4.5 3Q5 6 1 6.5Q-3 7 -5 4M0 -9.5V9.5",ink,2.4),
  person:circle(0,-9,8,paper)+path("M-15 17Q-15 2 0 2T15 17Z",paper),
  camera:rect(-19,-10,38,25,paper,5)+rect(-7,-16,14,8,paper,2)+circle(0,3,8,ink)+circle(0,3,4,"#8fd0e0"),
  weight:rect(-13,-3,26,6,paper)+rect(-19,-11,7,22,paper,3)+rect(12,-11,7,22,paper,3),
  pins:repeat(3,i=>at(i*12-12,i===1?-2:2,path("M-3 -14Q0 -19 3 -14Q4 -8 2 -5Q6 2 4 12H-4Q-6 2 -2 -5Q-4 -8 -3 -14Z",paper)+rect(-2.6,-7,5.2,2.4,"#d6503f"))),
  house:path("M-19 1L0 -17L19 1H13V16H-13V1Z",paper)+rect(-4,4,8,12,"#a86f4c"),
  note:stroke("M-6 10V-14L11 -17V7",paper,4)+oval(-10,11,6,4.6,paper)+oval(7,8,6,4.6,paper),
  ball:circle(0,0,15,paper)+path("M0 -7L7 -2L4 6H-4L-7 -2Z",ink)+stroke("M0 -7V-14M7 -2L14 -4M4 6L9 12M-4 6L-9 12M-7 -2L-14 -4",ink,2),
  leaf:path("M-13 14Q-17 -13 15 -16Q17 13 -13 14Z","#8cc27a")+stroke("M-13 15Q-3 1 7 -7","#4f8a49",2.6),
  brush:stroke("M14 -16L-1 0",wood,5)+path("M-3 -3L4 4Q0 15 -15 15Q-8 9 -9 3Q-8 -3 -3 -3Z","#ef8a7a")
 };
 /** A sign on the wall with one picture or a few. */
 const sign=(x,y,w,h,color,names,size=1)=>rect(x,y,w,h,color,9)+names.map((name,i)=>at(x+w*(i+.5)/names.length,y+h/2,symbols[name],size)).join("");
 /** A note on a board: colored paper with a pin and a picture in the color of the board's symbols. */
 const pinned=(x,y,w,h,color,name)=>rect(x,y,w,h,color,2)+at(x+w/2,y+h/2+2,symbols[name],.62)+circle(x+w/2,y+3,3,"#d6503f");
 /** A framed picture. */
 const frame=(x,y,w,h,art)=>rect(x+3,y+4,w,h,"#00000022",3)+rect(x,y,w,h,ink,3)+rect(x+5,y+5,w-10,h-10,paper,1)+at(x+5,y+5,art);
 /** The room itself: a wall in its own color, a light skirting board and the floor. */
 const shell=(wall,floor)=>rect(0,0,720,226,wall)+floor+rect(0,222,720,16,"#f8f2e7")+rect(0,222,720,2,"#ffffff")+rect(0,237,720,4,"#21395133");
 /** A wooden floor. The boards run toward the back. */
 const planks=(color,line)=>rect(0,238,720,122,color)+repeat(11,i=>path(`M${i*72-1} 240H${i*72+1}L${i*98-128} 360H${i*98-131}Z`,line))+
  repeat(10,i=>{const y=[262,300,334][i%3],k=(y-240)/120,left=x=>x*72+(x*98-130-x*72)*k;return path(`M${left(i)} ${y}H${left(i+1)}V${y+2}H${left(i)}Z`,line);});
 /** A curtain beside a window, gathered at the side. */
 const curtain=(x,y,w,h,color)=>path(`M${x} ${y}H${x+w}Q${x+w-5} ${y+h*.55} ${x+w+3} ${y+h}H${x-3}Q${x+5} ${y+h*.55} ${x} ${y}Z`,color)+fade(repeat(3,i=>stroke(`M${x+w*(i+1)/4} ${y+4}Q${x+w*(i+1)/4+(i-1)*3} ${y+h*.55} ${x+w*(i+1)/4} ${y+h-4}`,ink,2.4)),.16);
 /** A lamp that hangs from the ceiling. It shines when it is dark outside. */
 const pendant=(x,y,color,dark)=>rect(x-1.5,0,3,y,ink)+(dark?fade(circle(x,y+18,46,gold),.28):"")+path(`M${x-27} ${y+20}Q${x-24} ${y-3} ${x} ${y-3}T${x+27} ${y+20}Z`,color)+oval(x,y+20,15,4.5,dark?"#ffe9a8":"#fff6df");
 /** A chair for waiting, seen from the front. */
 const seat=(x,y,color,edge)=>rect(x,y-46,54,50,color,13)+rect(x+7,y-39,40,30,"#ffffff22",8)+rect(x-3,y,60,13,edge,6)+rect(x+4,y+13,6,34,ink,2)+rect(x+44,y+13,6,34,ink,2);
 const clock=(x,y,r=17)=>circle(x,y,r,ink)+circle(x,y,r-4,"#ffffff")+stroke(`M${x} ${y-r*.5}V${y}L${x+r*.36} ${y+r*.2}`,ink,2.8);
 /** A computer screen on a foot. */
 const monitor=(x,y,color="#9fd3e0")=>rect(x+27,y+44,12,14,ink)+rect(x+15,y+55,36,5,ink,2)+rect(x,y,66,46,ink,5)+rect(x+5,y+5,56,36,color,2)+path(`M${x+5} ${y+5}H${x+34}L${x+16} ${y+41}H${x+5}Z`,"#ffffff33");
 const added={};
 /** The inside of a place: floor, walls and the things that belong to that kind of place, lit for the time of day. */
 function inside(kind,phase,season){
  const dark=phase==="evening"||phase==="night";
  const base=rect(0,0,720,360,"#ede3d1")+rect(0,213,720,28,"#93aca9")+rect(0,213,720,3,"#ffffff66")+rect(0,235,720,6,"#21395126")+rect(0,240,720,120,"#c8b194")+
   path("M0 252H720V273H0ZM0 322H720V325H0ZM166 240H170L87 360H80ZM550 240H554L640 360H633Z","#b59b80")+
   path("M0 0H720V22H0ZM0 0L132 242H0Z","#283b5114");
  const window=at(42,38,windowView(phase,season));
  // By day the large window on the left lights the floor.
  const sun=phase==="day"?fade(path("M70 240H250L420 360H170Z","#fff1c4"),.22):"";
  const counter=rect(340,166,369,95,teal)+rect(331,157,387,14,wood,3)+repeat(9,i=>rect(349+40*i,174,4,83,"#175858"));
  const desk=rect(368,137,140,13,wood)+rect(382,150,110,12,ink);
  // Rooms that load with their feature (town-art.js).
  if(Object.hasOwn(added,kind)) return added[kind]({repeat,rect,path,circle,oval,at,tileFloor,plant,shelf,windowView,base,window,counter,ink,wood,teal,paper,gold},phase,season);
  switch(kind){
   case "store":
    // Grocery aisle: produce bins on the left, a drinks cooler on the right, an aisle sign overhead.
    return base+tileFloor("#dcd6c8","#c7bfae")+rect(286,0,4,40,ink)+rect(430,0,4,40,ink)+sign(266,32,188,50,teal,["bottle","apple","carrot"],.92)+
     sign(28,96,214,48,"#3f7a45",["apple","carrot","apple"])+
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
     rect(228,30,8,206,ink)+sign(206,16,52,46,teal,["coin"])+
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
      sign(256,30,208,56,teal,["wash","wash","wash"],1.15)+
      repeat(6,i=>machine(14+i*116,124,false))+
      rect(20,262,206,14,wood,4)+rect(30,276,8,60,ink)+rect(208,276,8,60,ink)+
      at(60,226,path("M0 10H96L88 38H8Z","#d8b56d")+repeat(3,i=>rect(10+i*28,0,26,12,["#d9574a","#4f8fbf","#7cb26a"][i],3)))+
      at(606,282,path("M0 6H88L80 54H8Z","#e2c78f")+repeat(4,i=>rect(10+i*20,10,4,40,"#c9a86a")));}
   case "hallway":
    // Custodial job: a school or office hallway with doors and lockers, a cleaning cart and a wet floor sign.
    return base+rect(0,0,720,213,"#e8edf0")+tileFloor("#d8dde0","#c3cacf")+
     [[40,"#7f97a3","brush"],[300,"#5b8fb0","person"],[560,"#7f97a3","book"]].map(([x,c,name])=>at(x,60,rect(0,0,110,180,"#c9d3d8",4)+rect(8,8,94,172,c,3)+circle(88,96,6,"#e8edf0")+sign(26,20,58,44,teal,[name],.9))).join("")+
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
    // Library: tall shelves on both sides, a sign with a book, and a reading chair with a lamp by the window.
    return shell("#efdfc4",planks("#c8b194","#b59b80"))+at(280,72,windowView(phase,season),.74)+at(24,24,shelf(false))+at(509,24,shelf(false))+
     sign(300,14,120,46,teal,["book"],1.1)+
     rect(300,216,120,12,wood,4)+rect(308,228,8,34,ink)+rect(404,228,8,34,ink)+repeat(3,i=>rect(318+i*2,206-i*9,46-i*5,9,covers[i+1],2))+rect(388,176,5,40,ink)+path("M372 180L380 156H402L410 180Z",gold)+(dark?fade(circle(391,176,38,gold),.3):"")+
     at(222,206,plant(),.86)+at(636,240,rect(0,0,74,50,"#8a5a3c",5)+rect(5,5,64,18,"#a8704a",3)+repeat(4,i=>rect(9+i*15,[-22,-26,-19,-24][i],13,[27,31,24,29][i],covers[(i+2)%5],2))+circle(14,56,8,ink)+circle(60,56,8,ink));
   case "office":
    // Office: a desk with a computer and a lamp, a board with notes, and a shelf with folders.
    return shell("#dfe6dd",planks("#c8b194","#b59b80")+sun)+window+rect(30,30,240,8,wood,4)+
     rect(318,34,214,124,wood,5)+rect(326,42,198,108,"#e9d3ad",2)+pinned(338,52,50,42,teal,"person")+pinned(400,52,50,42,"#556685","mail")+pinned(462,52,50,42,"#bf674c","cup")+pinned(338,104,50,40,"#3d6cb3","note")+rect(400,104,112,40,paper,2)+repeat(4,i=>rect(412+i*24,[126,118,122,110][i],15,[14,22,18,30][i],[gold,teal,"#bf674c","#3d6cb3"][i]))+
     rect(556,92,146,9,wood,3)+rect(556,44,146,9,wood,3)+repeat(7,i=>rect(562+i*14,58,12,34,covers[i%5],2)+rect(565+i*14,78,6,6,paper,1))+at(676,72,plant(),.2)+repeat(3,i=>rect(566+i*40,[26,20,28][i],30,[18,24,16][i],["#cb9061","#789d90","#e9d3ad"][i],3))+
     // The chair is behind the desk.
     rect(520,150,72,92,"#3d4f66",16)+rect(528,158,56,60,"#51678a",10)+
     rect(428,222,268,14,wood,5)+rect(440,236,96,58,"#8a5a3c",4)+repeat(2,i=>rect(448,242+i*25,80,20,"#a8704a",3)+rect(480,250+i*25,16,4,ink,2))+rect(676,236,10,58,"#8a5a3c")+
     monitor(604,164)+rect(546,214,46,7,"#e9eef2",2)+path("M446 222H474L470 216H450Z",ink)+stroke("M460 216L452 186L474 170",ink,4)+path("M466 160L492 176L478 190Z",gold)+(dark?fade(circle(486,186,34,gold),.3):"")+at(506,212,symbols.cup,.6)+at(18,196,plant(),.98);
   case "classroom":
    // Classroom: a green board with chalk drawings, a desk with a globe and books, and a window.
    return shell("#f0e3cb",planks("#c8b194","#b59b80")+sun)+window+rect(30,30,240,8,wood,4)+
     rect(318,28,372,150,wood,5)+rect(327,37,354,132,"#286261",2)+fade(stroke("M352 146Q396 118 440 146T528 146",paper,4)+stroke("M468 66L494 112H442Z",paper,4)+`<g fill="none" stroke="${paper}" stroke-width="4"><circle cx="386" cy="86" r="17"/><rect x="532" y="68" width="42" height="42" rx="3"/></g>`+repeat(8,i=>stroke(`M${386+23*Math.cos(i*.785)} ${86+23*Math.sin(i*.785)}L${386+30*Math.cos(i*.785)} ${86+30*Math.sin(i*.785)}`,paper,4))+stroke("M612 60L618 76L636 77L622 88L627 105L612 95L597 105L602 88L588 77L606 76Z",paper,4),.9)+rect(330,172,348,8,"#8a5a3c",3)+repeat(3,i=>rect(400+i*26,167,18,5,["#ffffff","#ffd65a","#ff9fb2"][i],2))+
     rect(428,222,268,14,wood,5)+rect(440,236,244,54,"#8a5a3c",4)+rect(452,244,220,38,"#a8704a",3)+
     stroke("M622 178A26 26 0 1 1 610 216",wood,4)+circle(628,196,20,"#5fa3c6")+path("M614 188Q622 178 632 184Q628 194 618 196ZM628 200Q640 194 645 204Q638 214 630 210Z","#7cb26a")+rect(612,217,32,6,ink,3)+
     repeat(3,i=>rect(470+i*3,212-i*10,60-i*6,10,covers[i],2)+rect(476+i*3,214-i*10,44-i*6,5,paper))+at(560,210,symbols.apple,.62)+at(18,196,plant(),.98);
   case "bank":
    // Bank: tellers behind glass, a rope for the line and a cash machine. A coin on the sign says where you are.
    return shell("#e3e7ee",tileFloor("#c8b194","#b9a184"))+rect(236,20,286,56,ink,10)+at(292,48,symbols.coin)+at(379,48,symbols.coin,1.25)+at(466,48,symbols.coin)+
     rect(300,92,404,72,"#cfe9f2")+path("M316 92H372L338 164H300V124ZM520 92H560L526 164H486Z","#ffffff55")+repeat(5,i=>rect(300+i*100,92,5,72,ink))+rect(296,86,412,8,ink,3)+rect(292,158,420,15,wood,4)+rect(300,173,404,83,"#5d6f86")+
     repeat(4,i=>rect(322+i*100,182,56,66,"#4b5b70",4)+rect(330+i*100,150,36,9,paper,2))+
     rect(30,84,104,168,"#2f5d8a",12)+rect(30,84,104,30,"#244a70",12)+at(82,99,symbols.coin,.72)+rect(42,122,80,46,"#9fd3e0",4)+rect(50,130,64,30,paper,3)+repeat(3,i=>rect(56+i*19,138,14,14,["#6fa35a","#e0a434","#c9604a"][i],3))+rect(48,178,30,24,"#c9d3d8",3)+repeat(9,i=>rect(51+(i%3)*9,181+Math.floor(i/3)*7,6,5,ink,1))+rect(86,182,34,6,ink,3)+rect(54,214,56,9,ink,4)+rect(60,217,44,12,"#8cc394",2)+
     rect(170,228,7,62,wood,3)+rect(262,228,7,62,wood,3)+circle(173.5,226,7,gold)+circle(265.5,226,7,gold)+oval(173.5,292,15,5,ink)+oval(265.5,292,15,5,ink)+stroke("M176 238Q219 270 263 238","#a33b3b",7)+at(634,192,plant(),.84);
   case "clinic":
    // Waiting room: a desk to check in at, a cross on the wall, chairs, and room for people in the middle.
    return shell("#dcebea",tileFloor("#c8b194","#b9a184"))+rect(0,150,720,72,"#cfe2e0")+rect(0,146,720,5,"#8fb8b8")+
     rect(300,26,96,96,"#ffffff",16)+at(348,74,symbols.cross,1.9)+
     frame(34,34,84,88,rect(0,0,74,78,"#e6f2ec")+at(37,30,symbols.heart,1.2)+stroke("M8 62H22L28 50L36 72L42 62H66","#196c69",3.4))+frame(140,34,84,88,rect(0,0,74,78,"#fdf0dc")+at(22,24,symbols.apple,.8)+at(53,26,symbols.carrot,.8)+at(24,58,symbols.leaf,.72)+oval(52,58,12,9,"#e8b05c"))+
     rect(432,170,270,86,"#eef6f8",6)+repeat(3,i=>rect(444+i*86,182,72,62,"#d5e7ea",5))+rect(424,158,286,15,"#7fb3c2",5)+monitor(604,100)+rect(462,142,38,17,paper,2)+rect(512,134,14,25,"#8fd0e0",3)+rect(515,128,8,8,ink,2)+
     clock(560,60,22)+sign(452,34,66,52,"#2f7f86",["person"])+
     repeat(3,i=>seat(34+i*78,226,teal,"#15504e"))+at(262,170,plant(),.9);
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
    // Café: a counter with an espresso machine and a pastry case, a board with pictures of what they sell, and a table by the window.
    return shell("#f1dcbf",planks("#c8b194","#b59b80")+sun)+rect(0,0,720,10,"#a8683f")+rect(296,116,424,106,"#e6c79f")+repeat(8,i=>rect(300+i*54,116,2,106,"#d6b387"))+
     window+rect(30,27,240,14,"#a8452f",4)+repeat(8,i=>path(`M${30+i*30} 41H${60+i*30}Q${60+i*30} 60 ${45+i*30} 60T${30+i*30} 41Z`,i%2?"#fff6df":"#c9604a"))+
     rect(372,24,246,78,wood,6)+rect(379,31,232,64,"#2d4a4a",3)+at(420,66,symbols.cup)+
     at(495,66,path("M-23 8Q-20 -14 0 -15T23 8Q12 0 0 2T-23 8Z","#e8b05c")+stroke("M-11 -10L-8 3M0 -14V2M11 -10L8 3","#b97c36",2.6))+at(570,66,path("M-20 2Q-18 -15 0 -15T20 2Z","#e0a45a")+rect(-21,1,42,5,"#8cc27a",2)+rect(-20,6,40,4,"#e2604f",2)+rect(-20,10,40,7,"#e0a45a",3))+
     counter+rect(340,254,370,7,"#0f4a48")+
     // The pastry case on one end and the machine on the other. Whoever works here stands in the middle.
     rect(346,110,88,48,"#cfe9ee",6)+rect(346,132,88,3,"#8fb0b8")+repeat(3,i=>oval(364+i*26,127,9,6,["#e0a45a","#c98b4b","#f2c9a0"][i])+oval(364+i*26,150,9,6,["#f7c9d6","#8a5a3c","#e8b05c"][i]))+path("M350 112H372L356 156H350Z","#ffffff55")+
     rect(626,96,78,62,"#c9403a",7)+rect(626,96,78,14,"#a5302b",7)+rect(636,116,58,12,"#dfe6ea",3)+rect(645,128,7,9,ink)+rect(677,128,7,9,ink)+path("M640 142H657L655 156H642ZM672 142H689L687 156H674Z",paper)+circle(642,103,3,gold)+circle(653,103,3,"#8fe0d4")+repeat(4,i=>rect(638+i*14,86,12,10,paper,2))+
     [318,666].map(x=>pendant(x,14,"#c9604a",dark)).join("")+
     // A table for two.
     rect(16,196,40,46,"#8a5a3c",9)+rect(14,240,44,9,"#6f4630",4)+rect(19,249,6,46,ink)+rect(47,249,6,46,ink)+rect(212,196,40,46,"#8a5a3c",9)+rect(210,240,44,9,"#6f4630",4)+rect(215,249,6,46,ink)+rect(243,249,6,46,ink)+
     rect(127,232,14,72,ink)+oval(134,306,40,8,ink)+oval(134,230,76,14,"#a8683f")+oval(134,226,76,13,wood)+at(112,214,symbols.cup,.72)+oval(160,223,16,5,paper)+oval(160,219,10,5,"#e0a45a");
   case "pharmacy":
    // Pharmacy: medicine on shelves, a counter to pick it up at, and chairs to wait in. The sign has a pill.
    return shell("#e6efea",tileFloor("#e4e8ea","#cfd6da"))+
     rect(300,18,404,140,"#bcd3cb",6)+repeat(3,r=>rect(308,60+r*42,388,7,"#8fb0a6",2)+repeat(13,j=>j>4&&j<8&&r<2?"":(j+r)%3?rect(314+j*29,36+r*42,17,24,["#ffffff","#d9574a","#4f8fbf","#f0c24f"][(j+r)%4],3)+rect(314+j*29,46+r*42,17,7,["#4f8fbf","#ffffff","#ffffff","#ffffff"][(j+r)%4]):rect(314+j*29,42+r*42,22,18,["#8cc394","#f2c6b4","#cfd8ee"][j%3],2)))+
     sign(452,26,96,72,"#2f8a5f",["pill"],1.6)+counter+rect(340,254,370,7,"#0f4a48")+
     monitor(626,100)+path("M364 158V128H398V158Z",paper)+path("M364 128L370 122H392L398 128Z","#e0d4b6")+at(381,144,symbols.pill,.6)+
     clock(64,62,24)+frame(120,34,110,88,rect(0,0,100,78,"#7fb3c2")+at(30,40,symbols.bottle,1.2)+at(70,40,symbols.heart,1.1))+
     repeat(3,i=>seat(34+i*76,226,"#5f9bd0","#3f78ab"));
   case "salon":
    // Hair salon: mirrors with lights, chairs that turn, a shelf with bottles and a sink to wash hair.
    return shell("#f3e0e6",tileFloor("#efe6ea","#dccfd5"))+
     repeat(3,i=>at(56+i*172,24,rect(-4,-4,128,154,"#c98a9d",13)+rect(4,4,112,138,"#e4f2f6",9)+path("M22 4H52L20 100L4 118V62ZM74 4H86L28 142H14Z","#ffffff88")+repeat(4,j=>circle(0,18+j*36,5,dark?"#ffe9a8":"#fff6df")+circle(120,18+j*36,5,dark?"#ffe9a8":"#fff6df"))))+
     rect(40,182,500,12,wood,4)+repeat(3,i=>at(62+i*172,182,rect(0,-24,11,24,["#4f8fbf","#c9604a","#6fa35a"][i],3)+rect(2,-31,7,8,ink,2)+rect(17,-18,13,18,["#e0a434","#8cc394","#8f7fc0"][i],3)+rect(84,-20,20,20,"#dfe6ea",3)+stroke("M88 -20L85 -36M94 -20V-40M99 -20L104 -35",ink,3)))+
     repeat(3,i=>at(76+i*172,196,rect(6,0,68,58,"#33414f",13)+rect(14,7,52,42,"#465869",9)+rect(-4,50,88,20,"#33414f",9)+rect(34,70,12,30,"#9aa3ad")+rect(14,98,52,8,"#9aa3ad",4)))+
     sign(580,24,112,56,"#a5486a",["scissors"],1.25)+rect(586,104,104,9,wood,3)+repeat(5,i=>rect(592+i*20,80+(i%2)*5,13,24-(i%2)*5,["#8fd0e0","#f2c6d6","#e0a434","#8cc394","#c9a0dc"][i],3))+
     path("M590 204H704L694 238H600Z","#ffffff")+rect(584,196,126,11,"#e6ebee",5)+stroke("M646 196V176Q646 166 658 166T668 176","#9aa3ad",6)+rect(632,238,32,54,"#e6ebee",3);
   case "gym":
    // Gym: a desk by the door, two treadmills in front of a mirror, weights on a rack, a big ball and a mat.
    return shell("#dfe7ec",rect(0,238,720,122,"#5b6573")+repeat(6,i=>rect(0,254+i*20,720,1.6,"#67727f")))+rect(0,166,720,56,"#c3d0d8")+rect(0,162,720,5,"#e0a434")+
     rect(212,26,292,132,"#9fb4bd",6)+rect(218,32,280,120,"#d3e6ec",3)+path("M240 32H290L248 152H218V94ZM380 32H404L362 152H338Z","#ffffff66")+
     sign(34,24,134,52,"#b23a3a",["weight","heart"])+
     rect(20,168,166,86,teal,8)+rect(12,156,182,14,wood,4)+rect(30,182,68,58,"#1f7f7a",5)+rect(106,182,68,58,"#1f7f7a",5)+monitor(26,98)+repeat(3,i=>rect(118+i*20,132,13,25,["#8fd0e0","#ffffff","#8fd0e0"][i],3)+rect(121+i*20,127,7,7,ink,2))+
     repeat(2,i=>at(226+i*138,150,path("M-4 112L104 88L112 100L4 126Z","#2b2f36")+path("M6 110L98 90L102 95L10 116Z","#454d5a")+stroke("M96 92L84 12",  "#c9d3d8",7)+stroke("M84 34L46 40","#c9d3d8",6)+rect(62,-6,46,28,"#2b2f36",5)+rect(68,-1,34,15,"#9fd3e0",2)))+
     at(536,92,rect(0,0,8,152,"#8d9aa8",3)+rect(158,0,8,152,"#8d9aa8",3)+repeat(3,r=>rect(0,34+r*44,166,7,"#8d9aa8",2)+repeat(3,j=>at(32+j*51,24+r*44,rect(-12,-3,24,6,"#c9d3d8")+rect(-20,-11,10,22,["#c9503f","#3d6cb3","#4f8a49"][r],3)+rect(10,-11,10,22,["#c9503f","#3d6cb3","#4f8a49"][r],3)))))+
     circle(668,296,34,"#e0a434")+fade(oval(658,284,12,8,"#ffffff"),.4)+path("M30 306H172L194 330H16Z","#6a62a6")+path("M36 311H168L172 316H32Z","#837bbd");
   case "postoffice":
    // Post office: a wall of mailboxes, a counter with a scale and packages, and a sign with an envelope.
    return shell("#e2eaf2",tileFloor("#e1e4e8","#cbd0d6"))+
     at(24,22,rect(0,0,252,182,"#8fa3b5",7)+repeat(5,r=>repeat(6,j=>rect(9+j*40,9+r*34,35,29,"#c9d6e2",3)+rect(16+j*40,16+r*34,15,6,"#ffffff",1)+circle(36+j*40,27+r*34,3,gold))))+
     sign(330,22,250,60,"#2f5ea8",["mail","mail","mail"])+rect(330,76,250,8,"#c9403a",3)+
     rect(606,30,92,76,wood,5)+repeat(2,i=>rect(612,60+i*36,80,5,"#8a5a3c"))+repeat(2,i=>rect(616+i*38,40,30,20,["#cb9061","#d8a372"][i],2)+rect(616+i*38,74,30,22,["#ffffff","#cb9061"][i],2))+
     counter+rect(340,254,370,7,"#0f4a48")+
     rect(356,132,62,27,"#9aa3ad",5)+rect(350,124,74,9,"#cfd8dc",4)+circle(387,146,8,"#ffffff")+stroke("M387 146L391 141",ink,2)+rect(362,92,50,32,"#cb9061",3)+rect(382,92,10,32,paper)+
     monitor(628,98)+repeat(3,i=>rect(572,150-i*7,40,7,["#ffffff","#f3e6c8","#ffffff"][i],1))+
     at(56,250,rect(0,0,190,12,wood,4)+rect(12,12,8,58,ink)+rect(170,12,8,58,ink)+rect(24,-26,58,26,"#cb9061",3)+rect(48,-26,10,26,paper)+rect(98,-8,46,8,"#ffffff",1)+stroke("M156 -2L168 -20",ink,4));
   case "restaurant":
    // Sit-down restaurant: two booths with lamps above them, a stand by the door where someone meets you, and a board with pictures of the food.
    {const booth=x=>rect(x,146,38,142,"#a5433b",14)+rect(x+6,154,26,70,"#bd574d",9)+rect(x+168,146,38,142,"#a5433b",14)+rect(x+174,154,26,70,"#bd574d",9)+rect(x+30,236,30,16,"#bd574d",6)+rect(x+146,236,30,16,"#bd574d",6)+
      rect(x+97,216,12,72,ink)+rect(x+80,284,46,6,ink,3)+rect(x+48,206,110,12,"#8a5a3c",4)+path(`M${x+50} 204H${x+156}V214H${x+50}Z`,paper)+oval(x+78,202,15,4.5,"#ffffff")+oval(x+78,198,9,5,"#e8963a")+oval(x+128,202,15,4.5,"#ffffff")+oval(x+128,198,9,5,"#6fa35a")+rect(x+98,186,9,18,"#8fd0e0",2);
    return shell("#f3dcbf",planks("#cdb08c","#b9996f"))+rect(0,150,720,72,"#4f7a6a")+rect(0,146,720,6,"#3a5f52")+repeat(12,i=>rect(i*62+8,160,46,54,"#5b8a79",3))+
     at(262,30,windowView(phase,season),.5)+
     rect(26,24,206,100,wood,6)+rect(33,31,192,86,"#2d4a4a",3)+repeat(3,i=>at(66+i*62,74,oval(0,8,25,9,"#ffffff")+[path("M-17 5Q-12 -14 0 -14T17 5Z","#e8b05c")+circle(-6,-4,2.4,"#c9503f")+circle(5,-7,2.4,"#6fa35a"),oval(0,2,16,8,"#c98b4b")+stroke("M-8 0Q0 -8 8 0","#8a5a3c",2.6),path("M-16 5Q-14 -10 0 -8T16 5Z","#6fa35a")+circle(-5,-3,4,"#e2604f")+circle(6,-2,4,"#e2604f")][i]))+
     frame(404,42,74,60,rect(0,0,64,50,"#f7c9a0")+circle(22,20,9,"#e2604f")+path("M0 50Q18 26 38 40T64 30V50Z","#4f7a6a"))+frame(622,36,62,74,rect(0,0,52,64,"#dfeae4")+at(26,36,symbols.leaf,1.1))+
     booth(272)+booth(494)+[375,597].map(x=>pendant(x,82,"#d98b3a",dark)).join("")+
     path("M52 206H132L124 292H60Z","#8a5a3c")+rect(44,196,96,13,wood,4)+at(92,250,symbols.cup)+path("M62 196L74 176H118L124 196Z",paper)+stroke("M80 184H110M78 190H114","#9fb0bd",2.6)+circle(126,188,6,gold)+at(4,196,plant(),.66);}
   case "theater":
    // Movie theater: a big screen between red curtains, rows of seats and small lights along the floor.
    return rect(0,0,720,360,"#232740")+rect(0,0,720,18,"#1a1d31")+rect(112,22,496,166,"#11131f",8)+rect(120,30,480,150,"#7fb8dc",3)+rect(120,30,480,60,"#f3b98a")+rect(120,76,480,34,"#eeb0a0")+circle(300,98,30,"#ffe9a8")+path("M120 122Q190 78 262 112T404 96T600 116V180H120Z","#5c7fa8")+path("M120 146Q220 112 330 140T600 134V180H120Z","#3f6f73")+
     path("M452 150Q470 128 496 150Z",paper)+rect(472,120,3,30,ink)+path("M476 122L494 142H476Z","#e2604f")+
     repeat(2,s=>`<g${s?' transform="translate(720 0) scale(-1 1)"':""}>${path("M0 0H112Q104 90 118 206H0Z","#9b2f3a")}${repeat(4,i=>path(`M${14+i*26} 0H${24+i*26}Q${20+i*26} 100 ${26+i*26} 206H${12+i*26}Z`,"#7d2430"))}${rect(0,150,116,10,gold,4)}</g>`)+
     fade(path("M120 180H600L690 250H30Z","#f3d7b0"),.12)+
     repeat(3,r=>repeat(9,j=>at(20+j*78-(r%2)*16,214+r*44,rect(0,-16,62,42,"#a53a48",12)+rect(7,-9,48,24,"#b94c5a",8)+rect(-3,16,68,20,"#7a2834",8))))+repeat(12,i=>circle(30+i*60,350,3.4,"#ffd98a"));
   case "centerhall":
    // Community center: flags, a board with pictures of what is on, a table with drinks and chairs to pull up.
    return shell("#f3e0c6",tileFloor("#e6dccb","#d2c6b0")+sun)+window+rect(30,30,240,8,wood,4)+
     stroke("M0 8Q180 34 360 12T720 8","#8a5a3c",2.6)+repeat(17,i=>{const x=22+i*42,y=8+Math.abs(Math.sin(x/115))*11;return path(`M${x-12} ${y}H${x+12}L${x} ${y+22}Z`,["#c9604a","#e0a434","#196c69","#3d6cb3"][i%4]);})+
     rect(300,40,224,130,wood,5)+rect(308,48,208,114,"#dcbd8f",2)+[[teal,"ball"],["#a5486a","brush"],["#3d6cb3","note"],["#6b4a5e","cup"],["#4f7a6a","person"],["#bf674c","book"]].map(([c,name],i)=>pinned(318+(i%3)*66,56+Math.floor(i/3)*54,56,46,c,name)).join("")+
     rect(556,198,152,13,wood,4)+rect(566,211,9,72,ink)+rect(690,211,9,72,ink)+path("M560 211H704V228Q632 240 560 228Z","#c9604a")+rect(640,148,46,50,"#aebac2",8)+rect(640,148,46,12,"#8d9aa8",6)+rect(660,184,8,8,ink,2)+repeat(3,i=>rect(576+i*18,184,13,14,paper,2))+
     clock(618,82,24)+
     repeat(4,i=>at(26+i*62,232,rect(0,-34,44,36,"#7f9fc9",7)+rect(-2,2,48,9,"#5d7fae",4)+rect(3,11,5,42,"#8d9aa8")+rect(36,11,5,42,"#8d9aa8")));
   case "leasing":
    // Apartment office: a desk, keys on hooks, a plan of an apartment on the wall and a box to put the rent in.
    return shell("#ebe3d3",planks("#dcd3c2","#c8bda8")+sun)+window+rect(30,30,240,8,wood,4)+
     sign(318,24,86,64,"#2f5d8a",["house"],1.3)+
     rect(426,24,132,116,"#ffffff",4)+`<g fill="none" stroke="${ink}" stroke-width="4"><path d="M436 34H548V130H436ZM492 34V70M436 86H474M492 94V130M520 94H548"/></g>`+rect(442,42,30,18,"#8fb0cf",3)+rect(504,102,34,20,"#8cc394",3)+circle(528,56,9,"#e0a434")+
     rect(582,24,118,96,wood,5)+rect(589,31,104,82,"#e9d3ad",2)+repeat(6,i=>at(609+(i%3)*32,50+Math.floor(i/3)*38,circle(0,-8,3,ink)+circle(0,2,6,["#e0a434","#8d9aa8","#c9604a"][i%3])+circle(0,2,2.4,"#e9d3ad")+rect(-2,7,4,13,["#e0a434","#8d9aa8","#c9604a"][i%3])+rect(1,14,5,3,["#e0a434","#8d9aa8","#c9604a"][i%3])))+
     rect(536,146,72,90,"#3d4f66",16)+rect(544,154,56,60,"#51678a",10)+rect(388,212,312,15,wood,5)+rect(398,227,292,62,"#8a5a3c",4)+repeat(3,i=>rect(408+i*94,236,82,44,"#a8704a",3))+monitor(612,154)+rect(420,200,46,12,paper,2)+rect(424,194,46,8,"#ffffff",2)+stroke("M480 208L492 190",ink,4)+
     rect(276,170,64,92,"#4f6f8f",7)+rect(286,184,44,8,"#22334a",3)+at(308,224,symbols.coin,.95)+at(18,196,plant(),.98);
   case "idoffice":
    // ID office: a machine that gives you a number, three windows marked with one, two and three dots, and a spot for your photo.
    return shell("#e2e8f0",tileFloor("#e1e4e8","#cbd0d6"))+
     sign(30,22,122,54,"#2f5ea8",["person","camera"],.95)+
     repeat(3,i=>at(176+i*142,30,rect(0,0,130,38,"#2f5ea8",7)+repeat(i+1,j=>circle(65-i*13+j*26,19,8,paper))+rect(0,42,130,110,"#8fa3b5",5)+rect(8,50,114,86,"#e3f1f6",3)+path("M8 50H54L20 136H8Z","#ffffff66")+rect(74,92,38,26,ink,3)+rect(78,96,30,18,"#9fd3e0",2)+rect(88,118,10,10,ink)))+
     rect(168,178,428,14,wood,4)+rect(176,192,412,62,"#4f6f9f")+repeat(3,i=>rect(188+i*142,200,106,46,"#3f5d8a",4)+rect(214+i*142,170,42,9,paper,2))+
     rect(44,118,76,138,ink,10)+rect(54,130,56,42,"#9fd3e0",4)+repeat(3,i=>circle(68+i*14,151,4.6,ink))+rect(64,186,36,8,gold,3)+path("M70 192H94V214L90 210L86 214L82 210L78 214L74 210L70 214Z",paper)+rect(34,252,96,10,"#152238",5)+
     rect(616,24,92,206,"#8fb8d8",4)+rect(616,24,92,10,wood,3)+rect(616,224,92,8,"#7ba4c4")+oval(662,262,38,9,"#8a5a3c")+rect(658,264,8,30,ink)+at(596,214,rect(-15,-20,30,22,ink,4)+circle(0,-9,7,"#8fd0e0")+stroke("M0 2V44M0 26L-14 62M0 26L14 62",ink,4),.9);
   case "urgentcare":
    // Urgent care: a check-in desk under a big cross, chairs to wait in, and the door to an exam room.
    return shell("#dcebee",tileFloor("#e8eef0","#d2dade"))+rect(0,150,720,8,"#7fb3c2")+
     rect(40,22,182,82,"#ffffff",12)+rect(40,22,182,12,"#d6503f",6)+at(92,68,symbols.cross,1.25)+at(166,68,symbols.heart,1.3)+
     rect(22,166,226,86,"#4f8fbf",8)+rect(14,154,242,15,"#cfd8dc",5)+rect(34,182,60,56,"#3f7aa8",5)+rect(104,182,60,56,"#3f7aa8",5)+rect(174,182,60,56,"#3f7aa8",5)+monitor(36,96)+rect(122,140,36,16,paper,2)+rect(172,132,12,24,"#8fd0e0",3)+rect(174,126,8,8,ink,2)+at(196,112,plant(),.42)+
     frame(300,36,70,86,rect(0,0,60,76,"#e6f2ec")+at(30,30,symbols.apple,1)+stroke("M12 62H48","#7fb3c2",5))+clock(420,66,22)+frame(470,36,70,86,rect(0,0,60,76,"#7fb3c2")+at(30,38,symbols.wash,1.3))+
     repeat(3,i=>seat(322+i*74,228,"#6fa35a","#4f8a49"))+
     rect(590,34,112,210,"#a9bcc4",5)+rect(599,43,94,201,"#f4f8f9",3)+rect(618,58,56,58,"#bfe0ea",4)+path("M618 58H650L630 116H618Z","#ffffff55")+circle(682,152,6,"#7f97a3")+sign(616,128,48,40,"#2f6f8f",["heart"],.86);
   case "hotelroom":
    // Hotel room: a made bed with a headboard, a lamp, curtains, a picture, and the cart with clean towels.
    return shell("#e6dfec",planks("#d3c3b4","#bda997")+sun)+window+rect(24,28,252,7,ink,3)+curtain(28,32,34,180,"#7a6aa8")+curtain(240,32,34,180,"#7a6aa8")+
     frame(372,24,124,66,rect(0,0,114,56,"#f7d3b0")+circle(82,20,10,"#fff6df")+path("M0 56Q30 18 58 40T114 30V56Z","#6f8fae"))+
     rect(300,106,274,134,"#6d4232",12)+rect(310,116,254,60,"#845240",8)+
     rect(302,164,270,116,"#ffffff",14)+rect(320,150,104,42,"#f1f4f8",14)+rect(450,150,104,42,"#f1f4f8",14)+fade(stroke("M330 184Q372 194 414 184M460 184Q502 194 544 184",ink,2.6),.14)+
     path("M302 214Q437 200 572 214V272Q572 282 562 282H312Q302 282 302 272Z","#8f7fc0")+path("M302 214Q437 200 572 214V232Q437 218 302 232Z","#f1edf8")+rect(310,280,12,18,ink)+rect(552,280,12,18,ink)+
     rect(598,204,92,78,"#845240",5)+rect(606,214,76,26,"#9b6450",3)+rect(638,224,12,5,gold,2)+rect(606,246,76,26,"#9b6450",3)+(dark?fade(circle(644,152,56,gold),.3):"")+rect(641,164,6,34,ink)+oval(644,202,18,5,ink)+path("M616 166L628 128H660L672 166Z","#ffd98a")+
     at(36,214,rect(0,0,132,84,"#8d9aa8",7)+rect(9,30,114,46,"#75828f",4)+repeat(3,i=>rect(12+i*38,-14+(i%2)*4,32,40-(i%2)*4,["#ffffff","#cfe3ea","#f2d9e2"][i],5)+rect(12+i*38,2,32,4,"#b6c6d2"))+repeat(2,i=>rect(24+i*30,42,18,28,["#6fa35a","#4f8fbf"][i],4)+rect(29+i*30,36,8,8,ink,2))+circle(18,90,9,ink)+circle(114,90,9,ink));
   case "kennel":
    // Animal shelter: three clean pens with a low gate, and a pet, a bed and water in each, a sign with a paw and a bin of food.
    {const pen=(x,kind,bed)=>at(x,44,rect(0,0,196,196,"#c3d4c9",8)+rect(8,10,180,178,"#eef4ee",5)+oval(98,160,68,15,bed)+at(98,146,globalThis.petCare?.art?.(kind,"grown")||symbols.paw,1.15)+path("M14 164H50L45 180H19Z","#4f8fbf")+oval(32,164,18,4.5,"#bfe3f2")+
      rect(0,0,8,196,"#8d9ba3",3)+rect(188,0,8,196,"#8d9ba3",3)+rect(0,0,196,9,"#75848d",4)+repeat(9,j=>rect(16+j*20.5,140,4,50,"#8d9ba3",2))+rect(0,134,196,9,"#75848d",4)+rect(0,187,196,9,"#75848d",4)+rect(92,130,14,20,"#5f6d76",4));
    return shell("#dcebe0",tileFloor("#cfd8cf","#b9c4b9"))+pen(20,"dog","#c9604a")+pen(262,"cat","#8f7fc0")+pen(504,"rabbit","#e0a434")+sign(226,2,268,36,"#2f7f5f",["paw","paw","paw"],.8)+
     at(612,254,rect(0,0,86,62,"#6fa35a",8)+rect(-5,-10,96,15,"#4f8a49",6)+at(43,34,symbols.paw,.8))+at(28,270,path("M0 0H56L50 38H6Z","#8d9aa8")+stroke("M4 2Q28 -34 52 2","#5f6d76",4)+oval(28,2,28,6,"#c98b4b"));}
   case "carwash":
    // Car wash: a bay with brushes and spray arches, a car and a hose reel.
    return rect(0,0,720,360,"#dfe9f0")+rect(0,240,720,120,"#8d98a3")+rect(0,300,720,6,"#e6c34a")+
     at(80,20,rect(0,0,560,24,"#3d6cb3",4)+rect(0,24,16,210,"#3d6cb3")+rect(544,24,16,210,"#3d6cb3")+repeat(10,i=>circle(40+i*52,38,6,"#bfe6ff")))+
     repeat(2,i=>at(130+i*400,80,rect(0,0,40,160,"#1e8fd0",20).replace("/>",' opacity=".8"/>')))+
     at(220,190,path("M0 60Q20 10 90 10H190Q250 10 270 60V90H0Z","#d6503f")+rect(40,20,80,32,"#cfe3ea",6)+rect(140,20,80,32,"#cfe3ea",6)+circle(56,92,20,"#2b2f36")+circle(214,92,20,"#2b2f36"))+
     repeat(8,i=>circle(260+i*28,170+(i%3)*8,5,"#fff").replace("/>",' opacity=".8"/>'))+
     at(650,180,circle(0,0,26,"#4f8a49")+circle(0,0,10,"#2b2f36"));
   case "bowling":
    // Bowling alley: lanes that run back to the pins, balls in a rack and a sign with pins above.
    return rect(0,0,720,360,"#3f3a6b")+rect(0,96,720,60,"#2c284f")+repeat(4,i=>rect(118+i*130,102,96,52,"#17142e",4))+rect(0,152,720,208,"#8f6442")+
     repeat(4,i=>path(`M${122+i*130} 152H${210+i*130}L${238+i*152} 360H${26+i*152}Z`,i%2?"#e8c48e":"#f0d3a3")+repeat(3,j=>path(`M${144+i*130+j*22} 152H${145+i*130+j*22}L${80+i*152+j*52} 360H${78+i*152+j*52}Z`,"#c99f66"))+repeat(3,j=>path(`M${124+i*140+j*26} 262l7 -14l7 14Z`,"#a5433b")))+
     repeat(4,i=>repeat(4,j=>at(137+i*130+j*19,118+(j%2)*3,path("M-4 -12Q0 -18 4 -12Q5 -5 3 -1Q8 8 5 26H-5Q-8 8 -3 -1Q-5 -5 -4 -12Z",paper)+rect(-3.6,-3,7.2,3,"#d6503f"))))+
     sign(240,14,240,68,"#a5433b",["pins","pins"],1.35)+repeat(12,i=>circle(250+i*20,10,3.4,"#ffd65a"))+
     rect(24,24,170,62,ink,6)+rect(31,31,156,48,"#2f6f8f",3)+repeat(4,i=>rect(39+i*37,39,30,32,paper,3)+(i<3?stroke(`M${46+i*37} 47l16 16m0 -16l-16 16`,"#d6503f",4):circle(54+i*37,55,7,gold)))+
     at(588,252,rect(0,14,116,34,"#33304f",10)+rect(8,48,12,34,ink)+rect(96,48,12,34,ink)+repeat(4,i=>circle(18+i*27,8,14,["#3d6cb3","#d6503f","#4f8a49","#8f5fb0"][i])+circle(14+i*27,3,2,"#ffffff88")+circle(20+i*27,2,2,"#ffffff88")));
   default:
    // Living room: a sofa with cushions and a blanket, pictures, a lamp, curtains and a rug. Most stories at home happen here.
    return shell("#f4dfc4",planks("#c8b194","#b59b80")+sun)+window+rect(18,27,264,7,ink,3)+circle(18,30.5,6,gold)+circle(282,30.5,6,gold)+curtain(24,32,38,182,"#d98a5b")+curtain(238,32,38,182,"#d98a5b")+
     oval(486,310,232,36,"#c9735a")+oval(486,308,214,30,"#efcfa4")+oval(486,307,188,24,"#dd9a72")+
     frame(404,28,46,56,rect(0,0,36,46,"#dfeae4")+at(18,26,symbols.leaf,.8))+frame(466,20,124,76,rect(0,0,114,66,"#bfe0ea")+circle(86,18,9,"#ffe9a8")+path("M0 66L30 26L50 46L74 18L114 66Z","#6f97a0")+path("M0 66Q30 44 62 56T114 52V66Z","#5c9a5a"))+frame(606,28,46,56,rect(0,0,36,46,"#fbe3cf")+at(18,24,symbols.heart,.74))+
     // The lamp stands behind the sofa.
     (dark?fade(circle(692,84,62,gold),.3):"")+rect(690,96,5,146,ink)+oval(692,244,20,5,ink)+path("M664 104L676 62H708L720 104Z","#ffd98a")+
     // The sofa: back, seat, arms, two cushions and a blanket over one arm.
     rect(374,144,296,104,"#1f7570",24)+rect(388,156,132,72,"#2f8a83",16)+rect(524,156,132,72,"#2f8a83",16)+rect(380,206,284,42,"#46a097",13)+rect(520,208,4,38,"#2f8a83")+rect(372,240,300,32,"#1b6661",10)+
     rect(348,180,44,92,"#1f7570",18)+rect(352,184,36,30,"#2f8a83",14)+rect(652,180,44,92,"#1f7570",18)+rect(656,184,36,30,"#2f8a83",14)+rect(364,270,14,18,"#8a5a3c",3)+rect(666,270,14,18,"#8a5a3c",3)+
     path("M404 166L456 158L464 208L412 216Z",gold)+stroke("M412 174L454 200M452 168L418 206","#d08f4b",3)+path("M598 160L646 170L636 218L588 208Z","#e2785f")+
     path("M650 178Q674 170 700 180L702 244H654Z","#f3e6cf")+repeat(3,i=>rect(652,194+i*15,50,5,["#c9735a","#e0a434","#c9735a"][i]))+
     at(12,192,plant(),1.06);
  }
 }
 // Shared finishing pass (art style guide): a little shade at the front of every floor.
 const finish=()=>'<g class="scene-finish" pointer-events="none">'+fade(rect(0,312,720,48,ink),.09)+'</g>';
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
   svg.innerHTML=(outdoor?outdoorArt.draw(kind,sky.phase,sky.season,growth(grown),shops||undefined):inside(kind,sky.phase,sky.season))+finish();
   cache.set(key,svg);
  }
  const copy=cache.get(key).cloneNode(true);copy.classList.add(...cls.split(" "));return copy;
 }
 /** The color at the very front of a room's floor, for a picture that is taller than the room (trip-art.js). It is the floor with the shade from finish(). */
 const front=kind=>({store:"#cbc8bd",checkout:"#cbc8bd",warehouse:"#abb0b2",laundromat:"#d5d3ca",hallway:"#c8ced3",pharmacy:"#d2d8dc",salon:"#dcd6dc",gym:"#566170",breakroom:"#d4d0c4",centerhall:"#d4cdc0",kitchen:"#c8c0af",classroom:"#b9a68e",
  home:"#b9a68e",cafe:"#b9a68e",office:"#b9a68e",library:"#b9a68e",bank:"#b9a68e",clinic:"#b9a68e"})[kind];
 /** Adds rooms: {name:(tools,phase,season)=>svg}. */
 const add=rooms=>Object.assign(added,rooms);
 return {draw,add,front,has:kind=>Object.hasOwn(added,kind)};
})();
