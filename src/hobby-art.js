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
 const {shade,view}=outdoor;
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
 const rect=(x,y,w,h,c,r=0,more="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${more}/>`;
 const path=(d,c,more="")=>`<path d="${d}" fill="${c}"${more}/>`;
 const line=(d,c,w,more="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
 const circle=(x,y,r,c,more="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${more}/>`;
 const oval=(x,y,rx,ry,c,more="")=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
 const at=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const see=v=>` opacity="${v}"`;
 const ink="#1b2150",wood="#ce6b25",teal="#036d6a",paper="#fff6df",gold="#fdab41",snow="#f3f8fb",lit="#ffd98a";
 const dark=phase=>phase==="evening"||phase==="night";
 const paints={cream:"#fff4dd",teal:"#096e62",blue:"#045da8",plum:"#7e4290",gold:"#f8c11f",green:"#9ccb82"};

 // ---- Rooms ----
 const windowAt=(x,y,phase,season)=>at(x,y,rect(0,0,172,130,ink,4)+at(6,6,view(phase,season),.222)+rect(6,71,160,53,phase==="night"?"#242a67":phase==="evening"?"#844c95":season==="winter"?"#c9ebfe":"#41b0bd")+path("M6 6H78L30 124H6Z","#ffffff2e")+rect(83,6,6,118,ink)+rect(-5,126,182,9,wood,2));
 const room=(wall,trim,floor,seam)=>rect(0,0,720,250,wall)+rect(0,236,720,14,trim)+rect(0,250,720,110,floor)+repeat(8,i=>line(`M${i*110-20} 250L${i*150-160} 360`,seam,2))+line("M0 286H720M0 326H720",seam,2);

 // ---- The lake ----
 const fish=(x,y,s=1,c="#f29d1a")=>at(x,y,path("M0 0Q14 -14 34 -4L46 -13V13L34 4Q14 14 0 0Z",c)+circle(9,-2,2,ink),s);
 /** state: {cast, at: where the float is, fish: how many}. ui-hobby.js ties the line to the rod the player holds. */
 function lake({cast=false,at:[fx,fy]=[470,304],fish:caught=0},phase,season){
  const winter=season==="winter", water=["#0f97be","#14a5cd","#2cb6da"];
  const bank=winter?"#e8f0f5":season==="fall"?"#b09909":"#49a768", reeds=season==="fall"?"#ba8611":"#309040";
  const back=view(phase,season)+shade(
   /** Nineteen trees along the back of the lake: snowy in winter, red and gold in fall. */
   repeat(19,i=>{ const x=i*40-8, h=34+(i*17)%24; return winter?path(`M${x} 214L${x+18} ${214-h}L${x+36} 214Z`,"#54a1b8")+path(`M${x+9} ${214-h*.5}L${x+18} ${214-h}L${x+27} ${214-h*.5}Z`,snow)
     :path(`M${x} 214L${x+18} ${214-h}L${x+36} 214Z`,season==="fall"?["#c45901","#d78610","#986608"][i%3]:["#027155","#048561","#0c795e"][i%3]); })+
   rect(0,206,720,12,bank)+rect(0,216,720,144,water[0])+rect(0,238,720,122,water[1])+rect(0,276,720,84,water[2])+
   repeat(16,i=>line(`M${(i*97)%700} ${232+(i*23)%118}h${26+(i*13)%34}`,"#c6f3ff",2.6,see(.6)))+
   // A rowing boat, a cabin on the far bank and two fish under the water.
   at(552,226,path("M0 10H96Q88 34 70 34H26Q8 34 0 10Z","#cd3509")+path("M0 10H96L93 17H4Z","#a12402")+rect(22,12,52,4,wood)+line("M66 6L104 34","#975c04",4))+
   at(612,150,rect(0,26,64,36,"#ac512a",2)+path("M-8 28L32 0L72 28Z",winter?snow:"#653625")+rect(24,40,16,22,"#793a22")+rect(46,36,11,11,"#c1f2fb")),phase)+
   (dark(phase)?at(612,150,rect(46,36,11,11,lit))+rect(650,218,40,5,lit,3,see(.4)):"")+
   `<g class="anim-drift">${fish(430,300,.8,shade('fill="#0e7fa3"',phase).slice(6,13))}${fish(610,330,1,shade('fill="#0e7fa3"',phase).slice(6,13))}</g>`+
   shade(
    // The dock, a tackle box and a bucket that fills up.
    path("M0 288H306L330 318H0Z",wood)+repeat(9,i=>line(`M${i*36} 288L${i*39} 318`,"#a45620",2))+rect(0,318,330,10,"#985221")+repeat(3,i=>rect(70+i*112,326,14,34,"#804216",3))+(winter?path("M0 288Q90 281 180 286T306 288L309 292H0Z",snow):"")+
    at(22,262,rect(0,14,58,30,"#1c67d1",5)+rect(-3,8,64,12,"#3e44aa",4)+line("M20 8V2H38V8",ink,4)+rect(24,18,12,7,gold,2)),phase);
  const bucket=at(238,264,repeat(Math.min(4,caught),i=>at(9+i*11,-3-(i%2)*7,path("M0 16L-6 -8L4 -3L14 -8L8 12Z",["#6eac47","#f29d1a","#5a8edd"][i%3])))+path("M0 8H52L46 46H6Z","#83b5d5")+oval(26,8,26,6,caught?"#2cb6da":"#5d94ad")+line("M0 8Q26 -20 52 8","#4f839e",3));
  const front=shade(bucket+(winter?"":at(656,276,repeat(6,i=>line(`M${i*11} 84Q${i*11-4} 40 ${i*11+(i%2?9:-7)} ${(i*13)%24}`,reeds,4))+repeat(3,i=>oval(8+i*22,20+(i%2)*12,4.5,13,"#844404")))),phase)+
   (cast?`<g class="lake-float">${circle(fx,fy,6.5,"#dd3d28")+path(`M${fx-6.5} ${fy}A6.5 6.5 0 0 1 ${fx+6.5} ${fy}Z`,"#ffffff")}</g><g class="anim-ripple" style="transform-origin:${fx}px ${fy+4}px">${oval(fx,fy+4,20,5,"none",' stroke="#e2f8ff" stroke-width="2.5"')}</g>`+oval(fx,fy+4,34,8,"none",' stroke="#e2f8ff" stroke-width="1.6" opacity=".55"'):"");
  return {back,front};
 }

 // ---- Mini golf ----
 /** A picture for tiles and scenes. The course someone plays on is in ui-golf.js. */
 function golf(state,phase,season){
  const winter=season==="winter", grass=winter?["#ceedff","#eef4f8"]:season==="fall"?["#9ba21e","#8b9916"]:["#48b760","#32a754"], hole={x:614,y:318}, ball={x:176,y:314};
  const back=view(phase,season)+shade(path("M0 214Q180 190 360 212T720 206V360H0Z",grass[0])+path("M0 262Q200 246 400 258T720 252V360H0Z",grass[1])+
   // A windmill behind the green, and a small bridge over a stream.
   at(376,84,path("M22 60H94L108 176H8Z","#fe6235")+path("M22 60H94L98 90H18Z",paper)+path("M14 62L58 22L102 62Z","#a12402")+rect(44,128,28,48,"#793a22",12)+rect(50,72,16,16,"#c1f2fb",8))+
   at(66,232,rect(0,0,92,14,"#6ac8e8",7)+path("M10 4Q46 -26 82 4L82 12Q46 -14 10 12Z",wood))+
   repeat(5,i=>circle(618+i*20,250-(i%2)*8,15,winter?"#96bfb0":["#0e8535","#10a239"][i%2]))+
   // The green with a brick edge.
   rect(120,286,556,60,"#b93c1b",26)+repeat(15,i=>rect(138+i*36,286,3,60,"#9f3015"))+rect(132,294,532,44,"#07a257",20)+rect(132,294,532,12,"#ffffff",20,see(.1))+
   oval(hole.x,320,13,6,"#103527"),phase)+
   `<g class="anim-spin" style="transform-origin:434px 158px">${repeat(4,i=>`<g transform="rotate(${i*90+20} 434 158)">${shade(rect(431,82,6,76,"#793a22")+rect(437,86,20,56,paper,2)+line("M437 104H457M437 122H457","#d5b16c",2),phase)}</g>`)}${circle(434,158,8,shade('fill="#793a22"',phase).slice(6,13))}</g>`;
  const front=shade(rect(hole.x-2,238,4,82,"#e9eef2")+path(`M${hole.x+2} 240L${hole.x+44} 253L${hole.x+2} 268Z`,"#dd3d28"),phase);
  return {back,front:circle(ball.x,ball.y,7,"#ffffff")+circle(ball.x-2,ball.y-2,1.4,"#b1dbee")+circle(ball.x+2.4,ball.y+1,1.4,"#b1dbee")+front};
 }

 // ---- The music room ----
 const tones={C:["#ea493e",92],D:["#f68a1a",84],E:["#f0b712",76],G:["#15b46f",60],A:["#148ef0",52]};
 /** The music room, with `notes` drawn as music notes. */
 function music({notes=[]},phase,season){
  const back=room("#4a3e8b","#382d6f","#a7663d","#8f542f")+
   repeat(4,i=>repeat(3,j=>rect(22+i*40,26+j*40,34,34,(i+j)%2?"#5d4eac":"#6a5abf",4)))+windowAt(526,30,phase,season)+
   // A screen with the melody you are making, on five lines.
   rect(214,20,284,130,ink,10)+rect(222,28,268,114,"#fffdf4",6)+repeat(5,i=>rect(234,52+i*16,244,2,"#85b4d6"))+
   repeat(Math.min(16,notes.length),i=>{ const [color,y]=tones[notes[notes.length>16?i+notes.length-16:i]]||tones.C, x=246+i*14.6; return `<ellipse cx="${x}" cy="${y+16}" rx="7" ry="5.4" fill="${color}" transform="rotate(-18 ${x} ${y+16})"/>`+rect(x+5,y-14,2.2,29,color); })+
   // Speaker, guitar on a stand and a drum kit.
   at(26,158,rect(0,0,74,134,"#231f34",6)+circle(37,36,17,"#4b445f")+circle(37,36,7,"#786f96")+circle(37,90,27,"#4b445f")+circle(37,90,11,"#786f96"))+
   at(128,136,path("M18 154L34 116M56 154L40 116","#000000")+line("M14 158L36 120L58 158","#373f74",5)+rect(32,-18,9,74,"#793a22",2)+rect(28,-34,17,20,"#522814",4)+path("M36 44Q8 40 12 68Q20 78 10 92Q-2 126 36 130Q74 126 62 92Q52 78 60 68Q64 40 36 44Z","#e57015")+circle(36,82,11,"#522814")+rect(24,108,24,5,"#522814",2)+line("M33 -14V108M36 -14V108M40 -14V108","#fde5b0",1))+
   at(560,186,oval(76,104,92,12,"#000000",see(.16))+line("M22 104V26M132 100V20","#789cc2",4)+oval(18,24,36,7,"#efba16")+oval(136,18,34,7,"#efba16")+circle(78,68,38,"#da3927")+circle(78,68,31,"#fffaf0")+circle(78,68,8,"#da3927")+rect(26,36,42,28,"#da3927",4)+oval(47,36,21,7,"#fffaf0")+rect(90,36,42,28,"#da3927",4)+oval(111,36,21,7,"#fffaf0"));
  // The keyboard stands in front of the players.
  const front=at(250,232,line("M44 110L176 34M176 110L44 34","#373f74",7)+rect(0,0,220,40,"#272d60",7)+rect(8,14,204,22,"#fffdf4",2)+repeat(14,i=>rect(8+i*14.6,14,1.4,22,"#85b4d6"))+repeat(14,i=>i%7===2||i%7===6?"":rect(17.5+i*14.6,14,8,13,"#191d4e",1))+circle(18,7,2.4,"#15b46f")+rect(30,4,38,6,"#5fd6f1",2));
  return {back,front};
 }

 // ---- The gallery ----
 const sample=[
  rect(0,0,120,84,"#b4ecff")+circle(92,20,10,"#ffd98a")+path("M0 62L34 24L62 54L86 34L120 66V84H0Z","#349688")+rect(0,70,120,14,"#117f69"),
  rect(0,0,120,84,"#ffe1b4")+circle(44,40,25,"#da3927")+rect(56,22,44,44,"#045da8",0,see(.85))+path("M20 74L60 12L74 74Z","#f8c11f",see(.85)),
  rect(0,0,120,84,"#eddcfe")+path("M48 80Q40 52 60 50Q80 52 72 80Z","#5a8edd")+line("M60 52V26M60 52Q46 40 42 28M60 52Q74 40 80 30","#319029",3)+circle(60,22,9,"#ea493e")+circle(40,25,8,"#f8c11f")+circle(82,26,8,"#bb80ff"),
  rect(0,0,120,84,"#383f96")+circle(90,22,10,"#f9efc6")+repeat(9,i=>circle(10+i*12,10+(i*17)%28,1.6,"#ffffff"))+path("M0 60Q30 46 60 58T120 54V84H0Z","#242a67")+rect(22,44,14,22,"#f8c11f")+rect(48,38,14,26,"#f29d1a")
 ];
 /** state: {art: [{w, h, svg}]}. Your four newest pictures and mosaics hang on the wall. */
 function gallery({art=[]}){
  const mine=art.slice(-4), x=i=>30+i*172;
  const back=rect(0,0,720,250,"#f3efe7")+rect(0,236,720,14,"#e0ceb0")+rect(0,250,720,110,"#d99241")+repeat(9,i=>line(`M${i*100-30} 250L${i*140-170} 360`,"#bf7926",2))+line("M0 284H720M0 322H720","#bf7926",2)+
   rect(0,0,720,12,"#414a80")+
   /** Four pictures on the gallery wall, each lit from above, with the player's own art where there is some. */
   repeat(4,i=>path(`M${x(i)+58} 20L${x(i)-14} 150H${x(i)+158}L${x(i)+86} 20Z`,"#fff3cf",see(.4))+rect(x(i)+62,10,20,14,"#252b5e",3)+
    rect(x(i),42,144,108,"#774622",3)+rect(x(i)+6,48,132,96,"#fffdf7")+at(x(i)+12,54,mine[i]?`<svg width="120" height="84" viewBox="0 0 ${mine[i].w} ${mine[i].h}" preserveAspectRatio="xMidYMid slice">${mine[i].svg}</svg>`:sample[i])+rect(x(i)+52,160,40,14,"#ffffff",2)+rect(x(i)+58,165,28,3,"#85b4d6"));
  const front=at(500,276,rect(0,0,170,16,"#985221",6)+rect(14,14,12,38,"#793a22",2)+rect(144,14,12,38,"#793a22",2))+at(28,236,rect(0,30,58,60,"#e0d1b4",4)+rect(-4,24,66,10,"#f5e8ce",2)+path("M14 24Q8 -4 28 -6Q50 -4 44 24Z",teal)+oval(28,-6,12,4,"#034b49"));
  return {back,front};
 }

 // ---- The wardrobe ----
 const shirt=(x,color,i)=>at(x,58,line("M24 -10V-2M6 10L24 -2L42 10","#789cc2",3)+path("M10 8L-6 22L4 38L12 32V84H36V32L44 38L54 22L38 8Q24 22 10 8Z",color)+(i%2?rect(12,48,24,6,"#ffffff",0,see(.5)):line("M24 24V82","#ffffff",2,see(.4))));
 /** The wardrobe, with the outfits in the colors chosen. */
 function wardrobe({outfits=["#036f63","#2457ab","#933773","#995e00"]},phase,season){
  const back=room("#eddbfc","#d1b6e9","#dfa96e","#c98e4c")+windowAt(526,38,phase,season)+
   rect(20,24,266,222,"#ba6d1f",6)+rect(30,34,246,202,"#89501f",3)+rect(30,48,246,7,"#c4e0f8",3)+outfits.map((c,i)=>shirt(44+i*58,c,i)).join("")+rect(30,170,246,8,"#ba6d1f")+
   // Folded clothes, shoes, a hat and a bag.
   at(40,184,rect(0,18,62,10,"#fd6035",4)+rect(2,8,58,10,"#f7c20d",4)+rect(4,-2,54,10,"#35abdb",4)+rect(0,28,62,16,"#5470a6",4))+at(118,196,path("M0 30Q0 12 18 14L30 24H44V34H0Z","#da3927")+rect(0,32,46,5,"#fffaf0")+path("M52 30Q52 12 70 14L82 24H96V34H52Z","#da3927")+rect(52,32,46,5,"#fffaf0"))+at(226,186,path("M4 18H40L36 50H8Z","#b04b04")+line("M12 18Q12 0 22 0T32 18","#873803",4))+
   oval(372,322,176,24,"#c09be6")+oval(372,322,150,18,"#d3b4f2");
  const front=at(640,190,rect(12,30,8,110,"#985221")+oval(16,142,26,7,"#793a22")+path("M-10 34L2 -8H30L42 34Z",dark(phase)?"#fee3a5":"#ffe5af"));
  return {back:back+rect(443,49,84,244,"#d9930f",12)+rect(452,58,66,226,"#c6efff",6),front,mirror:{x:452,y:58,w:66,h:226}};
 }
 const mirrorShine=({x,y,w,h})=>path(`M${x+8} ${y+h-12}L${x+w-14} ${y+10}H${x+w-4}L${x+22} ${y+h-12}Z`,"#ffffff",see(.28));

 // ---- The pet room ----
 const nap=line("M0 0H13L0 15H13M20 -20H30L20 -8H30","#5d4eac",3.4);
 /** state: {animals: [{art, x, y, size}], action}. The art comes from pet-care.js. */
 function pets({animals=[],action=null,bed=null},phase,season){
  // Where the middle of the bed is. A pet that has its own place has a blanket there, too (797).
  const [bx,by]=bed||[624,320];
  const back=room("#caf0df","#a0d8c0","#eabc7a","#d4a159")+windowAt(286,34,phase,season)+
   // Cat tree, shelf of supplies, food and water bowls.
   at(30,70,rect(56,20,20,220,"#d9a256",4)+repeat(12,i=>line(`M57 ${34+i*17}L75 ${28+i*17}`,"#bb812e",2))+rect(6,0,120,22,"#75bea5",9)+rect(24,96,104,18,"#75bea5",9)+rect(0,170,70,66,"#75bea5",10)+circle(35,206,20,"#4d8672")+rect(-8,232,150,16,"#5fa991",6)+line("M112 114V150","#4f839e",2)+circle(112,156,7,"#ea493e"))+
   at(536,48,rect(0,70,160,10,wood,2)+rect(0,140,160,10,wood,2)+rect(12,24,34,46,"#fd6035",4)+rect(18,34,22,14,paper,2)+rect(54,34,30,36,"#35abdb",4)+circle(112,52,18,"#f8c11f")+circle(112,52,7,"#caf0df")+rect(14,104,50,36,"#bb80ff",4)+line("M92 138L128 106","#ea493e",7)+circle(130,104,6,"#fffaf0"))+
   oval(470,322,206,30,"#fd8564")+oval(470,322,176,23,"#ffad93")+
   at(bx-64,by-44,oval(64,44,78,24,"#6a5abf")+oval(64,36,66,17,"#d3b4f2")+(bed?path("M14 32Q64 12 114 32L122 50Q64 74 6 50Z","#ffcf4a")+line("M30 27L23 56M64 22V63M98 27L105 56","#d9541e",4):""));
  const front=at(196,318,path("M0 0H56L48 22H8Z","#148ef0")+oval(28,0,28,6,"#985221"))+at(262,322,path("M0 0H50L43 20H7Z","#ea493e")+oval(25,0,25,5,"#52ddfe"));
  const things={play:circle(556,316,15,"#ea493e")+line("M544 308Q556 316 545 326M568 308Q556 316 567 326","#fffaf0",2.4),brush:"",rest:at(bx+40,by-104,nap)}[action]||"";
  return {back,front:animals.map(a=>`<g class="${action==="play"?"anim-hop":""}">${at(a.x,a.y,a.art,a.size||1.5)}</g>`).join("")+things+front};
 }
 /** Where one chosen pet sits, or where the three visitors wait. */
 const petSpot=(action,[x,y]=[624,320])=>action==="rest"?{x,y:y-48}:{x:470,y:268};
 const visitors={cat:{x:104,y:134,size:.86},dog:{x:464,y:268,size:1.35},rabbit:{x:624,y:276,size:1.1}};

 // ---- The art studio ----
 function studio(state,phase,season){
  const back=room("#fce9c8","#e6cb9b","#d99f62","#c18442")+windowAt(30,36,phase,season)+
   at(540,40,rect(0,56,160,9,wood,2)+rect(0,126,160,9,wood,2)+repeat(6,i=>rect(6+i*25,26,19,30,Object.values(paints)[i],3)+rect(6+i*25,20,19,8,"#789cc2",2))+repeat(3,i=>at(14+i*52,92,rect(0,10,28,24,["#35abdb","#fd6035","#75bea5"][i],4)+line("M8 10V-8M14 10V-14M20 10V-6",wood,3)+circle(8,-10,3,"#da3927")+circle(14,-16,3,teal)+circle(20,-8,3,"#f8c11f"))))+
   at(232,30,rect(0,0,80,58,"#774622",2)+at(5,5,sample[1],.583))+at(232,104,rect(0,0,80,58,"#774622",2)+at(5,5,sample[2],.583))+
   // The easel, with an empty page.
   line("M470 60L412 332M502 60L560 332M486 60V300","#ab5827",9)+rect(388,72,196,146,"#774622",3)+rect(394,78,184,134,paints.cream)+rect(396,218,180,12,"#ab5827",3);
  const front=at(610,268,rect(0,18,84,10,wood,3)+rect(8,28,8,56,"#985221")+rect(68,28,8,56,"#985221")+path("M10 14Q6 -2 30 -2Q58 0 52 12Q44 18 34 12Q22 20 10 14Z",paper)+circle(20,6,3.4,"#da3927")+circle(31,3,3.4,"#045da8")+circle(42,6,3.4,"#f8c11f")+rect(62,-6,14,24,"#52ddfe",3));
  return {back,front};
 }

 // ---- Bowling ----
 /** Ten pins in a real rack: pin 0 in front, then rows of two, three and four behind it. */
 const pinSpots=[[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-3,3],[-1,3],[1,3],[3,3]].map(([side,row])=>({x:470+side*(21-row*1.6),y:166-row*12,s:.62-row*.045}));
 const pin='<path d="M13 4Q5 15 13 24L8 48Q1 68 18 68Q35 68 28 48L23 24Q31 15 23 4Z" fill="#fffaf0" stroke="#789cc2" stroke-width="1.6"/><path d="M12 23H24M11 29H25" stroke="#dd3d28" stroke-width="4"/><path d="M23 26L28 48Q35 68 20 68Q27 50 21 26Z" fill="#1b2150" opacity=".12"/>';
 /** A picture for tiles. The lane someone plays on is in ui-bowling.js. */
 function alley(){
  const lanes=(x,w)=>path(`M${x-w*.32} 150H${x+w*.32}L${x+w} 360H${x-w}Z`,"#feaf3e")+repeat(5,i=>line(`M${x-w*.32+(i+1)*w*.107} 150L${x-w+(i+1)*w/3} 360`,"#e7930b",1.6))+path(`M${x-w*.32-7} 150H${x-w*.32}L${x-w} 360H${x-w-24}Z`,"#332d5a")+path(`M${x+w*.32} 150H${x+w*.32+7}L${x+w+24} 360H${x+w}Z`,"#332d5a");
  const back=rect(0,0,720,360,"#2b215f")+rect(0,0,720,152,"#3b2a86")+repeat(20,i=>circle((i*83+20)%720,14+(i*37)%66,i%3?1.8:3,["#fed65d","#5fd6f1","#fe6b9a"][i%3]))+
   rect(256,86,440,70,"#171037",6)+rect(256,60,440,30,"#ea493e",6)+at(470,75,repeat(5,i=>circle(-120+i*60,0,6,i%2?"#fffaf0":"#fed65d")))+rect(0,150,720,210,"#734f34")+rect(0,150,720,8,"#171037")+
   lanes(208,104)+lanes(470,130)+lanes(716,104)+
   repeat(5,i=>path(`M${470-36+i*18} 250l5 -12 5 12Z`,"#b93c1b"))+repeat(6,i=>at(196+(i%3)*13-12,122-Math.floor(i/3)*7,pin,.36));
  const front=at(24,262,rect(0,34,112,20,"#5d4eac",6)+rect(12,54,10,44,"#332d5a")+rect(90,54,10,44,"#332d5a")+repeat(3,i=>circle(20+i*36,22,17,["#1c67d1","#ea493e","#15b46f"][i])+circle(15+i*36,15,3,"#ffffff",see(.5))));
  const pins=pinSpots.map(s=>`<svg x="${(s.x-18*s.s).toFixed(1)}" y="${(s.y-68*s.s).toFixed(1)}" width="${(36*s.s).toFixed(1)}" height="${(72*s.s).toFixed(1)}" viewBox="0 0 36 72">${pin}</svg>`).reverse().join("");
  return {back:back+pins,front};
 }

 // ---- Town events ----
 const bunting=repeat(2,row=>line(`M-6 ${26+row*30}Q180 ${76+row*34} 360 ${40+row*30}T726 ${26+row*30}`,"#373f74",2.5)+repeat(17,i=>{ const t=(i+.5)/17, x=t*732-6, half=t<.5?t*2:(t-.5)*2, y=26+row*30+Math.sin(half*Math.PI)*(t<.5?26:-4)+(t<.5?half*14:(1-half)*14); return path(`M${x-11} ${y}H${x+11}L${x} ${y+24}Z`,["#ea493e","#f8c11f","#148ef0","#15b46f","#bb80ff"][(i+row)%5]); }));
 const stage=at(180,286,path("M0 0H400L424 26H-24Z","#b93c1b")+rect(-24,26,448,24,"#8a2a10")+repeat(11,i=>circle(-8+i*41,38,4.5,"#fee7aa")))+at(140,180,rect(0,0,46,106,"#231f34",5)+circle(23,28,13,"#4b445f")+circle(23,72,18,"#4b445f"))+at(576,180,rect(0,0,46,106,"#231f34",5)+circle(23,28,13,"#4b445f")+circle(23,72,18,"#4b445f"));

 /** state: {event}. The square with bunting; music adds a stage. The garden gathering is in the garden. */
 function square({event=null},phase,season){
  return {back:outdoor.draw(event==="garden"?"garden":"street",phase,season)+(event==="music"?stage:"")+bunting,front:""};
 }
 const scenes={lake,golf,music,gallery,wardrobe,pets,studio,alley,square};
 /**
  * Where people stand, as [x, y, size], for a number of people. Places that are not listed use the usual spots.
  */
 function spots(kind,count=1,{event}={}){
  if(kind==="square"&&event==="music") return [[258,72],[346,72],[60,126]];
  return {lake:[[156,92],[60,94]],golf:[[88,98],[258,60]],music:count>1?[[262,84],[376,84]]:[[318,84]],wardrobe:[[318,62,.4]],pets:[[290,104],[196,104]],studio:[[290,112],[196,112]],alley:[[300,108],[206,112]]}[kind]||null;
 }
 /**
  * @param {string} kind One of `kinds`.
  * @param {object} state What the activity knows, such as {cast: true} or {notes: ["C"]}.
  * @param {{phase:string,season:string}} when The hour and the season, for windows and outdoor scenes.
  */
 function draw(kind,state={},{phase="day",season="none"}={}){
  if(!Object.hasOwn(scenes,kind)) throw Error("Unknown hobby scene");
  return scenes[kind](state,phase,season);
 }
 return {draw,spots,kinds:Object.keys(scenes),petSpot,visitors,mirrorShine};
})();
if(typeof module==="object"&&module.exports) module.exports=hobbyArt;
