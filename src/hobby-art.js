/**
 * hobby-art.js — Scenes for hobbies and outings: the lake, mini golf, the music room, the gallery, the wardrobe,
 * the pet room, the art studio, the bowling lane and the town square with bunting.
 * Pure: `draw` returns {back, front} SVG markup, 720 by 360, with no ids, remote images or player text. People stand
 * between back and front. What you see follows the activity: where the ball is, whether the line is in the water,
 * the notes you picked, the pictures you saved.
 */
const hobbyArt=(()=>{
 "use strict";
 const outdoor=typeof module==="object"&&module.exports?require("./places-outdoors.js"):outdoorArt;
 const {mix,shade,view}=outdoor;
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
 const rect=(x,y,w,h,c,r=0,more="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${more}/>`;
 const path=(d,c,more="")=>`<path d="${d}" fill="${c}"${more}/>`;
 const line=(d,c,w,more="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
 const circle=(x,y,r,c,more="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${more}/>`;
 const oval=(x,y,rx,ry,c,more="")=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
 const at=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const see=v=>` opacity="${v}"`;
 const ink="#213951",wood="#b77954",teal="#196c69",paper="#fff6df",gold="#edb26e",snow="#f3f8fb",lit="#ffd98a";
 const dark=phase=>phase==="evening"||phase==="night";
 const paints={cream:"#fff4dc",teal:"#216c62",blue:"#305f91",plum:"#754d81",gold:"#edc461",green:"#a8c599"};

 // ---- Rooms ----
 const windowAt=(x,y,phase,season)=>at(x,y,rect(0,0,172,130,ink,4)+at(6,6,view(phase,season),.222)+rect(6,71,160,53,phase==="night"?"#1d3157":phase==="evening"?"#7b5687":season==="winter"?"#dbe7ee":"#80a6ab")+path("M6 6H78L30 124H6Z","#ffffff2e")+rect(83,6,6,118,ink)+rect(-5,126,182,9,wood,2));
 const room=(wall,trim,floor,seam)=>rect(0,0,720,250,wall)+rect(0,236,720,14,trim)+rect(0,250,720,110,floor)+repeat(8,i=>line(`M${i*110-20} 250L${i*150-160} 360`,seam,2))+line("M0 286H720M0 326H720",seam,2);

 // ---- The lake ----
 const fish=(x,y,s=1,c="#e0a55f")=>at(x,y,path("M0 0Q14 -14 34 -4L46 -13V13L34 4Q14 14 0 0Z",c)+circle(9,-2,2,ink),s);
 /** state: {cast, fish: how many}. ui-hobby.js ties the line to the rod the player holds. */
 function lake({cast=false,fish:caught=0},phase,season){
  const winter=season==="winter", water=["#4f93ad","#5ba1ba","#6cb0c6"];
  const bank=winter?"#e8f0f5":season==="fall"?"#a79a58":"#6a9f78", reeds=season==="fall"?"#b08a45":"#4f8a55";
  const back=view(phase,season)+shade(
   repeat(19,i=>{ const x=i*40-8, h=34+(i*17)%24; return winter?path(`M${x} 214L${x+18} ${214-h}L${x+36} 214Z`,"#7f9aa3")+path(`M${x+9} ${214-h*.5}L${x+18} ${214-h}L${x+27} ${214-h*.5}Z`,snow)
     :path(`M${x} 214L${x+18} ${214-h}L${x+36} 214Z`,season==="fall"?["#b8622f","#cf8a37","#8f6a34"][i%3]:["#2f6d58","#3f7f66","#357560"][i%3]); })+
   rect(0,206,720,12,bank)+rect(0,216,720,144,water[0])+rect(0,238,720,122,water[1])+rect(0,276,720,84,water[2])+
   repeat(16,i=>line(`M${(i*97)%700} ${232+(i*23)%118}h${26+(i*13)%34}`,"#d9eef4",2.6,see(.6)))+
   // A rowing boat, a cabin on the far bank and two fish under the water.
   at(552,226,path("M0 10H96Q88 34 70 34H26Q8 34 0 10Z","#b5523b")+path("M0 10H96L93 17H4Z","#8e3d2b")+rect(22,12,52,4,wood)+line("M66 6L104 34","#8a6236",4))+
   at(612,150,rect(0,26,64,36,"#9b5d44",2)+path("M-8 28L32 0L72 28Z",winter?snow:"#5c3b30")+rect(24,40,16,22,"#6d4232")+rect(46,36,11,11,"#dcebee")),phase)+
   (dark(phase)?at(612,150,rect(46,36,11,11,lit))+rect(650,218,40,5,lit,3,see(.4)):"")+
   `<g class="anim-drift">${fish(430,300,.8,shade('fill="#3b7d97"',phase).slice(6,13))}${fish(610,330,1,shade('fill="#3b7d97"',phase).slice(6,13))}</g>`+
   shade(
    // The dock, a tackle box and a bucket that fills up.
    path("M0 288H306L330 318H0Z",wood)+repeat(9,i=>line(`M${i*36} 288L${i*39} 318`,"#955f3f",2))+rect(0,318,330,10,"#8a5a3c")+repeat(3,i=>rect(70+i*112,326,14,34,"#74492f",3))+(winter?path("M0 288Q90 281 180 286T306 288L309 292H0Z",snow):"")+
    at(22,262,rect(0,14,58,30,"#3d6cb3",5)+rect(-3,8,64,12,"#2c5290",4)+line("M20 8V2H38V8",ink,4)+rect(24,18,12,7,gold,2)),phase);
  const bucket=at(238,264,repeat(Math.min(4,caught),i=>at(9+i*11,-3-(i%2)*7,path("M0 16L-6 -8L4 -3L14 -8L8 12Z",["#7fa66a","#e0a55f","#6f8fc0"][i%3])))+path("M0 8H52L46 46H6Z","#9fb1bd")+oval(26,8,26,6,caught?"#6cb0c6":"#7c8f98")+line("M0 8Q26 -20 52 8","#6d7f89",3));
  const front=shade(bucket+(winter?"":at(656,276,repeat(6,i=>line(`M${i*11} 84Q${i*11-4} 40 ${i*11+(i%2?9:-7)} ${(i*13)%24}`,reeds,4))+repeat(3,i=>oval(8+i*22,20+(i%2)*12,4.5,13,"#7a4a26")))),phase)+
   (cast?circle(470,304,6.5,"#d9432f")+path("M463.5 304A6.5 6.5 0 0 1 476.5 304Z","#ffffff")+`<g class="anim-ripple">${oval(470,308,20,5,"none",' stroke="#e9f6fa" stroke-width="2.5"')}</g>`+oval(470,308,34,8,"none",' stroke="#e9f6fa" stroke-width="1.6" opacity=".55"'):"");
  return {back,front};
 }

 // ---- Mini golf ----
 /** Where the ball sits on the green for 0 to 6. */
 const golfSpot=step=>({x:176+Math.max(0,Math.min(6,step))*73,y:318});
 function golf({ball=0,from=ball},phase,season){
  const winter=season==="winter", grass=winter?["#dfe9ef","#eef4f8"]:season==="fall"?["#9aa05c","#8c9654"]:["#6fae78","#5f9f6b"], hole=golfSpot(6);
  const back=view(phase,season)+shade(path("M0 214Q180 190 360 212T720 206V360H0Z",grass[0])+path("M0 262Q200 246 400 258T720 252V360H0Z",grass[1])+
   // A windmill behind the green, and a small bridge over a stream.
   at(376,84,path("M22 60H94L108 176H8Z","#e6785a")+path("M22 60H94L98 90H18Z",paper)+path("M14 62L58 22L102 62Z","#8e3d2b")+rect(44,128,28,48,"#6d4232",12)+rect(50,72,16,16,"#dcebee",8))+
   at(66,232,rect(0,0,92,14,"#8fc3d6",7)+path("M10 4Q46 -26 82 4L82 12Q46 -14 10 12Z",wood))+
   repeat(5,i=>circle(618+i*20,250-(i%2)*8,15,winter?"#a5bab2":["#3f7f4a","#4f9a58"][i%2]))+
   // The green with a brick edge.
   rect(120,286,556,60,"#a4513c",26)+repeat(15,i=>rect(138+i*36,286,3,60,"#8d4332"))+rect(132,294,532,44,"#3f9d62",20)+rect(132,294,532,12,"#ffffff",20,see(.1))+
   oval(hole.x,320,13,6,"#1c3329"),phase)+
   `<g class="anim-spin" style="transform-origin:434px 158px">${repeat(4,i=>`<g transform="rotate(${i*90+20} 434 158)">${shade(rect(431,82,6,76,"#6d4232")+rect(437,86,20,56,paper,2)+line("M437 104H457M437 122H457","#c9b48c",2),phase)}</g>`)}${circle(434,158,8,shade('fill="#6d4232"',phase).slice(6,13))}</g>`;
  const front=shade(rect(hole.x-2,238,4,82,"#e9eef2")+path(`M${hole.x+2} 240L${hole.x+44} 253L${hole.x+2} 268Z`,"#d9432f"),phase);
  // The ball rolls from where it was. In the hole, only its top shows.
  const now=golfSpot(ball), roll=ball===6?oval(now.x,318,6,3.4,"#ffffff"):circle(now.x,now.y-4,7,"#ffffff")+circle(now.x-2,now.y-6,1.4,"#c9d6dc")+circle(now.x+2.4,now.y-3,1.4,"#c9d6dc");
  return {back,front:`<g class="anim-roll" style="--roll:${golfSpot(from).x-now.x}px">${roll}</g>`+front};
 }

 // ---- The music room ----
 const tones={C:["#e0564a",92],D:["#ee8f3c",84],E:["#e9b949",76],G:["#4fae7a",60],A:["#4f8fd0",52]};
 function music({notes=[]},phase,season){
  const back=room("#4a4478","#38335f","#9a6d52","#835a42")+
   repeat(4,i=>repeat(3,j=>rect(22+i*40,26+j*40,34,34,(i+j)%2?"#5d5695":"#6a62a6",4)))+windowAt(526,30,phase,season)+
   // A screen with the melody you are making, on five lines.
   rect(214,20,284,130,ink,10)+rect(222,28,268,114,"#fffdf4",6)+repeat(5,i=>rect(234,52+i*16,244,2,"#9fb0bd"))+
   repeat(Math.min(16,notes.length),i=>{ const [color,y]=tones[notes[notes.length>16?i+notes.length-16:i]]||tones.C, x=246+i*14.6; return `<ellipse cx="${x}" cy="${y+16}" rx="7" ry="5.4" fill="${color}" transform="rotate(-18 ${x} ${y+16})"/>`+rect(x+5,y-14,2.2,29,color); })+
   // Speaker, guitar on a stand and a drum kit.
   at(26,158,rect(0,0,74,134,"#23202f",6)+circle(37,36,17,"#4a4658")+circle(37,36,7,"#77718c")+circle(37,90,27,"#4a4658")+circle(37,90,11,"#77718c"))+
   at(128,136,path("M18 154L34 116M56 154L40 116","#000000")+line("M14 158L36 120L58 158","#33465c",5)+rect(32,-18,9,74,"#6d4232",2)+rect(28,-34,17,20,"#4a2d20",4)+path("M36 44Q8 40 12 68Q20 78 10 92Q-2 126 36 130Q74 126 62 92Q52 78 60 68Q64 40 36 44Z","#d9793c")+circle(36,82,11,"#4a2d20")+rect(24,108,24,5,"#4a2d20",2)+line("M33 -14V108M36 -14V108M40 -14V108","#f4e6c8",1))+
   at(560,186,oval(76,104,92,12,"#000000",see(.16))+line("M22 104V26M132 100V20","#8d9aa8",4)+oval(18,24,36,7,"#e6bd55")+oval(136,18,34,7,"#e6bd55")+circle(78,68,38,"#c9503f")+circle(78,68,31,"#fffaf0")+circle(78,68,8,"#c9503f")+rect(26,36,42,28,"#c9503f",4)+oval(47,36,21,7,"#fffaf0")+rect(90,36,42,28,"#c9503f",4)+oval(111,36,21,7,"#fffaf0"));
  // The keyboard stands in front of the players.
  const front=at(250,232,line("M44 110L176 34M176 110L44 34","#33465c",7)+rect(0,0,220,40,"#263449",7)+rect(8,14,204,22,"#fffdf4",2)+repeat(14,i=>rect(8+i*14.6,14,1.4,22,"#9fb0bd"))+repeat(14,i=>i%7===2||i%7===6?"":rect(17.5+i*14.6,14,8,13,"#1c2433",1))+circle(18,7,2.4,"#4fae7a")+rect(30,4,38,6,"#8fd0e0",2));
  return {back,front};
 }

 // ---- The gallery ----
 const sample=[
  rect(0,0,120,84,"#cfe6ee")+circle(92,20,10,"#ffd98a")+path("M0 62L34 24L62 54L86 34L120 66V84H0Z","#5d8f86")+rect(0,70,120,14,"#3f7a6a"),
  rect(0,0,120,84,"#f7e3c4")+circle(44,40,25,"#c9503f")+rect(56,22,44,44,"#305f91",0,see(.85))+path("M20 74L60 12L74 74Z","#edc461",see(.85)),
  rect(0,0,120,84,"#e9e0f2")+path("M48 80Q40 52 60 50Q80 52 72 80Z","#6f8fc0")+line("M60 52V26M60 52Q46 40 42 28M60 52Q74 40 80 30","#4f8a49",3)+circle(60,22,9,"#e0564a")+circle(40,25,8,"#edc461")+circle(82,26,8,"#b48be8"),
  rect(0,0,120,84,"#2d4a80")+circle(90,22,10,"#f4efd9")+repeat(9,i=>circle(10+i*12,10+(i*17)%28,1.6,"#ffffff"))+path("M0 60Q30 46 60 58T120 54V84H0Z","#1d3157")+rect(22,44,14,22,"#edc461")+rect(48,38,14,26,"#e0a55f")
 ];
 /** state: {art: saved paintings, each 12 color names}. Your newest pictures hang on the wall. */
 function gallery({art=[]}){
  const mine=art.slice(-4), x=i=>30+i*172;
  const back=rect(0,0,720,250,"#f3efe7")+rect(0,236,720,14,"#d8cfc0")+rect(0,250,720,110,"#c69a6d")+repeat(9,i=>line(`M${i*100-30} 250L${i*140-170} 360`,"#ad8156",2))+line("M0 284H720M0 322H720","#ad8156",2)+
   rect(0,0,720,12,"#4a4f5c")+
   repeat(4,i=>path(`M${x(i)+58} 20L${x(i)-14} 150H${x(i)+158}L${x(i)+86} 20Z`,"#fff3cf",see(.4))+rect(x(i)+62,10,20,14,"#2b3140",3)+
    rect(x(i),42,144,108,"#6d4b34",3)+rect(x(i)+6,48,132,96,"#fffdf7")+at(x(i)+12,54,mine[i]?repeat(12,j=>rect((j%4)*30,Math.floor(j/4)*28,30.4,28.4,paints[mine[i][j]]||paints.cream)):sample[i])+rect(x(i)+52,160,40,14,"#ffffff",2)+rect(x(i)+58,165,28,3,"#9fb0bd"));
  const front=at(500,276,rect(0,0,170,16,"#8a5a3c",6)+rect(14,14,12,38,"#6d4232",2)+rect(144,14,12,38,"#6d4232",2))+at(28,236,rect(0,30,58,60,"#d9d2c4",4)+rect(-4,24,66,10,"#efe9dd",2)+path("M14 24Q8 -4 28 -6Q50 -4 44 24Z",teal)+oval(28,-6,12,4,"#0f4a48"));
  return {back,front};
 }

 // ---- The wardrobe ----
 const shirt=(x,color,i)=>at(x,58,line("M24 -10V-2M6 10L24 -2L42 10","#8d9aa8",3)+path("M10 8L-6 22L4 38L12 32V84H36V32L44 38L54 22L38 8Q24 22 10 8Z",color)+(i%2?rect(12,48,24,6,"#ffffff",0,see(.5)):line("M24 24V82","#ffffff",2,see(.4))));
 function wardrobe({outfits=["#286c62","#385a93","#85476d","#94601e"]},phase,season){
  const back=room("#e8dff0","#cbbcd9","#cfae8c","#b8946f")+windowAt(526,38,phase,season)+
   rect(20,24,266,222,"#a7774f",6)+rect(30,34,246,202,"#7d5638",3)+rect(30,48,246,7,"#d5dde4",3)+outfits.map((c,i)=>shirt(44+i*58,c,i)).join("")+rect(30,170,246,8,"#a7774f")+
   // Folded clothes, shoes, a hat and a bag.
   at(40,184,rect(0,18,62,10,"#e07a5f",4)+rect(2,8,58,10,"#f2c443",4)+rect(4,-2,54,10,"#6aa7c4",4)+rect(0,28,62,16,"#5d7196",4))+at(118,196,path("M0 30Q0 12 18 14L30 24H44V34H0Z","#c9503f")+rect(0,32,46,5,"#fffaf0")+path("M52 30Q52 12 70 14L82 24H96V34H52Z","#c9503f")+rect(52,32,46,5,"#fffaf0"))+at(226,186,path("M4 18H40L36 50H8Z","#9e5937")+line("M12 18Q12 0 22 0T32 18","#7a4226",4))+
   oval(372,322,176,24,"#b9a3d1")+oval(372,322,150,18,"#cdbbe0");
  const front=at(640,190,rect(12,30,8,110,"#8a5a3c")+oval(16,142,26,7,"#6d4232")+path("M-10 34L2 -8H30L42 34Z",dark(phase)?"#ffe3a3":"#f7e6c3"));
  return {back:back+rect(443,49,84,244,"#c89a5a",12)+rect(452,58,66,226,"#d9ebf2",6),front,mirror:{x:452,y:58,w:66,h:226}};
 }
 const mirrorShine=({x,y,w,h})=>path(`M${x+8} ${y+h-12}L${x+w-14} ${y+10}H${x+w-4}L${x+22} ${y+h-12}Z`,"#ffffff",see(.28));

 // ---- The pet room ----
 const nap=line("M0 0H13L0 15H13M20 -20H30L20 -8H30","#5d5695",3.4);
 /** state: {animals: [{art, x, y, size}], action}. The art comes from pet-care.js. */
 function pets({animals=[],action=null},phase,season){
  const back=room("#d8ebe2","#b3d2c4","#dcc09a","#c5a67d")+windowAt(286,34,phase,season)+
   // Cat tree, shelf of supplies, food and water bowls.
   at(30,70,rect(56,20,20,220,"#c9a77c",4)+repeat(12,i=>line(`M57 ${34+i*17}L75 ${28+i*17}`,"#ab875b",2))+rect(6,0,120,22,"#8fb7a8",9)+rect(24,96,104,18,"#8fb7a8",9)+rect(0,170,70,66,"#8fb7a8",10)+circle(35,206,20,"#5d8274")+rect(-8,232,150,16,"#7aa294",6)+line("M112 114V150","#6d7f89",2)+circle(112,156,7,"#e0564a"))+
   at(536,48,rect(0,70,160,10,wood,2)+rect(0,140,160,10,wood,2)+rect(12,24,34,46,"#e07a5f",4)+rect(18,34,22,14,paper,2)+rect(54,34,30,36,"#6aa7c4",4)+circle(112,52,18,"#edc461")+circle(112,52,7,"#d8ebe2")+rect(14,104,50,36,"#b48be8",4)+line("M92 138L128 106","#e0564a",7)+circle(130,104,6,"#fffaf0"))+
   oval(470,322,206,30,"#e9927a")+oval(470,322,176,23,"#f2b39f")+
   at(560,276,oval(64,44,78,24,"#6a62a6")+oval(64,36,66,17,"#cdbbe0"));
  const front=at(196,318,path("M0 0H56L48 22H8Z","#4f8fd0")+oval(28,0,28,6,"#8a5a3c"))+at(262,322,path("M0 0H50L43 20H7Z","#e0564a")+oval(25,0,25,5,"#9ed3e2"));
  const things={play:circle(556,316,15,"#e0564a")+line("M544 308Q556 316 545 326M568 308Q556 316 567 326","#fffaf0",2.4),brush:"",rest:at(664,216,nap)}[action]||"";
  return {back,front:animals.map(a=>`<g class="${action==="play"?"anim-hop":""}">${at(a.x,a.y,a.art,a.size||1.5)}</g>`).join("")+things+front};
 }
 /** Where one chosen pet sits, or where the three visitors wait. */
 const petSpot=action=>action==="rest"?{x:624,y:272}:{x:470,y:268};
 const visitors={cat:{x:104,y:134,size:.86},dog:{x:464,y:268,size:1.35},rabbit:{x:624,y:276,size:1.1}};

 // ---- The art studio ----
 function studio({painting=[]},phase,season){
  const back=room("#f4ead9","#dccdb2","#c8a582","#b08b66")+windowAt(30,36,phase,season)+
   at(540,40,rect(0,56,160,9,wood,2)+rect(0,126,160,9,wood,2)+repeat(6,i=>rect(6+i*25,26,19,30,Object.values(paints)[i],3)+rect(6+i*25,20,19,8,"#8d9aa8",2))+repeat(3,i=>at(14+i*52,92,rect(0,10,28,24,["#6aa7c4","#e07a5f","#8fb7a8"][i],4)+line("M8 10V-8M14 10V-14M20 10V-6",wood,3)+circle(8,-10,3,"#c9503f")+circle(14,-16,3,teal)+circle(20,-8,3,"#edc461"))))+
   at(232,30,rect(0,0,80,58,"#6d4b34",2)+at(5,5,sample[1],.583))+at(232,104,rect(0,0,80,58,"#6d4b34",2)+at(5,5,sample[2],.583))+
   // The easel shows the picture you are painting.
   line("M470 60L412 332M502 60L560 332M486 60V300","#9b6244",9)+rect(388,72,196,146,"#6d4b34",3)+at(394,78,repeat(12,j=>rect((j%4)*46,Math.floor(j/4)*44.7,46.4,45.1,paints[painting[j]]||paints.cream)))+rect(396,218,180,12,"#9b6244",3);
  const front=at(610,268,rect(0,18,84,10,wood,3)+rect(8,28,8,56,"#8a5a3c")+rect(68,28,8,56,"#8a5a3c")+path("M10 14Q6 -2 30 -2Q58 0 52 12Q44 18 34 12Q22 20 10 14Z",paper)+circle(20,6,3.4,"#c9503f")+circle(31,3,3.4,"#305f91")+circle(42,6,3.4,"#edc461")+rect(62,-6,14,24,"#9ed3e2",3));
  return {back,front};
 }

 // ---- Bowling ----
 /** Ten pins in a real rack: pin 0 in front, then rows of two, three and four behind it. */
 const pinSpots=[[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-3,3],[-1,3],[1,3],[3,3]].map(([side,row])=>({x:470+side*(21-row*1.6),y:166-row*12,s:.62-row*.045}));
 const pin='<path d="M13 4Q5 15 13 24L8 48Q1 68 18 68Q35 68 28 48L23 24Q31 15 23 4Z" fill="#fffaf0" stroke="#8d9aa8" stroke-width="1.6"/><path d="M12 23H24M11 29H25" stroke="#d9432f" stroke-width="4"/><path d="M23 26L28 48Q35 68 20 68Q27 50 21 26Z" fill="#213951" opacity=".12"/>';
 /** state: {standing: pin numbers still up}. */
 function alley({standing=pinSpots.map((_,i)=>i)}){
  const lanes=(x,w)=>path(`M${x-w*.32} 150H${x+w*.32}L${x+w} 360H${x-w}Z`,"#e9b77a")+repeat(5,i=>line(`M${x-w*.32+(i+1)*w*.107} 150L${x-w+(i+1)*w/3} 360`,"#d29d60",1.6))+path(`M${x-w*.32-7} 150H${x-w*.32}L${x-w} 360H${x-w-24}Z`,"#33304f")+path(`M${x+w*.32} 150H${x+w*.32+7}L${x+w+24} 360H${x+w}Z`,"#33304f");
  const back=rect(0,0,720,360,"#2b2750")+rect(0,0,720,152,"#3a3470")+repeat(20,i=>circle((i*83+20)%720,14+(i*37)%66,i%3?1.8:3,["#ffd65a","#8fd0e0","#f2779c"][i%3]))+
   rect(256,86,440,70,"#17142e",6)+rect(256,60,440,30,"#e0564a",6)+at(470,75,repeat(5,i=>circle(-120+i*60,0,6,i%2?"#fffaf0":"#ffd65a")))+rect(0,150,720,210,"#6b5240")+rect(0,150,720,8,"#17142e")+
   lanes(208,104)+lanes(470,130)+lanes(716,104)+
   repeat(5,i=>path(`M${470-36+i*18} 250l5 -12 5 12Z`,"#a4513c"))+repeat(6,i=>at(196+(i%3)*13-12,122-Math.floor(i/3)*7,pin,.36));
  const front=at(24,262,rect(0,34,112,20,"#5d5695",6)+rect(12,54,10,44,"#33304f")+rect(90,54,10,44,"#33304f")+repeat(3,i=>circle(20+i*36,22,17,["#3d6cb3","#e0564a","#4fae7a"][i])+circle(15+i*36,15,3,"#ffffff",see(.5))));
  const pins=pinSpots.map((s,i)=>`<g class="bowling-pin-slot" data-standing="${standing.includes(i)}">${standing.includes(i)?`<svg x="${(s.x-18*s.s).toFixed(1)}" y="${(s.y-68*s.s).toFixed(1)}" width="${(36*s.s).toFixed(1)}" height="${(72*s.s).toFixed(1)}" viewBox="0 0 36 72">${pin}</svg>`:""}</g>`).reverse().join("");
  return {back:back+pins+`<g class="lane-ball" opacity="0">${circle(470,318,24,"#3d6cb3")}${circle(463,308,3.4,"#15233f")}${circle(473,306,3.4,"#15233f")}${circle(469,316,3.4,"#15233f")}</g>`,front};
 }

 // ---- Town events ----
 const bunting=repeat(2,row=>line(`M-6 ${26+row*30}Q180 ${76+row*34} 360 ${40+row*30}T726 ${26+row*30}`,"#33465c",2.5)+repeat(17,i=>{ const t=(i+.5)/17, x=t*732-6, half=t<.5?t*2:(t-.5)*2, y=26+row*30+Math.sin(half*Math.PI)*(t<.5?26:-4)+(t<.5?half*14:(1-half)*14); return path(`M${x-11} ${y}H${x+11}L${x} ${y+24}Z`,["#e0564a","#edc461","#4f8fd0","#4fae7a","#b48be8"][(i+row)%5]); }));
 const stage=at(180,286,path("M0 0H400L424 26H-24Z","#a4513c")+rect(-24,26,448,24,"#7a3a2a")+repeat(11,i=>circle(-8+i*41,38,4.5,"#ffe7a8")))+at(140,180,rect(0,0,46,106,"#23202f",5)+circle(23,28,13,"#4a4658")+circle(23,72,18,"#4a4658"))+at(576,180,rect(0,0,46,106,"#23202f",5)+circle(23,28,13,"#4a4658")+circle(23,72,18,"#4a4658"));

 /** state: {event}. The square with bunting; music adds a stage. The garden gathering is in the garden. */
 function square({event=null},phase,season){
  return {back:outdoor.draw(event==="garden"?"garden":"street",phase,season)+(event==="music"?stage:"")+bunting,front:""};
 }
 const scenes={lake,golf,music,gallery,wardrobe,pets,studio,alley,square};
 /**
  * Where people stand, as [x, y, size], for a number of people. Places that are not listed use the usual spots.
  * In mini golf the player walks along with the ball.
  */
 function spots(kind,count=1,{ball=0,event}={}){
  if(kind==="golf"){ const x=Math.round(golfSpot(ball).x-88); return [[x,98],[x>200?x-110:x+170,60]]; }
  if(kind==="square"&&event==="music") return [[258,72],[346,72],[60,126]];
  return {lake:[[156,92],[60,94]],music:count>1?[[262,84],[376,84]]:[[318,84]],wardrobe:[[318,62,.4]],pets:[[290,104],[196,104]],studio:[[290,112],[196,112]],alley:[[300,108],[206,112]]}[kind]||null;
 }
 /**
  * @param {string} kind One of `kinds`.
  * @param {object} state What the activity knows, such as {ball: 2} or {notes: ["C"]}.
  * @param {{phase:string,season:string}} when The hour and the season, for windows and outdoor scenes.
  */
 function draw(kind,state={},{phase="day",season="none"}={}){
  if(!Object.hasOwn(scenes,kind)) throw Error("Unknown hobby scene");
  return scenes[kind](state,phase,season);
 }
 return {draw,spots,kinds:Object.keys(scenes),petSpot,visitors,mirrorShine};
})();
if(typeof module==="object"&&module.exports) module.exports=hobbyArt;
