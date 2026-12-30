/** street-art.js — Signs and windows for the shops on the walking street. Pictures, not words, so each door reads without reading. places-outdoors.js draws the rest. */
const streetArt=(()=>{
  "use strict";
  const ink="#213951", wood="#b77954";
  const r=(x,y,w,h,c,q=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`;
  const p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  const l=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const o=(x,y,q,c)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${c}"/>`;
  const n=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join("");
  /** Signs sit between x 44 and 88, y 8 and 38. Windows sit between x 12 and 72, y 72 and 118. */
  const shops=Object.freeze({
    pharmacy:{sign:r(57,9,18,29,"#2f7d53",3)+r(51.5,14.5,29,18,"#2f7d53",3)+r(62.5,14,7,19,"#fff",1)+r(56.5,20,19,7,"#fff",1),goods:n(4,i=>r(16+i*14,92,10,24,["#ffffff","#d9574a","#4f8fbf","#f0c24f"][i],2)+r(17+i*14,86,8,7,ink,1))},
    postoffice:{sign:r(48,11,36,25,"#ffffff",2)+l("M48 12L66 27L84 12M48 11H84V36H48Z","#2f6fb0",2.6),goods:r(16,92,24,24,"#cb9061",2)+r(26,92,4,24,"#e3b98c")+r(46,84,20,32,"#2f6fb0",3)+r(49,90,14,4,ink,1)},
    store:{sign:o(60,24,10,"#c9503f")+o(69,24,10,"#c9503f")+l("M65 15Q65 9 70 7",ink,2.5),goods:n(8,i=>o(20+(i%4)*14,110-Math.floor(i/4)*9,6,["#c9503f","#e8963a","#6fa35a"][i%3]))+r(13,114,56,5,wood)},
    bankbranch:{sign:p("M47 20L66 9L85 20Z",ink)+n(4,i=>r(51+i*8.6,22,4.6,10,ink))+r(47,33,38,4,ink),goods:r(18,80,48,36,"#5d7196",3)+o(42,98,11,"#dfe6ee")+l("M42 90V98L48 102",ink,2.5)},
    restaurant:{sign:l("M55 10V36M50 10V18Q50 23 55 23Q60 23 60 18V10",ink,2.8)+l("M75 36V10Q82 14 80 25H75",ink,2.8),goods:r(14,104,56,4,wood)+o(28,99,8,"#ffffff")+o(56,99,8,"#ffffff")+r(40,88,4,16,"#c9503f")+o(42,86,3,"#ffd65a")},
    thrift:{sign:l("M66 17Q66 10 71 11Q74 13 70 17L86 31H46L66 17","#a8452f",3),goods:n(4,i=>p(`M${17+i*14} 82L${22+i*14} 78L${28+i*14} 82L${30+i*14} ${106+(i%2)*8}H${15+i*14}Z`,["#4f7fa8","#c9503f","#e0a434","#4f8a49"][i]))+l("M14 78H70",ink,2.4)},
    communitycenter:{sign:n(3,i=>o(54+i*12,17,5.4,["#c9503f","#3d6cb3","#4f8a49"][i])+p(`M${46.5+i*12} 37Q${46.5+i*12} 24 ${54+i*12} 24Q${61.5+i*12} 24 ${61.5+i*12} 37Z`,["#c9503f","#3d6cb3","#4f8a49"][i])),goods:r(18,80,48,32,"#fff6df",2)+n(6,i=>r(22+(i%3)*15,84+Math.floor(i/3)*14,11,10,["#7fb38a","#e9c14d","#8fbcd0"][i%3],1))},
    gym:{sign:l("M56 23H76",ink,4)+r(47,14,5,19,ink,1.5)+r(53,11,5,25,ink,1.5)+r(74,11,5,25,ink,1.5)+r(80,14,5,19,ink,1.5),goods:r(18,108,48,5,ink,2)+l("M26 108L34 82H48",ink,4)+r(46,78,16,6,"#c9503f",2)},
    theater:{sign:r(48,12,36,23,ink,3)+n(4,i=>r(51+i*8.4,14.5,4.6,4,"#fff6df",1)+r(51+i*8.4,28.5,4.6,4,"#fff6df",1))+p("M62 19.5L72 24L62 28.5Z","#ffd34d"),goods:r(18,78,22,34,"#6a4c93",2)+r(46,78,22,34,"#c9503f",2)+o(29,92,6,"#ffd34d")+p("M57 86L63 100H51Z","#fff6df")},
    idoffice:{sign:r(47,11,38,25,"#dfe9f3",3)+o(57,21,4.4,"#8a5a3c")+p("M50 33Q50 26 57 26Q64 26 64 33Z","#3d6cb3")+r(68,17,13,3.4,ink,1)+r(68,24,13,3.4,"#8fa0aa",1),goods:r(16,96,54,20,"#5d7196",2)+r(32,80,22,16,"#dfe6ee",2)},
    apartmentoffice:{sign:`<circle cx="56" cy="23" r="8" fill="none" stroke="#a4513c" stroke-width="5"/>`+l("M64 23H84M76 23V31M83 23V30","#a4513c",4.4),goods:n(6,i=>r(18+(i%3)*17,80+Math.floor(i/3)*18,12,13,"#c98a5a",1)+r(21+(i%3)*17,83+Math.floor(i/3)*18,6,6,"#ffd98a",1))},
    urgentcare:{sign:r(60,9,12,29,"#c9302c",2)+r(51.5,17.5,29,12,"#c9302c",2),goods:r(14,100,24,14,"#4f8fbf",4)+r(46,100,24,14,"#4f8fbf",4)+r(34,78,16,14,"#ffffff",2)+r(40,80,4,10,"#c9302c")+r(37,83,10,4,"#c9302c")},
    rides:{sign:p("M46 33V18Q46 13 52 13H72L86 23V33Z","#2f6fb0")+r(51,17,10,8,"#ffffff",1)+r(64,17,9,8,"#ffffff",1)+o(56,34,4.6,ink)+o(77,34,4.6,ink),goods:r(16,84,30,30,"#ffffff",2)+n(3,i=>r(20,89+i*8,22,3,"#8fa0aa"))+r(52,88,14,26,"#c9503f",3)},
    station:{sign:r(50,10,32,24,"#2f6f8f",6)+r(54,14,11,8,"#ffffff",1)+r(67,14,11,8,"#ffffff",1)+o(56,29,2.4,"#ffd98a")+o(76,29,2.4,"#ffd98a")+l("M54 38L58 34M78 38L74 34",ink,2.4),goods:r(16,78,52,28,ink,2)+n(3,i=>r(20,82+i*8,18,4,"#ffd98a",1)+r(42,82+i*8,22,4,"#9fe0b0",1))}
  });
  /** What to pass to outdoorArt for one block: its own kinds by number, and these by picture. */
  const block=ids=>ids.map(id=>shops[id]||outdoorArt.shopKinds[id]);
  /** The picture on one door's sign, between x 44 and 88 and y 6 and 40. */
  const sign=id=>shops[id]?.sign||outdoorArt.signs[outdoorArt.shopKinds[id]];
  /** A flag on the roof of the door someone marked, so it can be seen from down the street. */
  const flag=l("M0 40V0",ink,4)+p("M2 0L40 9L2 21Z","#ffd34d")+l("M2 0L40 9L2 21",ink,2);
  /** The sidewalk is closed: a striped board and two cones. */
  const barrier=r(-34,0,68,18,"#ffffff",3)+n(4,i=>p(`M${-30+i*17} 18L${-22+i*17} 0H${-13+i*17}L${-21+i*17} 18Z`,"#d9772b"))+r(-28,18,6,34,ink)+r(22,18,6,34,ink)+l("M-34 0H34V18H-34Z",ink,2.4)+
    n(2,i=>`<g transform="translate(${i?52:-52} 22)">${p("M-5 0H5L12 26H-12Z","#d9772b")+r(-8,10,16,6,"#ffffff")+r(-16,26,32,5,ink,2)}</g>`);
  return {shops,block,sign,flag,barrier};
})();
if(typeof module==="object"&&module.exports) module.exports=streetArt;
