/** town-art.js — More rooms, added to places-art.js when stories or a place in town load: shops, offices, a gym, a restaurant, a hotel room and others that few pages need at the start. A new one also goes in the `late` list in places-art.js. */
const townArt=(()=>{
  "use strict";
  /** Pictures for signs that only these rooms use, in the same form as `symbols` in places-art.js. */
  const signs=({rect,path,circle,oval,at,repeat,stroke,ink,paper})=>({
    mail:rect(-20,-13,40,27,paper,3)+stroke("M-18 -11L0 4L18 -11","#1c67d1",3),
    paw:oval(0,8,11,9,paper)+oval(-14,-3,4.6,6,paper)+oval(-5,-11,4.6,6.4,paper)+oval(5,-11,4.6,6.4,paper)+oval(14,-3,4.6,6,paper),
    camera:rect(-19,-10,38,25,paper,5)+rect(-7,-16,14,8,paper,2)+circle(0,3,8,ink)+circle(0,3,4,"#5fd6f1"),
    weight:rect(-13,-3,26,6,paper)+rect(-19,-11,7,22,paper,3)+rect(12,-11,7,22,paper,3),
    pins:repeat(3,i=>at(i*12-12,i===1?-2:2,path("M-3 -14Q0 -19 3 -14Q4 -8 2 -5Q6 2 4 12H-4Q-6 2 -2 -5Q-4 -8 -3 -14Z",paper)+rect(-2.6,-7,5.2,2.4,"#e1412f"))),
    house:path("M-19 1L0 -17L19 1H13V16H-13V1Z",paper)+rect(-4,4,8,12,"#b8652d")
  });
  /** Market stalls: a striped roof on two posts, a table with a cloth and what is for sale. Each is [x, y, size, color, what]. */
  const stalls=({repeat,rect,path,circle,oval,at,wood,paper,stroke},list)=>list.map(([x,y,size,color,what])=>at(x,y,
    rect(8,14,7,132,wood)+rect(145,14,7,132,wood)+rect(14,88,132,54,color,4)+repeat(4,i=>path(`M${14+i*33} 90H${30+i*33}V142H${14+i*33}Z`,"#ffffff2e"))+rect(4,80,152,12,"#985221",3)+
    [repeat(3,i=>path(`M${16+i*46} 80L${12+i*46} 62H${54+i*46}L${50+i*46} 80Z`,wood)+repeat(4,j=>circle(19+i*46+j*9.5,60-(j%2)*4,6,["#da3927","#f09211","#56aa29"][i]))),
     repeat(4,i=>oval(30+i*33,72,15,9,["#e69309","#d27e0e"][i%2])+stroke(`M${24+i*33} 68L${28+i*33} 74M${31+i*33} 67L${35+i*33} 73`,"#995408",2)),
     repeat(4,i=>rect(20+i*33,54,20,26,"#f9b51f",4)+rect(18+i*33,49,24,7,"#985221",2)+rect(23+i*33,62,14,9,paper,1)),
     repeat(3,i=>rect(22+i*44,68,28,12,["#48c4f2","#e75e06","#9375dd"][i],3)+repeat(3,j=>stroke(`M${28+i*44+j*8} 70V${62-(j%2)*4}`,"#319029",2.4)+circle(28+i*44+j*8,60-(j%2)*4,6.5,["#feacc9","#fed65d","#f04f3e"][(i+j)%3])))][what]+
    path("M-6 34L10 2H150L166 34Z",color)+repeat(4,i=>path(`M${26+i*32} 2H${42+i*32}L${46+i*35} 34H${28+i*35}Z`,paper))+repeat(5,i=>path(`M${-6+i*34.4} 34H${28.4+i*34.4}Q${28.4+i*34.4} 48 ${11+i*34.4} 48T${-6+i*34.4} 34Z`,i%2?paper:color)),size)).join("");
  /** People farther away, as plain shapes with a bag. They have no faces, so nobody looks for someone they know. */
  const shoppers=({rect,path,circle,at,stroke},list)=>list.map(([x,size],i)=>at(x,196,
    rect(8,58,8,34,"#3b4379",3)+rect(20,58,8,34,"#3b4379",3)+path("M2 60V34Q2 20 18 20T34 34V60Z",["#8150ae","#06766d","#ce5b0d","#446e9e","#b64c10"][i%5])+circle(18,9,9.500,["#9d572f","#f7a86b","#743d23","#de8b4e","#b86832"][i%5])+path("M8 8Q8 -3 18 -3T28 8Q18 3 8 8Z",["#2a2422","#8c5730","#1f1a1a","#d9d4ce","#352a3d"][i%5])+
    rect(34,52,14,18,"#f5d08f",2)+stroke("M37 52Q41 44 45 52","#985221",2),size)).join("").replaceAll("9.500","9.5");
  const rooms={
    // Racks of clothes, shelves of odds and ends, and a changing room with a curtain.
    thriftstore:({paint,repeat,rect,path,circle,at,tileFloor,base,ink,wood,paper,gold})=>base+tileFloor("#ead7b7","#d8c099")+paint("#ffcfe0")+
      rect(250,26,220,40,"#ba2e09",8)+path("M352 58L318 58L338 46Q344 42 344 38Q344 34 349 34Q354 34 354 38","none").replace("/>",' stroke="#fff6df" stroke-width="4" stroke-linecap="round"/>')+path("M349 44L378 58H318Z","none").replace("/>",' stroke="#fff6df" stroke-width="4" stroke-linejoin="round"/>')+
      rect(24,96,230,7,ink,3)+rect(30,96,7,190,ink,3)+rect(241,96,7,190,ink,3)+repeat(9,i=>at(42+i*22,102,path("M10 0V7M-2 16L10 6L22 16","none").replace("/>",' stroke="#5d94ad" stroke-width="2.4"/>')+path("M0 14L10 9L20 14L23 "+(74+(i*17)%30)+"H-3Z",["#3280bc","#da3927","#e5a206","#319029","#9452b0","#08727c","#f27794","#715840","#1c67d1"][i])))+
      rect(486,86,212,176,wood,4)+repeat(3,r=>rect(494,94+r*56,196,48,"#9d572b",2)+repeat(5,j=>[rect(502+j*38,118+r*56,22,24,["#0da9c4","#f45c14","#efbf1e","#61bb79","#c09bed"][(j+r)%5],r===1?11:3),circle(513+j*38,128+r*56,13,["#f27794","#48c4f2","#d9820a","#ece0be","#5f9557"][(j+r)%5])][(j+r)%2]))+
      rect(292,92,150,8,ink,3)+path("M300 98Q306 190 296 268H372Q366 180 372 98Z","#5470a6")+path("M372 98Q378 190 372 268H434Q428 180 434 98Z","#436093")+repeat(4,i=>path(`M${312+i*32} 100Q${316+i*32} 190 ${310+i*32} 264`,"none").replace("/>",' stroke="#424b81" stroke-width="3"/>')),
    // A long hall with a departures board, a ticket window and a train at the platform.
    trainstation:({repeat,rect,path,circle,at,tileFloor,ink,wood,paper,gold,teal},phase)=>{ const night=phase==="night"||phase==="evening";
      return rect(0,0,720,360,"#dfe5ea")+tileFloor("#c9cfd4","#a3bfd7")+rect(0,0,720,60,"#75a3c8")+repeat(9,i=>path(`M${i*90-30} 60L${i*90+15} 8L${i*90+60} 60Z`,"none").replace("/>",' stroke="#5182a8" stroke-width="5"/>'))+repeat(4,i=>rect(56+i*190,60,14,184,"#5f90b5",3))+
      // The train.
      rect(300,104,430,124,"#05709a",16)+rect(300,184,430,14,gold)+repeat(5,i=>rect(326+i*82,122,58,44,night?"#ffd98a":"#b8f2ff",6))+rect(408,118,4,110,"#404986")+rect(490,118,4,110,"#404986")+rect(300,226,430,16,"#373f74")+rect(0,236,720,8,"#f8bf06")+
      // Board, clock and ticket window.
      rect(152,68,142,74,ink,6)+repeat(3,i=>rect(160,78+i*20,36,8,"#ffd98a",2)+rect(202,78+i*20,50,8,"#d3e8ff",2)+rect(258,78+i*20,28,8,i===1?"#fe8058":"#7be99d",2))+circle(330,84,17,"#ffffff")+path("M330 74V84L338 89","none").replace("/>",' stroke="#1b2150" stroke-width="3.4" stroke-linecap="round"/>')+
      rect(16,158,128,104,wood,4)+rect(26,120,108,56,"#bcedfe",4)+rect(20,114,120,10,"#653625",3)+rect(60,168,40,8,paper,2)+repeat(3,i=>rect(26+i*38,184,30,66,"#ab5827",3)); },
    // On the bus: windows, seats, poles with a button for the next stop, and the door.
    busride:({repeat,rect,path,circle,at,windowView,ink,gold},phase,season)=>rect(0,0,720,360,"#e7edef")+
      repeat(3,i=>at(18+i*190,46,windowView(phase,season)+rect(-8,163,232,16,"#e7edef"),.8))+rect(0,0,720,36,"#b6daeb")+repeat(4,i=>rect(24+i*140,7,122,22,["#fdd683","#a8e6df","#ffc1a7","#c8d8fe"][i],3)+circle(42+i*140,18,6,"#ffffff")+rect(54+i*140,12,60,4,"#ffffff",2)+rect(54+i*140,20,40,4,"#ffffff",2))+
      rect(0,182,586,76,"#7cb8ce")+rect(0,254,720,106,"#5988a3")+repeat(9,i=>rect(0,266+i*11,720,2,"#4e7b96"))+
      repeat(6,i=>at(14+i*96,170,rect(0,0,84,68,"#006288",14)+rect(6,6,72,54,"#0586b4",11)+rect(18,14,48,38,"#029acb",8)+rect(-3,60,90,20,"#3f4882",8)+rect(10,80,8,18,ink)+rect(66,80,8,18,ink)))+
      rect(586,36,134,226,"#373f74",6)+rect(596,46,54,206,phase==="night"?"#313876":"#b8f2ff",5)+rect(656,46,54,206,phase==="night"?"#313876":"#b8f2ff",5)+path("M596 120L640 46H650V60L596 150ZM656 120L700 46H710V60L656 150Z","#ffffff66")+rect(642,140,5,46,gold,2)+rect(659,140,5,46,gold,2)+
      rect(0,40,586,7,gold,3)+repeat(6,i=>path("M"+(54+i*100)+" 46V72M"+(43+i*100)+" 92L"+(54+i*100)+" 72L"+(65+i*100)+" 92Z","none").replace("/>",' stroke="#3c7390" stroke-width="4.5" stroke-linejoin="round"/>'))+
      repeat(2,i=>rect(212+i*354,40,8,300,"#f8bf06",3)+rect(206+i*354,150,20,30,"#cd2827",5)+circle(216+i*354,165,5.5,"#ffffff")),
    // A counter with a microwave and a coffee maker, a fridge, a board with notices, and a table for lunch.
    breakroom:({paint,repeat,rect,path,circle,oval,at,tileFloor,base,ink,wood,paper,teal,gold})=>base+tileFloor("#eddec3","#dac7a4")+paint("#ffe194")+
      rect(22,24,246,66,"#bc692a",5)+repeat(3,i=>rect(28+i*80,30,74,54,"#d98643",4)+circle(92+i*80,57,3,ink))+
      rect(20,168,250,96,teal)+rect(12,158,266,13,wood,3)+repeat(3,i=>rect(28+i*80,180,74,76,"#015959",4)+circle(92+i*80,204,3,gold))+
      at(30,106,rect(0,0,112,52,"#dfe5e8",6)+rect(7,7,72,38,ink,4)+rect(13,13,60,26,"#ffd98a",3)+oval(43,33,16,4,"#ffffff")+path("M34 32Q43 18 52 32Z","#da3927")+rect(86,9,19,9,"#7be99d",2)+repeat(3,r=>repeat(2,c=>circle(91+c*9,26+r*8,2.6,"#5d94ad"))))+
      at(166,104,rect(0,0,46,54,ink,5)+rect(8,20,30,28,"#b0eafd",4)+rect(10,32,26,15,"#754528",3)+rect(6,5,34,8,"#306095",2))+rect(224,140,14,18,"#da3927",3)+rect(242,140,14,18,gold,3)+
      rect(290,66,84,196,"#dfe7ea",9)+rect(290,130,84,4,"#a2cadd")+rect(300,92,6,28,"#74a5c0",3)+rect(300,146,6,46,"#74a5c0",3)+rect(324,84,34,28,paper,2)+rect(330,90,20,3,ink)+rect(330,97,14,3,ink)+circle(341,84,3.4,"#da3927")+
      circle(414,52,23,ink)+circle(414,52,18.5,"#ffffff")+path("M414 40V52L423 57","none").replace("/>",' stroke="#1b2150" stroke-width="3.4" stroke-linecap="round"/>')+
      rect(456,24,216,92,wood,5)+rect(464,32,200,76,"#eeae58",3)+repeat(4,i=>at(474+i*48,40+(i%2)*8,rect(0,0,38,50,["#ffffff","#fff6df","#caf7fe","#ffffff"][i],2)+circle(19,2,3.6,["#da3927","#1c67d1","#319029","#e5a206"][i])+rect(7,13,24,4,["#da3927","#1c67d1","#319029","#9452b0"][i])+repeat(3,r=>rect(7,22+r*8,24-(r%2)*7,3,"#83acc8"))))+
      at(520,168,rect(-10,6,32,58,"#0293b3",7)+rect(-10,58,40,9,"#107794",4)+rect(-6,66,7,34,ink)+rect(20,66,7,34,ink)+rect(166,6,32,58,"#0293b3",7)+rect(156,58,40,9,"#107794",4)+rect(162,66,7,34,ink)+rect(188,66,7,34,ink)+rect(86,46,14,58,"#5d94ad",3)+oval(93,106,44,7,"#4c7994")+oval(93,44,86,14,"#9d572b")+oval(93,40,86,14,"#db820c")+rect(52,20,40,20,"#da3927",5)+rect(64,15,16,7,"#a40805",3)+rect(110,22,15,18,"#ffffff",3)+path("M125 26Q132 30 125 35","none").replace("/>",' stroke="#ffffff" stroke-width="3"/>')),
    // The chart, the chair and the big eye machine.
    eyeclinic:({paint,repeat,rect,path,circle,oval,at,tileFloor,base,ink,paper,teal})=>base+tileFloor("#dfe7ea","#b1d9ea")+paint("#b9dcfb")+
      rect(70,34,132,168,"#ffffff",6)+path("M112 66L136 46L160 66V84H112Z",ink)+circle(116,112,11,ink)+path("M156 100L164 116H148Z",ink)+repeat(3,i=>rect(104+i*24,138,12,12,ink,2))+repeat(5,i=>circle(104+i*16,172,4,ink))+
      at(250,40,oval(60,44,58,34,"#ffffff")+circle(60,44,22,"#0293b3")+circle(60,44,10,ink)+circle(66,37,4,"#ffffff"))+
      rect(520,92,12,150,"#74a5c0",4)+rect(452,96,84,46,"#5470a6",12)+circle(474,119,15,"#cbedfe")+circle(474,119,8,ink)+circle(512,119,15,"#cbedfe")+circle(512,119,8,ink)+rect(486,150,80,10,"#74a5c0",4)+rect(560,232,70,12,"#5d94ad",4)+
      at(590,150,rect(0,0,74,86,teal,14)+rect(-12,74,98,22,"#02514f",8)+rect(30,96,14,40,ink)+rect(4,132,66,8,ink,4)),
    // A bed, a call button on its cord, a curtain and a window.
    ward:({paint,repeat,rect,path,circle,at,tileFloor,base,windowView,plant,ink,paper},phase,season)=>base+tileFloor("#dfe6e8","#b3d8e6")+paint("#b9e6ec")+at(36,30,windowView(phase,season),.8)+
      rect(270,26,430,7,"#74a5c0",3)+path("M610 32Q620 140 606 262H700V32Z","#90d5cc")+repeat(4,i=>path(`M${624+i*20} 34Q${630+i*20} 150 ${620+i*20} 260`,"none").replace("/>",' stroke="#6cbfb4" stroke-width="3"/>'))+
      rect(388,96,16,150,"#74a5c0",5)+rect(392,176,214,44,"#ffffff",10)+path("M430 172Q520 160 606 176V222H430Z","#62abe0")+rect(396,150,64,34,"#fdfdfd",12)+rect(386,216,224,14,"#5d94ad",5)+rect(400,230,10,44,ink)+rect(586,230,10,44,ink)+circle(405,276,7,ink)+circle(591,276,7,ink)+
      rect(452,60,92,58,ink,6)+rect(458,66,80,46,"#004250",3)+path("M462 92H480L486 78L494 102L500 90H534","none").replace("/>",' stroke="#25eb95" stroke-width="3"/>')+
      path("M412 120Q440 150 428 176","none").replace("/>",' stroke="#da3927" stroke-width="4"/>')+rect(420,172,16,26,"#da3927",5)+at(262,176,plant(),.7),
    // A moving belt, four bins and a big red button.
    sortline:({paint,repeat,rect,path,circle,at,tileFloor,base,ink,gold})=>base+tileFloor("#cbd0d2","#b5bcbf")+paint("#ccd8ee")+repeat(6,i=>rect(i*130-20,0,10,213,"#c3cbd0"))+
      rect(286,168,434,16,"#373f74",6)+rect(286,184,434,16,"#306095",4)+repeat(12,i=>circle(304+i*38,192,7,"#83b5d5"))+repeat(4,i=>rect(330+i*110,200,12,60,ink))+
      at(306,140,rect(0,8,20,22,"#b1dbee",3)+rect(60,2,16,28,"#5fd6f1",6)+rect(120,10,44,20,"#e2842b",2)+rect(200,6,18,24,"#da3927",3)+rect(262,12,40,18,"#ffffff",2)+rect(340,0,16,30,"#61bb79",6))+
      repeat(4,i=>at(46+(i%2)*104,70+Math.floor(i/2)*98,rect(0,14,86,68,["#1c67d1","#319029","#e5a206","#985221"][i],8)+rect(-4,6,94,14,["#1355a8","#247220","#bc8211","#783e1d"][i],5)+[rect(32,34,22,30,"#cbedfe",4),rect(26,36,34,24,"#ffffff",2),rect(36,30,14,36,"#fff6df",6),path("M43 34L62 62H24Z","#fff6df")][i]))+
      rect(252,150,14,112,ink,3)+rect(236,118,46,46,gold,8)+circle(259,141,17,"#cd2827")+circle(254,135,5,"#fc816f"),
    // Voting booths, a ballot box and flags on the wall.
    townhall:({paint,repeat,rect,path,circle,at,tileFloor,base,ink,wood,paper,gold})=>base+tileFloor("#e8d8bb","#d5c19d")+paint("#ffcfb2")+repeat(4,i=>rect(40+i*200,0,22,213,"#e8d4ac"))+
      repeat(3,i=>at(76+i*132,96,rect(0,0,104,70,"#2d5da4",6)+rect(8,8,88,58,"#d8e9fe",3)+rect(22,40,60,20,"#ffffff",2)+rect(-4,66,112,10,wood,3)+rect(6,76,8,98,ink)+rect(90,76,8,98,ink)))+
      at(540,150,rect(0,20,120,96,"#08727c",8)+rect(-6,12,132,16,"#01555e",5)+rect(38,17,44,6,ink,3)+rect(44,-22,34,40,"#ffffff",2)+rect(50,-14,22,4,ink)+rect(50,-6,16,4,ink)+path("M44 66L56 78L80 50","none").replace("/>",' stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'))+
      rect(498,34,176,54,"#ba2e09",8)+repeat(5,i=>circle(526+i*30,61,9,i%2?"#fff6df":gold)),
    // Hotel room: a made bed with a headboard, a lamp, curtains, a picture, and the cart with clean towels.
    hotelroom:({repeat,rect,path,circle,oval,at,window,ink,gold,stroke,fade,frame,shell,planks,curtain,dark,sun})=>shell("#dccaf6",planks("#dec0a3","#c9a584")+sun)+window+rect(24,28,252,7,ink,3)+curtain(28,32,34,180,"#7d62be")+curtain(240,32,34,180,"#7d62be")+
      frame(372,24,124,66,rect(0,0,114,56,"#ffd1a3")+circle(82,20,10,"#fff6df")+path("M0 56Q30 18 58 40T114 30V56Z","#4091d7"))+
      rect(300,106,274,134,"#793a22",12)+rect(310,116,254,60,"#92492e",8)+
      rect(302,164,270,116,"#ffffff",14)+rect(320,150,104,42,"#f1f4f8",14)+rect(450,150,104,42,"#f1f4f8",14)+fade(stroke("M330 184Q372 194 414 184M460 184Q502 194 544 184",ink,2.6),.14)+
      path("M302 214Q437 200 572 214V272Q572 282 562 282H312Q302 282 302 272Z","#9375dd")+path("M302 214Q437 200 572 214V232Q437 218 302 232Z","#f2ebff")+rect(310,280,12,18,ink)+rect(552,280,12,18,ink)+
      rect(598,204,92,78,"#92492e",5)+rect(606,214,76,26,"#aa5b3d",3)+rect(638,224,12,5,gold,2)+rect(606,246,76,26,"#aa5b3d",3)+(dark?fade(circle(644,152,56,gold),.3):"")+rect(641,164,6,34,ink)+oval(644,202,18,5,ink)+path("M616 166L628 128H660L672 166Z","#ffd98a")+
      at(36,214,rect(0,0,132,84,"#789cc2",7)+rect(9,30,114,46,"#6084a7",4)+repeat(3,i=>rect(12+i*38,-14+(i%2)*4,32,40-(i%2)*4,["#ffffff","#b0eafd","#ffd3e3"][i],5)+rect(12+i*38,2,32,4,"#9dcaeb"))+repeat(2,i=>rect(24+i*30,42,18,28,["#56aa29","#0e90da"][i],4)+rect(29+i*30,36,8,8,ink,2))+circle(18,90,9,ink)+circle(114,90,9,ink)),
    // Apartment office: a desk, keys on hooks, a plan of an apartment on the wall and a box to put the rent in.
    leasing:({repeat,rect,path,circle,at,plant,window,ink,wood,paper,stroke,symbols,sign,shell,planks,monitor,sun})=>shell("#ffe09c",planks("#e3d2b1","#d0bc94")+sun)+window+rect(30,30,240,8,wood,4)+
      sign(318,24,86,64,"#055c9f",["house"],1.3)+
      rect(426,24,132,116,"#ffffff",4)+`<g fill="none" stroke="${ink}" stroke-width="4"><path d="M436 34H548V130H436ZM492 34V70M436 86H474M492 94V130M520 94H548"/></g>`+rect(442,42,30,18,"#62b3f9",3)+rect(504,102,34,20,"#6ecb80",3)+circle(528,56,9,"#e5a206")+
      rect(582,24,118,96,wood,5)+rect(589,31,104,82,"#f5d08f",2)+repeat(6,i=>at(609+(i%3)*32,50+Math.floor(i/3)*38,circle(0,-8,3,ink)+circle(0,2,6,["#e5a206","#789cc2","#e24424"][i%3])+circle(0,2,2.4,"#f5d08f")+rect(-2,7,4,13,["#e5a206","#789cc2","#e24424"][i%3])+rect(1,14,5,3,["#e5a206","#789cc2","#e24424"][i%3])))+
      rect(536,146,72,90,"#40487e",16)+rect(544,154,56,60,"#47669a",10)+rect(388,212,312,15,wood,5)+rect(398,227,292,62,"#985221",4)+repeat(3,i=>rect(408+i*94,236,82,44,"#b86727",3))+monitor(612,154)+rect(420,200,46,12,paper,2)+rect(424,194,46,8,"#ffffff",2)+stroke("M480 208L492 190",ink,4)+
      rect(276,170,64,92,"#3f709e",7)+rect(286,184,44,8,"#262c5f",3)+at(308,224,symbols.coin,.95)+at(18,196,plant(),.98),
    // Bowling alley: lanes that run back to the pins, balls in a rack and a sign with pins above.
    bowling:({repeat,rect,path,circle,at,ink,paper,gold,stroke,sign})=>rect(0,0,720,360,"#3f347d")+rect(0,96,720,60,"#2c235d")+repeat(4,i=>rect(118+i*130,102,96,52,"#171037",4))+rect(0,152,720,208,"#9c5d26")+
      repeat(4,i=>path(`M${122+i*130} 152H${210+i*130}L${238+i*152} 360H${26+i*152}Z`,i%2?"#f9bf61":"#ffcf7d")+repeat(3,j=>path(`M${144+i*130+j*22} 152H${145+i*130+j*22}L${80+i*152+j*52} 360H${78+i*152+j*52}Z`,"#db982a"))+repeat(3,j=>path(`M${124+i*140+j*26} 262l7 -14l7 14Z`,"#bc201f")))+
      repeat(4,i=>repeat(4,j=>at(137+i*130+j*19,118+(j%2)*3,path("M-4 -12Q0 -18 4 -12Q5 -5 3 -1Q8 8 5 26H-5Q-8 8 -3 -1Q-5 -5 -4 -12Z",paper)+rect(-3.6,-3,7.2,3,"#e1412f"))))+
      sign(240,14,240,68,"#bc201f",["pins","pins"],1.35)+repeat(12,i=>circle(250+i*20,10,3.4,"#fed65d"))+
      rect(24,24,170,62,ink,6)+rect(31,31,156,48,"#05709a",3)+repeat(4,i=>rect(39+i*37,39,30,32,paper,3)+(i<3?stroke(`M${46+i*37} 47l16 16m0 -16l-16 16`,"#e1412f",4):circle(54+i*37,55,7,gold)))+
      at(588,252,rect(0,14,116,34,"#332d5a",10)+rect(8,48,12,34,ink)+rect(96,48,12,34,ink)+repeat(4,i=>circle(18+i*27,8,14,["#1c67d1","#e1412f","#319029","#994ec8"][i])+circle(14+i*27,3,2,"#ffffff88")+circle(20+i*27,2,2,"#ffffff88"))),
    // ID office: a machine that gives you a number, three windows marked with one, two and three dots, and a spot for your photo.
    idoffice:({repeat,rect,path,circle,oval,at,tileFloor,ink,wood,paper,gold,stroke,sign,shell})=>shell("#c6d9fc",tileFloor("#e1e4e8","#cbd0d6"))+
      sign(30,22,122,54,"#0458c7",["person","camera"],.95)+
      repeat(3,i=>at(176+i*142,30,rect(0,0,130,38,"#0458c7",7)+repeat(i+1,j=>circle(65-i*13+j*26,19,8,paper))+rect(0,42,130,110,"#72a6d3",5)+rect(8,50,114,86,"#d7f4ff",3)+path("M8 50H54L20 136H8Z","#ffffff66")+rect(74,92,38,26,ink,3)+rect(78,96,30,18,"#4cdefc",2)+rect(88,118,10,10,ink)))+
      rect(168,178,428,14,wood,4)+rect(176,192,412,62,"#3f6eb4")+repeat(3,i=>rect(188+i*142,200,106,46,"#2f5b9e",4)+rect(214+i*142,170,42,9,paper,2))+
      rect(44,118,76,138,ink,10)+rect(54,130,56,42,"#4cdefc",4)+repeat(3,i=>circle(68+i*14,151,4.6,ink))+rect(64,186,36,8,gold,3)+path("M70 192H94V214L90 210L86 214L82 210L78 214L74 210L70 214Z",paper)+rect(34,252,96,10,"#171b4c",5)+
      rect(616,24,92,206,"#74baef",4)+rect(616,24,92,10,wood,3)+rect(616,224,92,8,"#5fa6db")+oval(662,262,38,9,"#985221")+rect(658,264,8,30,ink)+at(596,214,rect(-15,-20,30,22,ink,4)+circle(0,-9,7,"#5fd6f1")+stroke("M0 2V44M0 26L-14 62M0 26L14 62",ink,4),.9),
    // Post office: a wall of mailboxes, a counter with a scale and packages, and a sign with an envelope.
    postoffice:({repeat,rect,circle,at,tileFloor,counter,ink,wood,paper,gold,stroke,sign,shell,monitor})=>shell("#b2dbff",tileFloor("#e1e4e8","#cbd0d6"))+
      at(24,22,rect(0,0,252,182,"#72a6d3",7)+repeat(5,r=>repeat(6,j=>rect(9+j*40,9+r*34,35,29,"#b4d9fb",3)+rect(16+j*40,16+r*34,15,6,"#ffffff",1)+circle(36+j*40,27+r*34,3,gold))))+
      sign(330,22,250,60,"#0458c7",["mail","mail","mail"])+rect(330,76,250,8,"#d32f2e",3)+
      rect(606,30,92,76,wood,5)+repeat(2,i=>rect(612,60+i*36,80,5,"#985221"))+repeat(2,i=>rect(616+i*38,40,30,20,["#e2842b","#ee9941"][i],2)+rect(616+i*38,74,30,22,["#ffffff","#e2842b"][i],2))+
      counter+rect(340,254,370,7,"#034b49")+
      rect(356,132,62,27,"#89a5c3",5)+rect(350,124,74,9,"#cfd8dc",4)+circle(387,146,8,"#ffffff")+stroke("M387 146L391 141",ink,2)+rect(362,92,50,32,"#e2842b",3)+rect(382,92,10,32,paper)+
      monitor(628,98)+repeat(3,i=>rect(572,150-i*7,40,7,["#ffffff","#fce5b0","#ffffff"][i],1))+
      at(56,250,rect(0,0,190,12,wood,4)+rect(12,12,8,58,ink)+rect(170,12,8,58,ink)+rect(24,-26,58,26,"#e2842b",3)+rect(48,-26,10,26,paper)+rect(98,-8,46,8,"#ffffff",1)+stroke("M156 -2L168 -20",ink,4)),
    // Urgent care: a check-in desk under a big cross, chairs to wait in, and the door to an exam room.
    urgentcare:({repeat,rect,path,circle,at,tileFloor,plant,ink,paper,stroke,symbols,sign,frame,shell,seat,clock,monitor})=>shell("#a5e5ef",tileFloor("#e8eef0","#d2dade"))+rect(0,150,720,8,"#03bde0")+
      rect(40,22,182,82,"#ffffff",12)+rect(40,22,182,12,"#e1412f",6)+at(92,68,symbols.cross,1.25)+at(166,68,symbols.heart,1.3)+
      rect(22,166,226,86,"#0e90da",8)+rect(14,154,242,15,"#cfd8dc",5)+rect(34,182,60,56,"#057abe",5)+rect(104,182,60,56,"#057abe",5)+rect(174,182,60,56,"#057abe",5)+monitor(36,96)+rect(122,140,36,16,paper,2)+rect(172,132,12,24,"#5fd6f1",3)+rect(174,126,8,8,ink,2)+at(196,112,plant(),.42)+
      frame(300,36,70,86,rect(0,0,60,76,"#dbf6e9")+at(30,30,symbols.apple,1)+stroke("M12 62H48","#03bde0",5))+clock(420,66,22)+frame(470,36,70,86,rect(0,0,60,76,"#03bde0")+at(30,38,symbols.wash,1.3))+
      repeat(3,i=>seat(322+i*74,228,"#56aa29","#319029"))+
      rect(590,34,112,210,"#8bc2d8",5)+rect(599,43,94,201,"#f4f8f9",3)+rect(618,58,56,58,"#98e7fe",4)+path("M618 58H650L630 116H618Z","#ffffff55")+circle(682,152,6,"#5a9cbb")+sign(616,128,48,40,"#05709a",["heart"],.86),
    // Movie theater: a big screen between red curtains, rows of seats and small lights along the floor.
    theater:({repeat,rect,path,circle,at,ink,paper,gold,fade})=>rect(0,0,720,360,"#21254a")+rect(0,0,720,18,"#181b39")+rect(112,22,496,166,"#101224",8)+rect(120,30,480,150,"#55bbf6",3)+rect(120,30,480,60,"#ffb475")+rect(120,76,480,34,"#ffa791")+circle(300,98,30,"#fee9aa")+path("M120 122Q190 78 262 112T404 96T600 116V180H120Z","#4a7fbb")+path("M120 146Q220 112 330 140T600 134V180H120Z","#01747b")+
      path("M452 150Q470 128 496 150Z",paper)+rect(472,120,3,30,ink)+path("M476 122L494 142H476Z","#f04f3e")+
      repeat(2,s=>`<g${s?' transform="translate(720 0) scale(-1 1)"':""}>${path("M0 0H112Q104 90 118 206H0Z","#aa092f")}${repeat(4,i=>path(`M${14+i*26} 0H${24+i*26}Q${20+i*26} 100 ${26+i*26} 206H${12+i*26}Z`,"#890728"))}${rect(0,150,116,10,gold,4)}</g>`)+
      fade(path("M120 180H600L690 250H30Z","#ffd497"),.12)+
      repeat(3,r=>repeat(9,j=>at(20+j*78-(r%2)*16,214+r*44,rect(0,-16,62,42,"#bb043b",12)+rect(7,-9,48,24,"#d0294e",8)+rect(-3,16,68,20,"#8a042b",8))))+repeat(12,i=>circle(30+i*60,350,3.4,"#ffd98a")),
    // Animal shelter: three clean pens with a low gate, and a pet, a bed and water in each, a sign with a paw and a bin of food.
    kennel:({repeat,rect,path,oval,at,tileFloor,stroke,symbols,sign,shell})=>{ const pen=(x,kind,bed)=>at(x,44,rect(0,0,196,196,"#b7d9c3",8)+rect(8,10,180,178,"#eef4ee",5)+oval(98,160,68,15,bed)+at(98,146,globalThis.petCare?.art?.(kind,"grown")||symbols.paw,1.15)+path("M14 164H50L45 180H19Z","#0e90da")+oval(32,164,18,4.5,"#ace7fe")+
       rect(0,0,8,196,"#759fb7",3)+rect(188,0,8,196,"#759fb7",3)+rect(0,0,196,9,"#5b88a1",4)+repeat(9,j=>rect(16+j*20.5,140,4,50,"#759fb7",2))+rect(0,134,196,9,"#5b88a1",4)+rect(0,187,196,9,"#5b88a1",4)+rect(92,130,14,20,"#46708a",4));
       return shell("#bcebc7",tileFloor("#c8dcc8","#b1c8b1"))+pen(20,"dog","#e24424")+pen(262,"cat","#9375dd")+pen(504,"rabbit","#e5a206")+sign(226,2,268,36,"#02825b",["paw","paw","paw"],.8)+
      at(612,254,rect(0,0,86,62,"#56aa29",8)+rect(-5,-10,96,15,"#319029",6)+at(43,34,symbols.paw,.8))+at(28,270,path("M0 0H56L50 38H6Z","#789cc2")+stroke("M4 2Q28 -34 52 2","#46708a",4)+oval(28,2,28,6,"#d98307")); },
    // Office and mailroom job: a wall of mail cubbies, a sorting table, a rolling bin, packages and a copier.
    mailroom:({repeat,rect,circle,at,base,ink,wood,paper})=>base+rect(0,0,720,213,"#ecebe4")+
      at(40,30,rect(0,0,300,170,"#cc812f",6)+repeat(24,i=>rect(10+(i%6)*48,10+Math.floor(i/6)*39,42,33,"#f9e5bf",3)+(i%4===1?rect(16+(i%6)*48,22+Math.floor(i/6)*39,28,16,"#ffffff",2):"")))+
      at(530,96,rect(0,0,150,140,"#d7dee2",8)+rect(0,0,150,28,"#7ebad2",8)+rect(20,40,60,26,"#3c447a",4)+rect(24,44,52,18,"#4cdefc",2)+rect(96,44,40,10,"#5a9cbb",3)+rect(10,90,130,18,"#b4d8e9",3)+rect(10,114,130,18,"#b4d8e9",3))+
      rect(28,250,240,16,wood,4)+rect(40,266,10,70,ink)+rect(246,266,10,70,ink)+repeat(3,i=>at(44+i*70,222,repeat(4,j=>rect(j*3,j*-5+28,58,10,["#ffffff","#fce5b0"][j%2],2))))+
      at(600,262,rect(0,0,90,60,"#0e90da",8)+circle(16,68,8,"#24295c")+circle(74,68,8,"#24295c"))+
      at(420,276,rect(0,20,70,50,"#e2842b",3)+rect(10,-10,50,32,"#ee9941",3)+rect(30,20,10,14,paper)),
    // Car wash: a bay with brushes and spray arches, a car and a hose reel.
    carwash:({repeat,rect,path,circle,at})=>rect(0,0,720,360,"#d1ecff")+rect(0,240,720,120,"#7a9aba")+rect(0,300,720,6,"#ebc220")+
      at(80,20,rect(0,0,560,24,"#1c67d1",4)+rect(0,24,16,210,"#1c67d1")+rect(544,24,16,210,"#1c67d1")+repeat(10,i=>circle(40+i*52,38,6,"#c0e6fe")))+
      repeat(2,i=>at(130+i*400,80,rect(0,0,40,160,"#028fd4",20).replace("/>",' opacity=".8"/>')))+
      at(220,190,path("M0 60Q20 10 90 10H190Q250 10 270 60V90H0Z","#e1412f")+rect(40,20,80,32,"#b0eafd",6)+rect(140,20,80,32,"#b0eafd",6)+circle(56,92,20,"#23285b")+circle(214,92,20,"#23285b"))+
      repeat(8,i=>circle(260+i*28,170+(i%3)*8,5,"#ffffff").replace("/>",' opacity=".8"/>'))+
      at(650,180,circle(0,0,26,"#319029")+circle(0,0,10,"#23285b")),
    // Gym: a desk by the door, two treadmills in front of a mirror, weights on a rack, a big ball and a mat.
    gym:({repeat,rect,path,circle,oval,at,ink,wood,teal,stroke,fade,sign,shell,monitor})=>shell("#ffcbb5",rect(0,238,720,122,"#4b668b")+repeat(6,i=>rect(0,254+i*20,720,1.6,"#557397")))+rect(0,166,720,56,"#acd4ec")+rect(0,162,720,5,"#e5a206")+
      rect(212,26,292,132,"#7ebad2",6)+rect(218,32,280,120,"#b5edfe",3)+path("M240 32H290L248 152H218V94ZM380 32H404L362 152H338Z","#ffffff66")+
      sign(34,24,134,52,"#c31828",["weight","heart"])+
      rect(20,168,166,86,teal,8)+rect(12,156,182,14,wood,4)+rect(30,182,68,58,"#05807b",5)+rect(106,182,68,58,"#05807b",5)+monitor(26,98)+repeat(3,i=>rect(118+i*20,132,13,25,["#5fd6f1","#ffffff","#5fd6f1"][i],3)+rect(121+i*20,127,7,7,ink,2))+
      repeat(2,i=>at(226+i*138,150,path("M-4 112L104 88L112 100L4 126Z","#23285b")+path("M6 110L98 90L102 95L10 116Z","#3f477d")+stroke("M96 92L84 12",  "#b4d8e9",7)+stroke("M84 34L46 40","#b4d8e9",6)+rect(62,-6,46,28,"#23285b",5)+rect(68,-1,34,15,"#4cdefc",2)))+
      at(536,92,rect(0,0,8,152,"#789cc2",3)+rect(158,0,8,152,"#789cc2",3)+repeat(3,r=>rect(0,34+r*44,166,7,"#789cc2",2)+repeat(3,j=>at(32+j*51,24+r*44,rect(-12,-3,24,6,"#b4d8e9")+rect(-20,-11,10,22,["#da3927","#1c67d1","#319029"][r],3)+rect(10,-11,10,22,["#da3927","#1c67d1","#319029"][r],3)))))+
      circle(668,296,34,"#e5a206")+fade(oval(658,284,12,8,"#ffffff"),.4)+path("M30 306H172L194 330H16Z","#6a5abf")+path("M36 311H168L172 316H32Z","#8472db"),
    // Sit-down restaurant: two booths with lamps above them, a stand by the door where someone meets you, and a board with pictures of the food.
    restaurant:({repeat,rect,path,circle,oval,at,plant,windowView,ink,wood,paper,gold,stroke,symbols,frame,shell,planks,pendant,dark},phase,season)=>{ const booth=x=>rect(x,146,38,142,"#bc201f",14)+rect(x+6,154,26,70,"#d53a33",9)+rect(x+168,146,38,142,"#bc201f",14)+rect(x+174,154,26,70,"#d53a33",9)+rect(x+30,236,30,16,"#d53a33",6)+rect(x+146,236,30,16,"#d53a33",6)+
       rect(x+97,216,12,72,ink)+rect(x+80,284,46,6,ink,3)+rect(x+48,206,110,12,"#985221",4)+path(`M${x+50} 204H${x+156}V214H${x+50}Z`,paper)+oval(x+78,202,15,4.5,"#ffffff")+oval(x+78,198,9,5,"#f09211")+oval(x+128,202,15,4.5,"#ffffff")+oval(x+128,198,9,5,"#56aa29")+rect(x+98,186,9,18,"#5fd6f1",2);
       return shell("#ffc98c",planks("#dcac6d","#c89449"))+rect(0,150,720,72,"#3a7e68")+rect(0,146,720,6,"#276350")+repeat(12,i=>rect(i*62+8,160,46,54,"#458f77",3))+
      at(262,30,windowView(phase,season),.5)+
      rect(26,24,206,100,wood,6)+rect(33,31,192,86,"#1e4c4d",3)+repeat(3,i=>at(66+i*62,74,oval(0,8,25,9,"#ffffff")+[path("M-17 5Q-12 -14 0 -14T17 5Z","#f7aa0a")+circle(-6,-4,2.4,"#da3927")+circle(5,-7,2.4,"#56aa29"),oval(0,2,16,8,"#d98307")+stroke("M-8 0Q0 -8 8 0","#985221",2.6),path("M-16 5Q-14 -10 0 -8T16 5Z","#56aa29")+circle(-5,-3,4,"#f04f3e")+circle(6,-2,4,"#f04f3e")][i]))+
      frame(404,42,74,60,rect(0,0,64,50,"#fec794")+circle(22,20,9,"#f04f3e")+path("M0 50Q18 26 38 40T64 30V50Z","#3a7e68"))+frame(622,36,62,74,rect(0,0,52,64,"#d5eee0")+at(26,36,symbols.leaf,1.1))+
      booth(272)+booth(494)+[375,597].map(x=>pendant(x,82,"#e28611",dark)).join("")+
      path("M52 206H132L124 292H60Z","#985221")+rect(44,196,96,13,wood,4)+at(92,250,symbols.cup)+path("M62 196L74 176H118L124 196Z",paper)+stroke("M80 184H110M78 190H114","#85b4d6",2.6)+circle(126,188,6,gold)+at(4,196,plant(),.66); },
    // Farmers market in the park, when it is busy: four stalls and people with bags.
    marketbusy:(tools,phase,season)=>outdoorArt.draw("park",phase,season)+stalls(tools,[[12,178,1,"#da3927",0],[196,158,.72,"#1c67d1",1],[414,158,.72,"#e5a206",2],[548,178,1,"#319029",3]])+shoppers(tools,[[170,.8],[352,.7],[392,.74],[506,.8]]),
    // The same market early in the day: fruit and honey, one other person and more room.
    marketquiet:(tools,phase,season)=>outdoorArt.draw("park",phase,season)+stalls(tools,[[12,178,1,"#da3927",0],[548,178,1,"#e5a206",2]])+shoppers(tools,[[424,.7]])
  };
  return {rooms,signs,kinds:Object.freeze(Object.keys(rooms))};
})();
if(typeof module==="object"&&module.exports) module.exports=townArt; else placeArt.add(townArt.rooms,townArt.signs);
