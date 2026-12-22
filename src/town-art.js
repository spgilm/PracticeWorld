/** town-art.js — More rooms, added to places-art.js when stories load: a thrift store, a train station, an eye clinic, a hospital room, a recycling line and a town hall. */
const townArt=(()=>{
  "use strict";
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
      rect(498,34,176,54,"#a8452f",8)+repeat(5,i=>circle(526+i*30,61,9,i%2?"#fff6df":gold))
  };
  return {rooms,kinds:Object.freeze(Object.keys(rooms))};
})();
if(typeof module==="object"&&module.exports) module.exports=townArt; else placeArt.add(townArt.rooms);
