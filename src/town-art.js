/** town-art.js — More rooms, added to places-art.js when stories or a place in town load: shops, offices, a gym, a restaurant, a hotel room and others that few pages need at the start. A new one also goes in the `late` list in places-art.js. */
const townArt=(()=>{
  "use strict";
  /** Pictures for signs that only these rooms use, in the same form as `symbols` in places-art.js. */
  const signs=({rect,path,circle,oval,at,repeat,stroke,ink,paper})=>({
    mail:rect(-20,-13,40,27,paper,3)+stroke("M-18 -11L0 4L18 -11","#3d6cb3",3),
    paw:oval(0,8,11,9,paper)+oval(-14,-3,4.6,6,paper)+oval(-5,-11,4.6,6.4,paper)+oval(5,-11,4.6,6.4,paper)+oval(14,-3,4.6,6,paper),
    camera:rect(-19,-10,38,25,paper,5)+rect(-7,-16,14,8,paper,2)+circle(0,3,8,ink)+circle(0,3,4,"#8fd0e0"),
    weight:rect(-13,-3,26,6,paper)+rect(-19,-11,7,22,paper,3)+rect(12,-11,7,22,paper,3),
    pins:repeat(3,i=>at(i*12-12,i===1?-2:2,path("M-3 -14Q0 -19 3 -14Q4 -8 2 -5Q6 2 4 12H-4Q-6 2 -2 -5Q-4 -8 -3 -14Z",paper)+rect(-2.6,-7,5.2,2.4,"#d6503f"))),
    house:path("M-19 1L0 -17L19 1H13V16H-13V1Z",paper)+rect(-4,4,8,12,"#a86f4c")
  });
  /** Market stalls: a striped roof on two posts, a table with a cloth and what is for sale. Each is [x, y, size, color, what]. */
  const stalls=({repeat,rect,path,circle,oval,at,wood,paper,stroke},list)=>list.map(([x,y,size,color,what])=>at(x,y,
    rect(8,14,7,132,wood)+rect(145,14,7,132,wood)+rect(14,88,132,54,color,4)+repeat(4,i=>path(`M${14+i*33} 90H${30+i*33}V142H${14+i*33}Z`,"#ffffff2e"))+rect(4,80,152,12,"#8a5a3c",3)+
    [repeat(3,i=>path(`M${16+i*46} 80L${12+i*46} 62H${54+i*46}L${50+i*46} 80Z`,wood)+repeat(4,j=>circle(19+i*46+j*9.5,60-(j%2)*4,6,["#c9503f","#e8963a","#6fa35a"][i]))),
     repeat(4,i=>oval(30+i*33,72,15,9,["#d69a52","#c48545"][i%2])+stroke(`M${24+i*33} 68L${28+i*33} 74M${31+i*33} 67L${35+i*33} 73`,"#8f5a2c",2)),
     repeat(4,i=>rect(20+i*33,54,20,26,"#f2b84b",4)+rect(18+i*33,49,24,7,"#8a5a3c",2)+rect(23+i*33,62,14,9,paper,1)),
     repeat(3,i=>rect(22+i*44,68,28,12,["#8fbcd0","#cd734b","#8f7fc0"][i],3)+repeat(3,j=>stroke(`M${28+i*44+j*8} 70V${62-(j%2)*4}`,"#4f8a49",2.4)+circle(28+i*44+j*8,60-(j%2)*4,6.5,["#f2b3c9","#ffd65a","#e2604f"][(i+j)%3])))][what]+
    path("M-6 34L10 2H150L166 34Z",color)+repeat(4,i=>path(`M${26+i*32} 2H${42+i*32}L${46+i*35} 34H${28+i*35}Z`,paper))+repeat(5,i=>path(`M${-6+i*34.4} 34H${28.4+i*34.4}Q${28.4+i*34.4} 48 ${11+i*34.4} 48T${-6+i*34.4} 34Z`,i%2?paper:color)),size)).join("");
  /** People farther away, as plain shapes with a bag. They have no faces, so nobody looks for someone they know. */
  const shoppers=({rect,path,circle,at,stroke},list)=>list.map(([x,size],i)=>at(x,196,
    rect(8,58,8,34,"#3b4a5c",3)+rect(20,58,8,34,"#3b4a5c",3)+path("M2 60V34Q2 20 18 20T34 34V60Z",["#7a5b9a","#2c736c","#b56d49","#526e8f","#a35b3b"][i%5])+circle(18,9,9.500,["#8f5f45","#e2b18d","#694332","#c99572","#a8714f"][i%5])+path("M8 8Q8 -3 18 -3T28 8Q18 3 8 8Z",["#2a2422","#815c43","#1f1a1a","#d9d4ce","#332c39"][i%5])+
    rect(34,52,14,18,"#e9d3ad",2)+stroke("M37 52Q41 44 45 52","#8a5a3c",2),size)).join("").replaceAll("9.500","9.5");
  const rooms={
    // Racks of clothes, shelves of odds and ends, and a changing room with a curtain.
    thriftstore:({repeat,rect,path,circle,at,tileFloor,base,ink,wood,paper,gold})=>base+tileFloor("#e2d8c8","#cfc2ad")+rect(0,0,720,213,"#f1e6d6")+
      rect(250,26,220,40,"#a8452f",8)+path("M352 58L318 58L338 46Q344 42 344 38Q344 34 349 34Q354 34 354 38","none").replace("/>",' stroke="#fff6df" stroke-width="4" stroke-linecap="round"/>')+path("M349 44L378 58H318Z","none").replace("/>",' stroke="#fff6df" stroke-width="4" stroke-linejoin="round"/>')+
      rect(24,96,230,7,ink,3)+rect(30,96,7,190,ink,3)+rect(241,96,7,190,ink,3)+repeat(9,i=>at(42+i*22,102,path("M10 0V7M-2 16L10 6L22 16","none").replace("/>",' stroke="#7c8f98" stroke-width="2.4"/>')+path("M0 14L10 9L20 14L23 "+(74+(i*17)%30)+"H-3Z",["#4f7fa8","#c9503f","#e0a434","#4f8a49","#8a5f9e","#2f6f77","#d98a9a","#6b5a4a","#3d6cb3"][i])))+
      rect(486,86,212,176,wood,4)+repeat(3,r=>rect(494,94+r*56,196,48,"#8f5f43",2)+repeat(5,j=>[rect(502+j*38,118+r*56,22,24,["#5fa3b3","#d9744f","#e9c14d","#7fb38a","#b9a3d6"][(j+r)%5],r===1?11:3),circle(513+j*38,128+r*56,13,["#d98a9a","#8fbcd0","#c98a4b","#e6e0cf","#6f8f6a"][(j+r)%5])][(j+r)%2]))+
      rect(292,92,150,8,ink,3)+path("M300 98Q306 190 296 268H372Q366 180 372 98Z","#5d7196")+path("M372 98Q378 190 372 268H434Q428 180 434 98Z","#4d6184")+repeat(4,i=>path(`M${312+i*32} 100Q${316+i*32} 190 ${310+i*32} 264`,"none").replace("/>",' stroke="#3e5070" stroke-width="3"/>')),
    // A long hall with a departures board, a ticket window and a train at the platform.
    trainstation:({repeat,rect,path,circle,at,tileFloor,ink,wood,paper,gold,teal},phase)=>{ const night=phase==="night"||phase==="evening";
      return rect(0,0,720,360,"#dfe5ea")+tileFloor("#c9cfd4","#b4bcc3")+rect(0,0,720,60,"#8fa0ae")+repeat(9,i=>path(`M${i*90-30} 60L${i*90+15} 8L${i*90+60} 60Z`,"none").replace("/>",' stroke="#6d7f8e" stroke-width="5"/>'))+repeat(4,i=>rect(56+i*190,60,14,184,"#7b8d9b",3))+
      // The train.
      rect(300,104,430,124,"#2f6f8f",16)+rect(300,184,430,14,gold)+repeat(5,i=>rect(326+i*82,122,58,44,night?"#ffd98a":"#d5ebf0",6))+rect(408,118,4,110,"#22566f")+rect(490,118,4,110,"#22566f")+rect(300,226,430,16,"#33465c")+rect(0,236,720,8,"#f0c24f")+
      // Board, clock and ticket window.
      rect(152,68,142,74,ink,6)+repeat(3,i=>rect(160,78+i*20,36,8,"#ffd98a",2)+rect(202,78+i*20,50,8,"#dfe6ee",2)+rect(258,78+i*20,28,8,i===1?"#f08a6a":"#9fe0b0",2))+circle(330,84,17,"#ffffff")+path("M330 74V84L338 89","none").replace("/>",' stroke="#213951" stroke-width="3.4" stroke-linecap="round"/>')+
      rect(16,158,128,104,wood,4)+rect(26,120,108,56,"#cfe9f2",4)+rect(20,114,120,10,"#5c3b30",3)+rect(60,168,40,8,paper,2)+repeat(3,i=>rect(26+i*38,184,30,66,"#9b6244",3)); },
    // On the bus: windows, seats, poles with a button for the next stop, and the door.
    busride:({repeat,rect,path,circle,at,windowView,ink,gold},phase,season)=>rect(0,0,720,360,"#e7edef")+
      repeat(3,i=>at(18+i*190,46,windowView(phase,season)+rect(-8,163,232,16,"#e7edef"),.8))+rect(0,0,720,36,"#cbd5da")+repeat(4,i=>rect(24+i*140,7,122,22,["#f0d9a8","#bfe0dc","#f2c6b4","#cfd8ee"][i],3)+circle(42+i*140,18,6,"#ffffff")+rect(54+i*140,12,60,4,"#ffffff",2)+rect(54+i*140,20,40,4,"#ffffff",2))+
      rect(0,182,586,76,"#9db2ba")+rect(0,254,720,106,"#74848e")+repeat(9,i=>rect(0,266+i*11,720,2,"#687781"))+
      repeat(6,i=>at(14+i*96,170,rect(0,0,84,68,"#2a617d",14)+rect(6,6,72,54,"#3d84a6",11)+rect(18,14,48,38,"#4f97b8",8)+rect(-3,60,90,20,"#23546d",8)+rect(10,80,8,18,ink)+rect(66,80,8,18,ink)))+
      rect(586,36,134,226,"#33465c",6)+rect(596,46,54,206,phase==="night"?"#2b3f66":"#d5ebf0",5)+rect(656,46,54,206,phase==="night"?"#2b3f66":"#d5ebf0",5)+path("M596 120L640 46H650V60L596 150ZM656 120L700 46H710V60L656 150Z","#ffffff66")+rect(642,140,5,46,gold,2)+rect(659,140,5,46,gold,2)+
      rect(0,40,586,7,gold,3)+repeat(6,i=>path("M"+(54+i*100)+" 46V72M"+(43+i*100)+" 92L"+(54+i*100)+" 72L"+(65+i*100)+" 92Z","none").replace("/>",' stroke="#5c6f7a" stroke-width="4.5" stroke-linejoin="round"/>'))+
      repeat(2,i=>rect(212+i*354,40,8,300,"#f0c24f",3)+rect(206+i*354,150,20,30,"#c9302c",5)+circle(216+i*354,165,5.5,"#ffffff")),
    // A counter with a microwave and a coffee maker, a fridge, a board with notices, and a table for lunch.
    breakroom:({repeat,rect,path,circle,oval,at,tileFloor,base,ink,wood,paper,teal,gold})=>base+tileFloor("#e6dfd2","#d2c8b6")+rect(0,0,720,213,"#edf0e6")+
      rect(22,24,246,66,"#a87452",5)+repeat(3,i=>rect(28+i*80,30,74,54,"#c4906a",4)+circle(92+i*80,57,3,ink))+
      rect(20,168,250,96,teal)+rect(12,158,266,13,wood,3)+repeat(3,i=>rect(28+i*80,180,74,76,"#175858",4)+circle(92+i*80,204,3,gold))+
      at(30,106,rect(0,0,112,52,"#dfe5e8",6)+rect(7,7,72,38,ink,4)+rect(13,13,60,26,"#ffd98a",3)+oval(43,33,16,4,"#ffffff")+path("M34 32Q43 18 52 32Z","#c9503f")+rect(86,9,19,9,"#9fe0b0",2)+repeat(3,r=>repeat(2,c=>circle(91+c*9,26+r*8,2.6,"#7c8f98"))))+
      at(166,104,rect(0,0,46,54,ink,5)+rect(8,20,30,28,"#cfe3ea",4)+rect(10,32,26,15,"#6b4a37",3)+rect(6,5,34,8,"#4d6076",2))+rect(224,140,14,18,"#c9503f",3)+rect(242,140,14,18,gold,3)+
      rect(290,66,84,196,"#dfe7ea",9)+rect(290,130,84,4,"#b9c5cb")+rect(300,92,6,28,"#8fa0aa",3)+rect(300,146,6,46,"#8fa0aa",3)+rect(324,84,34,28,paper,2)+rect(330,90,20,3,ink)+rect(330,97,14,3,ink)+circle(341,84,3.4,"#c9503f")+
      circle(414,52,23,ink)+circle(414,52,18.5,"#ffffff")+path("M414 40V52L423 57","none").replace("/>",' stroke="#213951" stroke-width="3.4" stroke-linecap="round"/>')+
      rect(456,24,216,92,wood,5)+rect(464,32,200,76,"#dcb483",3)+repeat(4,i=>at(474+i*48,40+(i%2)*8,rect(0,0,38,50,["#ffffff","#fff6df","#e3f0f2","#ffffff"][i],2)+circle(19,2,3.6,["#c9503f","#3d6cb3","#4f8a49","#e0a434"][i])+rect(7,13,24,4,["#c9503f","#3d6cb3","#4f8a49","#8a5f9e"][i])+repeat(3,r=>rect(7,22+r*8,24-(r%2)*7,3,"#9aa8b2"))))+
      at(520,168,rect(-10,6,32,58,"#4f8fa3",7)+rect(-10,58,40,9,"#3d7488",4)+rect(-6,66,7,34,ink)+rect(20,66,7,34,ink)+rect(166,6,32,58,"#4f8fa3",7)+rect(156,58,40,9,"#3d7488",4)+rect(162,66,7,34,ink)+rect(188,66,7,34,ink)+rect(86,46,14,58,"#7c8f98",3)+oval(93,106,44,7,"#66757f")+oval(93,44,86,14,"#8f5f43")+oval(93,40,86,14,"#c78c54")+rect(52,20,40,20,"#c9503f",5)+rect(64,15,16,7,"#8f342a",3)+rect(110,22,15,18,"#ffffff",3)+path("M125 26Q132 30 125 35","none").replace("/>",' stroke="#ffffff" stroke-width="3"/>')),
    // The chart, the chair and the big eye machine.
    eyeclinic:({repeat,rect,path,circle,oval,at,tileFloor,base,ink,paper,teal})=>base+tileFloor("#dfe7ea","#c8d4d9")+rect(0,0,720,213,"#e8f1f4")+
      rect(70,34,132,168,"#ffffff",6)+path("M112 66L136 46L160 66V84H112Z",ink)+circle(116,112,11,ink)+path("M156 100L164 116H148Z",ink)+repeat(3,i=>rect(104+i*24,138,12,12,ink,2))+repeat(5,i=>circle(104+i*16,172,4,ink))+
      at(250,40,oval(60,44,58,34,"#ffffff")+circle(60,44,22,"#4f8fa3")+circle(60,44,10,ink)+circle(66,37,4,"#ffffff"))+
      rect(520,92,12,150,"#8fa0aa",4)+rect(452,96,84,46,"#5d7196",12)+circle(474,119,15,"#dfe9ee")+circle(474,119,8,ink)+circle(512,119,15,"#dfe9ee")+circle(512,119,8,ink)+rect(486,150,80,10,"#8fa0aa",4)+rect(560,232,70,12,"#7c8f98",4)+
      at(590,150,rect(0,0,74,86,teal,14)+rect(-12,74,98,22,"#15504e",8)+rect(30,96,14,40,ink)+rect(4,132,66,8,ink,4)),
    // A bed, a call button on its cord, a curtain and a window.
    ward:({repeat,rect,path,circle,at,tileFloor,base,windowView,plant,ink,paper},phase,season)=>base+tileFloor("#dfe6e8","#c9d3d7")+rect(0,0,720,213,"#e6eff1")+at(36,30,windowView(phase,season),.8)+
      rect(270,26,430,7,"#8fa0aa",3)+path("M610 32Q620 140 606 262H700V32Z","#a9cfc9")+repeat(4,i=>path(`M${624+i*20} 34Q${630+i*20} 150 ${620+i*20} 260`,"none").replace("/>",' stroke="#8bb8b1" stroke-width="3"/>'))+
      rect(388,96,16,150,"#8fa0aa",5)+rect(392,176,214,44,"#ffffff",10)+path("M430 172Q520 160 606 176V222H430Z","#7fa9c9")+rect(396,150,64,34,"#fdfdfd",12)+rect(386,216,224,14,"#7c8f98",5)+rect(400,230,10,44,ink)+rect(586,230,10,44,ink)+circle(405,276,7,ink)+circle(591,276,7,ink)+
      rect(452,60,92,58,ink,6)+rect(458,66,80,46,"#17414b",3)+path("M462 92H480L486 78L494 102L500 90H534","none").replace("/>",' stroke="#7ee0a8" stroke-width="3"/>')+
      path("M412 120Q440 150 428 176","none").replace("/>",' stroke="#c9503f" stroke-width="4"/>')+rect(420,172,16,26,"#c9503f",5)+at(262,176,plant(),.7),
    // A moving belt, four bins and a big red button.
    sortline:({repeat,rect,path,circle,at,tileFloor,base,ink,gold})=>base+tileFloor("#cbd0d2","#b5bcbf")+rect(0,0,720,213,"#d9dfe2")+repeat(6,i=>rect(i*130-20,0,10,213,"#c3cbd0"))+
      rect(286,168,434,16,"#33465c",6)+rect(286,184,434,16,"#4d6076",4)+repeat(12,i=>circle(304+i*38,192,7,"#9fb1bd"))+repeat(4,i=>rect(330+i*110,200,12,60,ink))+
      at(306,140,rect(0,8,20,22,"#c9d6dc",3)+rect(60,2,16,28,"#8fd0e0",6)+rect(120,10,44,20,"#cb9061",2)+rect(200,6,18,24,"#c9503f",3)+rect(262,12,40,18,"#ffffff",2)+rect(340,0,16,30,"#7fb38a",6))+
      repeat(4,i=>at(46+(i%2)*104,70+Math.floor(i/2)*98,rect(0,14,86,68,["#3d6cb3","#4f8a49","#e0a434","#8a5a3c"][i],8)+rect(-4,6,94,14,["#305890","#3d6d39","#b98325","#6d4530"][i],5)+[rect(32,34,22,30,"#dfe9ee",4),rect(26,36,34,24,"#ffffff",2),rect(36,30,14,36,"#fff6df",6),path("M43 34L62 62H24Z","#fff6df")][i]))+
      rect(252,150,14,112,ink,3)+rect(236,118,46,46,gold,8)+circle(259,141,17,"#c9302c")+circle(254,135,5,"#f08a7a"),
    // Voting booths, a ballot box and flags on the wall.
    townhall:({repeat,rect,path,circle,at,tileFloor,base,ink,wood,paper,gold})=>base+tileFloor("#e1d9cb","#cdc2af")+rect(0,0,720,213,"#eee7da")+repeat(4,i=>rect(40+i*200,0,22,213,"#e0d5c0"))+
      repeat(3,i=>at(76+i*132,96,rect(0,0,104,70,"#3f5f8f",6)+rect(8,8,88,58,"#dfe8f3",3)+rect(22,40,60,20,"#ffffff",2)+rect(-4,66,112,10,wood,3)+rect(6,76,8,98,ink)+rect(90,76,8,98,ink)))+
      at(540,150,rect(0,20,120,96,"#2f6f77",8)+rect(-6,12,132,16,"#235359",5)+rect(38,17,44,6,ink,3)+rect(44,-22,34,40,"#ffffff",2)+rect(50,-14,22,4,ink)+rect(50,-6,16,4,ink)+path("M44 66L56 78L80 50","none").replace("/>",' stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'))+
      rect(498,34,176,54,"#a8452f",8)+repeat(5,i=>circle(526+i*30,61,9,i%2?"#fff6df":gold)),
    // Hotel room: a made bed with a headboard, a lamp, curtains, a picture, and the cart with clean towels.
    hotelroom:({repeat,rect,path,circle,oval,at,window,ink,gold,stroke,fade,frame,shell,planks,curtain,dark,sun})=>shell("#e6dfec",planks("#d3c3b4","#bda997")+sun)+window+rect(24,28,252,7,ink,3)+curtain(28,32,34,180,"#7a6aa8")+curtain(240,32,34,180,"#7a6aa8")+
      frame(372,24,124,66,rect(0,0,114,56,"#f7d3b0")+circle(82,20,10,"#fff6df")+path("M0 56Q30 18 58 40T114 30V56Z","#6f8fae"))+
      rect(300,106,274,134,"#6d4232",12)+rect(310,116,254,60,"#845240",8)+
      rect(302,164,270,116,"#ffffff",14)+rect(320,150,104,42,"#f1f4f8",14)+rect(450,150,104,42,"#f1f4f8",14)+fade(stroke("M330 184Q372 194 414 184M460 184Q502 194 544 184",ink,2.6),.14)+
      path("M302 214Q437 200 572 214V272Q572 282 562 282H312Q302 282 302 272Z","#8f7fc0")+path("M302 214Q437 200 572 214V232Q437 218 302 232Z","#f1edf8")+rect(310,280,12,18,ink)+rect(552,280,12,18,ink)+
      rect(598,204,92,78,"#845240",5)+rect(606,214,76,26,"#9b6450",3)+rect(638,224,12,5,gold,2)+rect(606,246,76,26,"#9b6450",3)+(dark?fade(circle(644,152,56,gold),.3):"")+rect(641,164,6,34,ink)+oval(644,202,18,5,ink)+path("M616 166L628 128H660L672 166Z","#ffd98a")+
      at(36,214,rect(0,0,132,84,"#8d9aa8",7)+rect(9,30,114,46,"#75828f",4)+repeat(3,i=>rect(12+i*38,-14+(i%2)*4,32,40-(i%2)*4,["#ffffff","#cfe3ea","#f2d9e2"][i],5)+rect(12+i*38,2,32,4,"#b6c6d2"))+repeat(2,i=>rect(24+i*30,42,18,28,["#6fa35a","#4f8fbf"][i],4)+rect(29+i*30,36,8,8,ink,2))+circle(18,90,9,ink)+circle(114,90,9,ink)),
    // Apartment office: a desk, keys on hooks, a plan of an apartment on the wall and a box to put the rent in.
    leasing:({repeat,rect,path,circle,at,plant,window,ink,wood,paper,stroke,symbols,sign,shell,planks,monitor,sun})=>shell("#ebe3d3",planks("#dcd3c2","#c8bda8")+sun)+window+rect(30,30,240,8,wood,4)+
      sign(318,24,86,64,"#2f5d8a",["house"],1.3)+
      rect(426,24,132,116,"#ffffff",4)+`<g fill="none" stroke="${ink}" stroke-width="4"><path d="M436 34H548V130H436ZM492 34V70M436 86H474M492 94V130M520 94H548"/></g>`+rect(442,42,30,18,"#8fb0cf",3)+rect(504,102,34,20,"#8cc394",3)+circle(528,56,9,"#e0a434")+
      rect(582,24,118,96,wood,5)+rect(589,31,104,82,"#e9d3ad",2)+repeat(6,i=>at(609+(i%3)*32,50+Math.floor(i/3)*38,circle(0,-8,3,ink)+circle(0,2,6,["#e0a434","#8d9aa8","#c9604a"][i%3])+circle(0,2,2.4,"#e9d3ad")+rect(-2,7,4,13,["#e0a434","#8d9aa8","#c9604a"][i%3])+rect(1,14,5,3,["#e0a434","#8d9aa8","#c9604a"][i%3])))+
      rect(536,146,72,90,"#3d4f66",16)+rect(544,154,56,60,"#51678a",10)+rect(388,212,312,15,wood,5)+rect(398,227,292,62,"#8a5a3c",4)+repeat(3,i=>rect(408+i*94,236,82,44,"#a8704a",3))+monitor(612,154)+rect(420,200,46,12,paper,2)+rect(424,194,46,8,"#ffffff",2)+stroke("M480 208L492 190",ink,4)+
      rect(276,170,64,92,"#4f6f8f",7)+rect(286,184,44,8,"#22334a",3)+at(308,224,symbols.coin,.95)+at(18,196,plant(),.98),
    // Bowling alley: lanes that run back to the pins, balls in a rack and a sign with pins above.
    bowling:({repeat,rect,path,circle,at,ink,paper,gold,stroke,sign})=>rect(0,0,720,360,"#3f3a6b")+rect(0,96,720,60,"#2c284f")+repeat(4,i=>rect(118+i*130,102,96,52,"#17142e",4))+rect(0,152,720,208,"#8f6442")+
      repeat(4,i=>path(`M${122+i*130} 152H${210+i*130}L${238+i*152} 360H${26+i*152}Z`,i%2?"#e8c48e":"#f0d3a3")+repeat(3,j=>path(`M${144+i*130+j*22} 152H${145+i*130+j*22}L${80+i*152+j*52} 360H${78+i*152+j*52}Z`,"#c99f66"))+repeat(3,j=>path(`M${124+i*140+j*26} 262l7 -14l7 14Z`,"#a5433b")))+
      repeat(4,i=>repeat(4,j=>at(137+i*130+j*19,118+(j%2)*3,path("M-4 -12Q0 -18 4 -12Q5 -5 3 -1Q8 8 5 26H-5Q-8 8 -3 -1Q-5 -5 -4 -12Z",paper)+rect(-3.6,-3,7.2,3,"#d6503f"))))+
      sign(240,14,240,68,"#a5433b",["pins","pins"],1.35)+repeat(12,i=>circle(250+i*20,10,3.4,"#ffd65a"))+
      rect(24,24,170,62,ink,6)+rect(31,31,156,48,"#2f6f8f",3)+repeat(4,i=>rect(39+i*37,39,30,32,paper,3)+(i<3?stroke(`M${46+i*37} 47l16 16m0 -16l-16 16`,"#d6503f",4):circle(54+i*37,55,7,gold)))+
      at(588,252,rect(0,14,116,34,"#33304f",10)+rect(8,48,12,34,ink)+rect(96,48,12,34,ink)+repeat(4,i=>circle(18+i*27,8,14,["#3d6cb3","#d6503f","#4f8a49","#8f5fb0"][i])+circle(14+i*27,3,2,"#ffffff88")+circle(20+i*27,2,2,"#ffffff88"))),
    // ID office: a machine that gives you a number, three windows marked with one, two and three dots, and a spot for your photo.
    idoffice:({repeat,rect,path,circle,oval,at,tileFloor,ink,wood,paper,gold,stroke,sign,shell})=>shell("#e2e8f0",tileFloor("#e1e4e8","#cbd0d6"))+
      sign(30,22,122,54,"#2f5ea8",["person","camera"],.95)+
      repeat(3,i=>at(176+i*142,30,rect(0,0,130,38,"#2f5ea8",7)+repeat(i+1,j=>circle(65-i*13+j*26,19,8,paper))+rect(0,42,130,110,"#8fa3b5",5)+rect(8,50,114,86,"#e3f1f6",3)+path("M8 50H54L20 136H8Z","#ffffff66")+rect(74,92,38,26,ink,3)+rect(78,96,30,18,"#9fd3e0",2)+rect(88,118,10,10,ink)))+
      rect(168,178,428,14,wood,4)+rect(176,192,412,62,"#4f6f9f")+repeat(3,i=>rect(188+i*142,200,106,46,"#3f5d8a",4)+rect(214+i*142,170,42,9,paper,2))+
      rect(44,118,76,138,ink,10)+rect(54,130,56,42,"#9fd3e0",4)+repeat(3,i=>circle(68+i*14,151,4.6,ink))+rect(64,186,36,8,gold,3)+path("M70 192H94V214L90 210L86 214L82 210L78 214L74 210L70 214Z",paper)+rect(34,252,96,10,"#152238",5)+
      rect(616,24,92,206,"#8fb8d8",4)+rect(616,24,92,10,wood,3)+rect(616,224,92,8,"#7ba4c4")+oval(662,262,38,9,"#8a5a3c")+rect(658,264,8,30,ink)+at(596,214,rect(-15,-20,30,22,ink,4)+circle(0,-9,7,"#8fd0e0")+stroke("M0 2V44M0 26L-14 62M0 26L14 62",ink,4),.9),
    // Post office: a wall of mailboxes, a counter with a scale and packages, and a sign with an envelope.
    postoffice:({repeat,rect,circle,at,tileFloor,counter,ink,wood,paper,gold,stroke,sign,shell,monitor})=>shell("#e2eaf2",tileFloor("#e1e4e8","#cbd0d6"))+
      at(24,22,rect(0,0,252,182,"#8fa3b5",7)+repeat(5,r=>repeat(6,j=>rect(9+j*40,9+r*34,35,29,"#c9d6e2",3)+rect(16+j*40,16+r*34,15,6,"#ffffff",1)+circle(36+j*40,27+r*34,3,gold))))+
      sign(330,22,250,60,"#2f5ea8",["mail","mail","mail"])+rect(330,76,250,8,"#c9403a",3)+
      rect(606,30,92,76,wood,5)+repeat(2,i=>rect(612,60+i*36,80,5,"#8a5a3c"))+repeat(2,i=>rect(616+i*38,40,30,20,["#cb9061","#d8a372"][i],2)+rect(616+i*38,74,30,22,["#ffffff","#cb9061"][i],2))+
      counter+rect(340,254,370,7,"#0f4a48")+
      rect(356,132,62,27,"#9aa3ad",5)+rect(350,124,74,9,"#cfd8dc",4)+circle(387,146,8,"#ffffff")+stroke("M387 146L391 141",ink,2)+rect(362,92,50,32,"#cb9061",3)+rect(382,92,10,32,paper)+
      monitor(628,98)+repeat(3,i=>rect(572,150-i*7,40,7,["#ffffff","#f3e6c8","#ffffff"][i],1))+
      at(56,250,rect(0,0,190,12,wood,4)+rect(12,12,8,58,ink)+rect(170,12,8,58,ink)+rect(24,-26,58,26,"#cb9061",3)+rect(48,-26,10,26,paper)+rect(98,-8,46,8,"#ffffff",1)+stroke("M156 -2L168 -20",ink,4)),
    // Urgent care: a check-in desk under a big cross, chairs to wait in, and the door to an exam room.
    urgentcare:({repeat,rect,path,circle,at,tileFloor,plant,ink,paper,stroke,symbols,sign,frame,shell,seat,clock,monitor})=>shell("#dcebee",tileFloor("#e8eef0","#d2dade"))+rect(0,150,720,8,"#7fb3c2")+
      rect(40,22,182,82,"#ffffff",12)+rect(40,22,182,12,"#d6503f",6)+at(92,68,symbols.cross,1.25)+at(166,68,symbols.heart,1.3)+
      rect(22,166,226,86,"#4f8fbf",8)+rect(14,154,242,15,"#cfd8dc",5)+rect(34,182,60,56,"#3f7aa8",5)+rect(104,182,60,56,"#3f7aa8",5)+rect(174,182,60,56,"#3f7aa8",5)+monitor(36,96)+rect(122,140,36,16,paper,2)+rect(172,132,12,24,"#8fd0e0",3)+rect(174,126,8,8,ink,2)+at(196,112,plant(),.42)+
      frame(300,36,70,86,rect(0,0,60,76,"#e6f2ec")+at(30,30,symbols.apple,1)+stroke("M12 62H48","#7fb3c2",5))+clock(420,66,22)+frame(470,36,70,86,rect(0,0,60,76,"#7fb3c2")+at(30,38,symbols.wash,1.3))+
      repeat(3,i=>seat(322+i*74,228,"#6fa35a","#4f8a49"))+
      rect(590,34,112,210,"#a9bcc4",5)+rect(599,43,94,201,"#f4f8f9",3)+rect(618,58,56,58,"#bfe0ea",4)+path("M618 58H650L630 116H618Z","#ffffff55")+circle(682,152,6,"#7f97a3")+sign(616,128,48,40,"#2f6f8f",["heart"],.86),
    // Movie theater: a big screen between red curtains, rows of seats and small lights along the floor.
    theater:({repeat,rect,path,circle,at,ink,paper,gold,fade})=>rect(0,0,720,360,"#232740")+rect(0,0,720,18,"#1a1d31")+rect(112,22,496,166,"#11131f",8)+rect(120,30,480,150,"#7fb8dc",3)+rect(120,30,480,60,"#f3b98a")+rect(120,76,480,34,"#eeb0a0")+circle(300,98,30,"#ffe9a8")+path("M120 122Q190 78 262 112T404 96T600 116V180H120Z","#5c7fa8")+path("M120 146Q220 112 330 140T600 134V180H120Z","#3f6f73")+
      path("M452 150Q470 128 496 150Z",paper)+rect(472,120,3,30,ink)+path("M476 122L494 142H476Z","#e2604f")+
      repeat(2,s=>`<g${s?' transform="translate(720 0) scale(-1 1)"':""}>${path("M0 0H112Q104 90 118 206H0Z","#9b2f3a")}${repeat(4,i=>path(`M${14+i*26} 0H${24+i*26}Q${20+i*26} 100 ${26+i*26} 206H${12+i*26}Z`,"#7d2430"))}${rect(0,150,116,10,gold,4)}</g>`)+
      fade(path("M120 180H600L690 250H30Z","#f3d7b0"),.12)+
      repeat(3,r=>repeat(9,j=>at(20+j*78-(r%2)*16,214+r*44,rect(0,-16,62,42,"#a53a48",12)+rect(7,-9,48,24,"#b94c5a",8)+rect(-3,16,68,20,"#7a2834",8))))+repeat(12,i=>circle(30+i*60,350,3.4,"#ffd98a")),
    // Animal shelter: three clean pens with a low gate, and a pet, a bed and water in each, a sign with a paw and a bin of food.
    kennel:({repeat,rect,path,oval,at,tileFloor,stroke,symbols,sign,shell})=>{ const pen=(x,kind,bed)=>at(x,44,rect(0,0,196,196,"#c3d4c9",8)+rect(8,10,180,178,"#eef4ee",5)+oval(98,160,68,15,bed)+at(98,146,globalThis.petCare?.art?.(kind,"grown")||symbols.paw,1.15)+path("M14 164H50L45 180H19Z","#4f8fbf")+oval(32,164,18,4.5,"#bfe3f2")+
       rect(0,0,8,196,"#8d9ba3",3)+rect(188,0,8,196,"#8d9ba3",3)+rect(0,0,196,9,"#75848d",4)+repeat(9,j=>rect(16+j*20.5,140,4,50,"#8d9ba3",2))+rect(0,134,196,9,"#75848d",4)+rect(0,187,196,9,"#75848d",4)+rect(92,130,14,20,"#5f6d76",4));
       return shell("#dcebe0",tileFloor("#cfd8cf","#b9c4b9"))+pen(20,"dog","#c9604a")+pen(262,"cat","#8f7fc0")+pen(504,"rabbit","#e0a434")+sign(226,2,268,36,"#2f7f5f",["paw","paw","paw"],.8)+
      at(612,254,rect(0,0,86,62,"#6fa35a",8)+rect(-5,-10,96,15,"#4f8a49",6)+at(43,34,symbols.paw,.8))+at(28,270,path("M0 0H56L50 38H6Z","#8d9aa8")+stroke("M4 2Q28 -34 52 2","#5f6d76",4)+oval(28,2,28,6,"#c98b4b")); },
    // Office and mailroom job: a wall of mail cubbies, a sorting table, a rolling bin, packages and a copier.
    mailroom:({repeat,rect,circle,at,base,ink,wood,paper})=>base+rect(0,0,720,213,"#ecebe4")+
      at(40,30,rect(0,0,300,170,"#b98a5e",6)+repeat(24,i=>rect(10+(i%6)*48,10+Math.floor(i/6)*39,42,33,"#f1e6d2",3)+(i%4===1?rect(16+(i%6)*48,22+Math.floor(i/6)*39,28,16,"#ffffff",2):"")))+
      at(530,96,rect(0,0,150,140,"#d7dee2",8)+rect(0,0,150,28,"#9fb4bd",8)+rect(20,40,60,26,"#3c4b5e",4)+rect(24,44,52,18,"#9fd3e0",2)+rect(96,44,40,10,"#7f97a3",3)+rect(10,90,130,18,"#c9d3d8",3)+rect(10,114,130,18,"#c9d3d8",3))+
      rect(28,250,240,16,wood,4)+rect(40,266,10,70,ink)+rect(246,266,10,70,ink)+repeat(3,i=>at(44+i*70,222,repeat(4,j=>rect(j*3,j*-5+28,58,10,["#ffffff","#f3e6c8"][j%2],2))))+
      at(600,262,rect(0,0,90,60,"#4f8fbf",8)+circle(16,68,8,"#203145")+circle(74,68,8,"#203145"))+
      at(420,276,rect(0,20,70,50,"#cb9061",3)+rect(10,-10,50,32,"#d8a372",3)+rect(30,20,10,14,paper)),
    // Car wash: a bay with brushes and spray arches, a car and a hose reel.
    carwash:({repeat,rect,path,circle,at})=>rect(0,0,720,360,"#dfe9f0")+rect(0,240,720,120,"#8d98a3")+rect(0,300,720,6,"#e6c34a")+
      at(80,20,rect(0,0,560,24,"#3d6cb3",4)+rect(0,24,16,210,"#3d6cb3")+rect(544,24,16,210,"#3d6cb3")+repeat(10,i=>circle(40+i*52,38,6,"#bfe6ff")))+
      repeat(2,i=>at(130+i*400,80,rect(0,0,40,160,"#1e8fd0",20).replace("/>",' opacity=".8"/>')))+
      at(220,190,path("M0 60Q20 10 90 10H190Q250 10 270 60V90H0Z","#d6503f")+rect(40,20,80,32,"#cfe3ea",6)+rect(140,20,80,32,"#cfe3ea",6)+circle(56,92,20,"#2b2f36")+circle(214,92,20,"#2b2f36"))+
      repeat(8,i=>circle(260+i*28,170+(i%3)*8,5,"#fff").replace("/>",' opacity=".8"/>'))+
      at(650,180,circle(0,0,26,"#4f8a49")+circle(0,0,10,"#2b2f36")),
    // Gym: a desk by the door, two treadmills in front of a mirror, weights on a rack, a big ball and a mat.
    gym:({repeat,rect,path,circle,oval,at,ink,wood,teal,stroke,fade,sign,shell,monitor})=>shell("#dfe7ec",rect(0,238,720,122,"#5b6573")+repeat(6,i=>rect(0,254+i*20,720,1.6,"#67727f")))+rect(0,166,720,56,"#c3d0d8")+rect(0,162,720,5,"#e0a434")+
      rect(212,26,292,132,"#9fb4bd",6)+rect(218,32,280,120,"#d3e6ec",3)+path("M240 32H290L248 152H218V94ZM380 32H404L362 152H338Z","#ffffff66")+
      sign(34,24,134,52,"#b23a3a",["weight","heart"])+
      rect(20,168,166,86,teal,8)+rect(12,156,182,14,wood,4)+rect(30,182,68,58,"#1f7f7a",5)+rect(106,182,68,58,"#1f7f7a",5)+monitor(26,98)+repeat(3,i=>rect(118+i*20,132,13,25,["#8fd0e0","#ffffff","#8fd0e0"][i],3)+rect(121+i*20,127,7,7,ink,2))+
      repeat(2,i=>at(226+i*138,150,path("M-4 112L104 88L112 100L4 126Z","#2b2f36")+path("M6 110L98 90L102 95L10 116Z","#454d5a")+stroke("M96 92L84 12",  "#c9d3d8",7)+stroke("M84 34L46 40","#c9d3d8",6)+rect(62,-6,46,28,"#2b2f36",5)+rect(68,-1,34,15,"#9fd3e0",2)))+
      at(536,92,rect(0,0,8,152,"#8d9aa8",3)+rect(158,0,8,152,"#8d9aa8",3)+repeat(3,r=>rect(0,34+r*44,166,7,"#8d9aa8",2)+repeat(3,j=>at(32+j*51,24+r*44,rect(-12,-3,24,6,"#c9d3d8")+rect(-20,-11,10,22,["#c9503f","#3d6cb3","#4f8a49"][r],3)+rect(10,-11,10,22,["#c9503f","#3d6cb3","#4f8a49"][r],3)))))+
      circle(668,296,34,"#e0a434")+fade(oval(658,284,12,8,"#ffffff"),.4)+path("M30 306H172L194 330H16Z","#6a62a6")+path("M36 311H168L172 316H32Z","#837bbd"),
    // Sit-down restaurant: two booths with lamps above them, a stand by the door where someone meets you, and a board with pictures of the food.
    restaurant:({repeat,rect,path,circle,oval,at,plant,windowView,ink,wood,paper,gold,stroke,symbols,frame,shell,planks,pendant,dark},phase,season)=>{ const booth=x=>rect(x,146,38,142,"#a5433b",14)+rect(x+6,154,26,70,"#bd574d",9)+rect(x+168,146,38,142,"#a5433b",14)+rect(x+174,154,26,70,"#bd574d",9)+rect(x+30,236,30,16,"#bd574d",6)+rect(x+146,236,30,16,"#bd574d",6)+
       rect(x+97,216,12,72,ink)+rect(x+80,284,46,6,ink,3)+rect(x+48,206,110,12,"#8a5a3c",4)+path(`M${x+50} 204H${x+156}V214H${x+50}Z`,paper)+oval(x+78,202,15,4.5,"#ffffff")+oval(x+78,198,9,5,"#e8963a")+oval(x+128,202,15,4.5,"#ffffff")+oval(x+128,198,9,5,"#6fa35a")+rect(x+98,186,9,18,"#8fd0e0",2);
       return shell("#f3dcbf",planks("#cdb08c","#b9996f"))+rect(0,150,720,72,"#4f7a6a")+rect(0,146,720,6,"#3a5f52")+repeat(12,i=>rect(i*62+8,160,46,54,"#5b8a79",3))+
      at(262,30,windowView(phase,season),.5)+
      rect(26,24,206,100,wood,6)+rect(33,31,192,86,"#2d4a4a",3)+repeat(3,i=>at(66+i*62,74,oval(0,8,25,9,"#ffffff")+[path("M-17 5Q-12 -14 0 -14T17 5Z","#e8b05c")+circle(-6,-4,2.4,"#c9503f")+circle(5,-7,2.4,"#6fa35a"),oval(0,2,16,8,"#c98b4b")+stroke("M-8 0Q0 -8 8 0","#8a5a3c",2.6),path("M-16 5Q-14 -10 0 -8T16 5Z","#6fa35a")+circle(-5,-3,4,"#e2604f")+circle(6,-2,4,"#e2604f")][i]))+
      frame(404,42,74,60,rect(0,0,64,50,"#f7c9a0")+circle(22,20,9,"#e2604f")+path("M0 50Q18 26 38 40T64 30V50Z","#4f7a6a"))+frame(622,36,62,74,rect(0,0,52,64,"#dfeae4")+at(26,36,symbols.leaf,1.1))+
      booth(272)+booth(494)+[375,597].map(x=>pendant(x,82,"#d98b3a",dark)).join("")+
      path("M52 206H132L124 292H60Z","#8a5a3c")+rect(44,196,96,13,wood,4)+at(92,250,symbols.cup)+path("M62 196L74 176H118L124 196Z",paper)+stroke("M80 184H110M78 190H114","#9fb0bd",2.6)+circle(126,188,6,gold)+at(4,196,plant(),.66); },
    // Farmers market in the park, when it is busy: four stalls and people with bags.
    marketbusy:(tools,phase,season)=>outdoorArt.draw("park",phase,season)+stalls(tools,[[12,178,1,"#c9503f",0],[196,158,.72,"#3d6cb3",1],[414,158,.72,"#e0a434",2],[548,178,1,"#4f8a49",3]])+shoppers(tools,[[170,.8],[352,.7],[392,.74],[506,.8]]),
    // The same market early in the day: fruit and honey, one other person and more room.
    marketquiet:(tools,phase,season)=>outdoorArt.draw("park",phase,season)+stalls(tools,[[12,178,1,"#c9503f",0],[548,178,1,"#e0a434",2]])+shoppers(tools,[[424,.7]])
  };
  return {rooms,signs,kinds:Object.freeze(Object.keys(rooms))};
})();
if(typeof module==="object"&&module.exports) module.exports=townArt; else placeArt.add(townArt.rooms,townArt.signs);
