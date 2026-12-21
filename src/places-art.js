/** Shared original environments. No IDs, remote images or player text in SVG markup. */
const placeArt=(()=>{
 "use strict";
 const aliases={
  town:"street",community:"street",outdoor:"park",picnic:"park",concert:"street",travel:"bus",transit:"bus",
  apartment:"home",residence:"home",daily:"home",living:"home",quiet:"home",entry:"home",
  "cafe-interior":"cafe",sandwich:"kitchen",fruit:"kitchen",till:"checkout",register:"checkout",market:"store",laundry:"laundromat",custodial:"hallway",janitor:"hallway",mail:"mailroom",lawn:"yard",landscaping:"yard",
  shopping:"store",stock:"warehouse",work:"warehouse",school:"classroom",gallery:"library",
  atm:"bank",teller:"bank",doctor:"clinic",health:"clinic",appointment:"clinic"
 };
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
 const rect=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
 const path=(d,color)=>`<path d="${d}" fill="${color}"/>`;
 const circle=(cx,cy,r,color)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
 const at=(x,y,art,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
 const ink="#213951",wood="#b77954",teal="#196c69",paper="#fff6df",gold="#edb26e";
 const covers=[teal,"#bf674c",gold,"#556685","#789d90"];
 function skyline(){
  return rect(0,0,720,360,"#b7d8df")+'<circle cx="526" cy="78" r="45" fill="#fff0c4"/>'+
   path("M0 166L121 80L215 138L320 68L470 154L598 111L720 160V300H0Z","#94b3bf")+
   repeat(14,i=>{
    const y=95+(i*41)%87;
    return at(i*54-15,y,rect(0,0,53,180,i%2?"#688b9e":"#50788e")+repeat(3,j=>rect(8+j*14,13,7,24,"#bad8da")));
   });
 }
 function windowView(){
  return rect(0,0,216,170,ink,4)+at(7,7,skyline(),.28)+rect(7,105,202,58,"#80a6ab")+
   path("M7 7H97L32 163H7ZM118 7H143L78 163H53Z","#ffffff33")+rect(103,4,8,163,ink)+rect(0,91,215,6,ink)+rect(-6,165,228,10,wood);
 }
 function plant(){
  return '<g class="anim-sway">'+path("M34 68Q-9 42 5 12Q37 27 33 58Q17 8 41 0Q55 24 37 58Q45 20 71 26Q70 56 34 68",teal)+
   path("M34 63Q0 65 0 38Q23 36 34 63Q57 37 72 48Q56 69 34 63","#569682")+
   path("M10 63H60L53 112H17Z","#cd734b")+path("M34 63H60L53 112H40Z","#a05342")+'</g>';
 }
 function shelf(boxes){
  return rect(0,0,188,210,ink,3)+repeat(3,row=>at(9,10+row*64,
   rect(0,0,170,55,"#344c60")+(boxes?repeat(3,j=>at(j*57,9,rect(0,0,51,46,"#cb9061")+rect(21,0,10,19,paper)+rect(5,29,21,10,"#f9d9ab")+rect(43,0,8,46,"#a76d4d"))):
    repeat(12,j=>{const h=29+(j*13+row*7)%22;return rect(j*14,55-h,12,h,covers[(j+row)%5])+rect(j*14+2,46,8,3,paper);}))+
   rect(-6,55,182,7,wood)));
 }
 function outside(kind){
  let art=skyline()+rect(0,210,720,150,"#8fae9c");
  if(kind==="garden"){
   // Community garden: picket fence, raised beds, sunflowers and a tool shed. Middle ground stays clear for people.
   art+=repeat(16,i=>rect(i*46+6,166,16,70,"#efe4cc",4))+rect(0,182,720,8,"#d9c9a6")+rect(0,214,720,8,"#d9c9a6")+
    rect(0,236,720,124,"#7da06f")+path("M250 360Q300 300 330 236H390Q420 300 470 360Z","#c9a77c")+
    at(560,70,rect(0,60,140,112,"#9b5d44",4)+path("M-12 66L70 10L152 66Z","#5c3b30")+rect(52,104,38,68,"#6d4232",3)+rect(16,86,26,24,"#cfe3e4",3)+rect(100,86,26,24,"#cfe3e4",3))+
    repeat(3,i=>at(34+i*62,96,rect(9,30,6,120,"#4f7a3f")+repeat(10,j=>`<ellipse cx="${12+Math.cos(j*0.63)*20}" cy="${22+Math.sin(j*0.63)*20}" rx="9" ry="5" transform="rotate(${j*36} ${12+Math.cos(j*0.63)*20} ${22+Math.sin(j*0.63)*20})" fill="#f2c443"/>`)+circle(12,22,12,"#7a4a26")))+
    [[12,262],[478,262]].map(([x,y])=>at(x,y,rect(0,0,230,58,wood,6)+rect(8,-10,214,18,"#5d4433",8)+
     repeat(7,i=>circle(22+i*31,-16,13,i%2?"#4f8a49":"#6aa35a")+circle(28+i*31,-8,5,i%3===0?"#d6503f":"#e9b949")))).join("");
   return art;
  }
  if(kind==="yard"){
   // Landscaping job: a house wall and hedge behind a striped lawn, a push mower, a rake and a wheelbarrow of leaves.
   art+=rect(0,40,720,190,"#d9c3a0")+repeat(9,i=>rect(0,52+i*20,720,3,"#c7ae88"))+rect(80,80,120,90,"#cfe3e4",4)+rect(76,76,128,8,"#8b6b4f")+rect(520,70,110,150,"#7d4f3a",4)+
    repeat(18,i=>circle(20+i*41,214,30,i%2?"#3f7a46":"#4c8a50"))+rect(0,226,720,134,"#7fb069")+repeat(8,i=>rect(i*90,226,45,134,"#8cbc74"))+
    at(40,250,rect(0,40,110,40,"#c0392b",8)+rect(6,30,98,14,"#a93226",6)+circle(16,86,13,"#203145")+circle(94,86,13,"#203145")+path("M100 40L150 -40L158 -36L110 44Z","#555"))+
    at(600,236,path("M0 30H100L84 74H16Z","#5f7f8f")+circle(50,86,12,"#203145")+repeat(6,i=>circle(14+i*15,24-(i%2)*6,10,["#c9763a","#d99a3a","#b5562f"][i%3]))+rect(96,40,46,6,"#555"))+
    at(470,180,rect(0,0,6,130,"#8a5a3c")+repeat(6,i=>rect(-14+i*6,128,4,22,"#777")));
   return art;
  }
  if(kind==="park")art+=path("M0 198Q147 146 336 214Q553 158 720 205V287H0Z","#679987")+
   path("M234 360Q469 271 311 211Q541 277 444 360Z","#e2c6a1")+rect(30,216,165,39,wood,5)+rect(25,260,176,9,ink)+rect(43,269,8,25,ink)+rect(172,269,8,25,ink);
  else {
   art+=rect(0,228,720,132,"#d3c8b9")+rect(0,290,720,70,"#546578")+repeat(8,i=>rect(i*96,324,60,6,paper));
   if(kind==="bus")art+=rect(50,80,222,158,"#acced9")+rect(42,69,238,14,ink)+repeat(3,i=>rect(50+104*i,83,10,170,ink))+
    rect(383,112,310,135,teal,20)+rect(383,186,310,18,gold)+repeat(5,i=>rect(401+i*56,129,46,46,"#bee0e6",5))+
    '<circle cx="442" cy="246" r="23" fill="#203145"/><circle cx="636" cy="246" r="23" fill="#203145"/>';
   else art+=repeat(5,i=>at(6+i*144,101+i%2*16,rect(0,0,132,134,covers[i])+rect(7,8,118,32,paper)+rect(10,61,64,62,"#a7cbd0")+rect(82,56,39,78,ink)+rect(87,62,29,43,"#94bac4")+rect(-3,42,138,13,ink)+rect(39,61,5,62,ink)));
  }
  return art+(kind==="bus"?"": [32,619].map(x=>at(x,50,rect(33,84,12,127,"#6a5044")+
   '<ellipse cx="39" cy="65" rx="47" ry="68" fill="#347972"/><ellipse cx="25" cy="48" rx="32" ry="49" fill="#579480"/>')).join(""));
 }
 function tileFloor(color,line){
  return rect(0,240,720,120,color)+repeat(9,i=>path(`M${i*90-2} 240H${i*90+2}L${i*120-80} 360H${i*120-84}Z`,line))+rect(0,286,720,3,line)+rect(0,330,720,3,line);
 }
 function inside(kind){
  const base=rect(0,0,720,360,"#ede3d1")+rect(0,213,720,28,"#74999a")+rect(0,240,720,120,"#c8b194")+
   path("M0 252H720V273H0ZM0 322H720V325H0ZM166 240H170L87 360H80ZM550 240H554L640 360H633Z","#b59b80")+
   path("M0 0H720V22H0ZM0 0L132 242H0Z","#283b5114");
  const window=at(42,38,windowView());
  const counter=rect(340,166,369,95,teal)+rect(331,157,387,14,wood,3)+repeat(9,i=>rect(349+40*i,174,4,83,"#175858"));
  const desk=rect(368,137,140,13,wood)+rect(382,150,110,12,ink);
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
   case "cafe":case "kitchen":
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
 // Time of day and seasons, for outdoor scenes only.
 function skyLayer(phase,season){
  const tint={morning:["#ffcf96",".16"],evening:["#f07a3c",".22"],night:["#0d1a36",".55"]}[phase];
  let layer=tint?rect(0,0,720,360,tint[0]).replace("/>",` opacity="${tint[1]}"/>`):"";
  if(phase==="night") layer+=repeat(26,i=>circle((i*97)%720,(i*53)%150+8,i%3?1.4:2.2,"#fff8d8"))+repeat(18,i=>rect((i*41)%700+8,120+(i*29)%90,6,9,"#ffd873"));
  if(season==="winter") layer+=rect(0,300,720,60,"#f4f8fb").replace("/>",' opacity=".75"/>')+repeat(40,i=>circle((i*71)%720,(i*37)%300,i%2?2:3,"#ffffff"));
  if(season==="fall") layer+=repeat(28,i=>circle((i*83)%720,250+(i*17)%100,4,["#d9732f","#c2452d","#e2a23b"][i%3]));
  if(season==="spring") layer+=repeat(30,i=>circle((i*59)%720,300+(i*13)%55,3,["#f2a6c2","#fff1a0","#c9a2f2"][i%3]));
  if(season==="summer"&&phase!=="night") layer+=circle(526,78,70,"#fff3b0").replace("/>",' opacity=".35"/>');
  return '<g class="scene-sky" pointer-events="none">'+layer+'</g>';
 }
 // Gentle motion: clouds drift outdoors; a bus passes on the street. Off with reduce motion (CSS).
 function life(kind,outdoor,phase){
  if(!outdoor) return "";
  let g='<g class="anim-drift">'+path("M0 60Q14 40 34 50Q48 32 68 46Q88 44 86 62Z","#ffffff").replace("/>",' opacity=".75"/>')+at(260,30,path("M0 60Q14 40 34 50Q48 32 68 46Q88 44 86 62Z","#ffffff"),.8).replace("<g ",'<g opacity=".6" ')+'</g>';
  if(kind==="street"||kind==="bus") g+='<g class="anim-pass">'+rect(0,236,150,52,"#e0a434",10)+repeat(4,i=>rect(12+i*32,246,24,18,"#bfe0ea",3))+circle(30,290,10,ink)+circle(118,290,10,ink)+(phase==="night"?circle(148,270,5,"#fff3a8"):"")+'</g>';
  return g;
 }
 // Town growth: things the town gains as stickers add up (town-growth.js). Drawn at the edges so the
 // middle ground stays clear for people.
 function growth(ids){
  const has=id=>ids.includes(id);
  let g="";
  if(has("mural")) g+=at(28,104,rect(0,0,150,86,"#f3e2c7",4)+rect(8,8,134,70,"#7fc4c9",3)+circle(44,44,22,"#ffd65a")+path("M8 78Q50 30 92 64T142 50V78Z","#5c9a5a")+path("M96 22l8 8 8-8 8 8","none").replace("/>",' stroke="#fff" stroke-width="3"/>'));
  if(has("bakery")) g+=at(196,112,rect(0,0,120,98,"#f6d7b0",4)+repeat(6,i=>rect(i*20,0,20,18,i%2?"#fff":"#d6503f"))+rect(14,34,40,30,"#cfe3e4",3)+rect(70,40,34,58,"#9b5d44",3)+circle(34,49,7,"#e0a434"));
  if(has("bookstore")) g+=at(412,112,rect(0,0,120,98,"#c9d8f0",4)+repeat(6,i=>rect(i*20,0,20,18,i%2?"#fff":"#3d6cb3"))+rect(12,34,46,30,"#fff3c4",3)+repeat(5,i=>rect(16+i*8,40,6,22,["#d6503f","#4f8a49","#e9b949","#3d6cb3","#9b5d44"][i]))+rect(72,40,34,58,"#6d4232",3));
  if(has("fountain")) g+=at(574,214,`<ellipse cx="60" cy="56" rx="62" ry="18" fill="#9fb3c8"/><ellipse cx="60" cy="50" rx="54" ry="13" fill="#7fc4e9"/>`+rect(54,14,12,38,"#9fb3c8",3)+path("M60 14Q40 -4 30 30M60 14Q80 -4 90 30","none").replace("/>",' stroke="#bfe6ff" stroke-width="4" class="anim-sway"/>'));
  if(has("flowers")) g+=[18,128,604].map(x=>at(x,198,rect(0,10,96,16,"#9b5d44",3)+repeat(6,i=>circle(10+i*15,8,7,["#ff9fb2","#ffd65a","#c39bff"][i%3])))).join("");
  if(has("lights")) g+='<path d="M0 34Q180 84 360 40Q540 84 720 34" fill="none" stroke="#4b5565" stroke-width="2"/>'+repeat(16,i=>{const x=22+i*44,y=Math.abs(Math.sin((x/360)*Math.PI))*42+34;return circle(x,y,6,["#ffd65a","#ff9fb2","#9fe0ff","#b6f0a8"][i%4]);});
  return g?'<g class="scene-growth">'+g+'</g>':"";
 }
 const cache=new Map();
 function draw(setting,cls="avatar-backdrop",when){
  const kind=Object.hasOwn(aliases,setting)?aliases[setting]:setting;
  const outdoor=["street","park","bus","garden","yard"].includes(kind);
  const sky=when||globalThis.practiceSky?.now()||{phase:"day",season:"none"};
  const grown=kind==="street"?(globalThis.townGrowth?.current()||[]).map(f=>f.id):[];
  const key=outdoor?kind+"|"+sky.phase+"|"+sky.season+"|"+grown.join(","):kind;
  if(!cache.has(key)){
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
   svg.setAttribute("viewBox","0 0 720 360");svg.setAttribute("preserveAspectRatio","xMidYMid slice");
   svg.setAttribute("aria-hidden","true");svg.dataset.setting=kind;
   if(outdoor){svg.dataset.phase=sky.phase;svg.dataset.season=sky.season;}
   if(grown.length) svg.dataset.growth=grown.join(" ");
   svg.innerHTML=(outdoor?outside(kind)+growth(grown)+life(kind,true,sky.phase)+skyLayer(sky.phase,sky.season):inside(kind))+finish(outdoor);
   cache.set(key,svg);
  }
  const copy=cache.get(key).cloneNode(true);copy.classList.add(cls);return copy;
 }
 return {draw};
})();
