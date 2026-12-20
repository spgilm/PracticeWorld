/** Shared original environments. No IDs, remote images or player text in SVG markup. */
const placeArt=(()=>{
 "use strict";
 const aliases={
  town:"street",community:"street",outdoor:"park",picnic:"park",concert:"street",travel:"bus",transit:"bus",
  apartment:"home",residence:"home",daily:"home",living:"home",quiet:"home",entry:"home",
  "cafe-interior":"cafe",sandwich:"kitchen",fruit:"kitchen",checkout:"store",market:"store",
  shopping:"store",stock:"warehouse",work:"warehouse",school:"classroom",gallery:"library",
  atm:"bank",teller:"bank",doctor:"clinic",health:"clinic",appointment:"clinic"
 };
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
 const rect=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
 const path=(d,color)=>`<path d="${d}" fill="${color}"/>`;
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
  return path("M34 68Q-9 42 5 12Q37 27 33 58Q17 8 41 0Q55 24 37 58Q45 20 71 26Q70 56 34 68",teal)+
   path("M34 63Q0 65 0 38Q23 36 34 63Q57 37 72 48Q56 69 34 63","#569682")+
   path("M10 63H60L53 112H17Z","#cd734b")+path("M34 63H60L53 112H40Z","#a05342");
 }
 function shelf(boxes){
  return rect(0,0,188,210,ink,3)+repeat(3,row=>at(9,10+row*64,
   rect(0,0,170,55,"#344c60")+(boxes?repeat(3,j=>at(j*57,9,rect(0,0,51,46,"#cb9061")+rect(21,0,10,19,paper)+rect(5,29,21,10,"#f9d9ab")+rect(43,0,8,46,"#a76d4d"))):
    repeat(12,j=>{const h=29+(j*13+row*7)%22;return rect(j*14,55-h,12,h,covers[(j+row)%5])+rect(j*14+2,46,8,3,paper);}))+
   rect(-6,55,182,7,wood)));
 }
 function outside(kind){
  let art=skyline()+rect(0,210,720,150,"#8fae9c");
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
 function inside(kind){
  const base=rect(0,0,720,360,"#ede3d1")+rect(0,213,720,28,"#74999a")+rect(0,240,720,120,"#c8b194")+
   path("M0 252H720V273H0ZM0 322H720V325H0ZM166 240H170L87 360H80ZM550 240H554L640 360H633Z","#b59b80")+
   path("M0 0H720V22H0ZM0 0L132 242H0Z","#283b5114");
  const window=at(42,38,windowView());
  const counter=rect(340,166,369,95,teal)+rect(331,157,387,14,wood,3)+repeat(9,i=>rect(349+40*i,174,4,83,"#175858"));
  const desk=rect(368,137,140,13,wood)+rect(382,150,110,12,ink);
  switch(kind){
   case "warehouse":case "store":case "library":
    return base+at(24,34,shelf(kind!=="library"))+at(509,34,shelf(kind!=="library"))+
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
   default:
    return base+window+rect(381,149,288,100,teal,18)+rect(360,192,330,83,"#24605e",18)+rect(402,184,245,51,"#57928b",10)+
     path("M415 164L466 154L477 205L426 212Z",gold)+at(25,157,plant())+rect(426,42,126,84,ink)+
     rect(434,50,110,68,paper)+path("M434 118L469 76L490 99L511 68L544 118Z","#759999");
  }
 }
 const cache=new Map();
 function draw(setting,cls="avatar-backdrop"){
  const kind=Object.hasOwn(aliases,setting)?aliases[setting]:setting;
  if(!cache.has(kind)){
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
   svg.setAttribute("viewBox","0 0 720 360");svg.setAttribute("preserveAspectRatio","xMidYMid slice");
   svg.setAttribute("aria-hidden","true");svg.dataset.setting=kind;
   svg.innerHTML=["street","park","bus"].includes(kind)?outside(kind):inside(kind);
   cache.set(kind,svg);
  }
  const copy=cache.get(kind).cloneNode(true);copy.classList.add(cls);return copy;
 }
 return {draw};
})();
