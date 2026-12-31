/** Every step of every trip: big enough for a finger, inside the picture, and no label on top of another. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const D=require("../scripts/draw-steps.js"), loader=require("../src/loader.js");

test("a fresh visit to Start my shift loads the break room before the activity",()=>{
  const order=loader.order("firstShift");
  assert.ok(order.includes("townArt"));
  assert.ok(order.indexOf("townArt")<order.indexOf("firstShift"));
});

for(const name of Object.keys(D.TRIPS)) test(name+": nothing is too small, cut off or covered",()=>{
  assert.ok(loader.lazy[name],name+" is a group in src/loader.js");
  // A walker or a guide dog takes room beside the player, and no one may stand on it (885).
  for(const mobility of [undefined,"wheelchair","power-chair","walker","guide-dog"]){
    const steps=D.walk(name,mobility);
    assert.ok(steps.length>5);
    steps.forEach((step,i)=>{
      const where=name+", step "+(i+1)+" ("+step.words+")";
      assert.ok(step.targets.length,where+" has something to press");
      assert.equal(new Set(step.targets.map(t=>t.id)).size,step.targets.length,where);
      assert.deepEqual(D.problems(step),[],where);
      assert.doesNotMatch(step.art,/undefined|NaN/,where);
    });
  }
});

test("a room that loads with the town is noticed when its trip doesn’t ask for it",()=>{
  assert.match(D.lateRoom("haircut","breakroom"),/Add "townArt"/);
  assert.equal(D.lateRoom("firstShift","breakroom"),""); assert.equal(D.lateRoom("haircut","salon"),"");
});

test("a small area, a cut label and two labels in one place are noticed",()=>{
  const step={targets:[{id:"a",name:"A",tag:"A",x:0,y:0,w:90,h:200},{id:"b",name:"B",tag:"B",x:40,y:50,w:200,h:100,tx:60,ty:100},{id:"c",name:"C",tag:"C",x:600,y:340,w:140,h:96,ty:420}]};
  const found=D.problems(step).join("\n");
  for(const part of ["too small","overlap","outside","cut off"]) assert.match(found,new RegExp(part));
});

test("an area right at the side of the picture is noticed, and one with a little room is fine",()=>{
  /** What is wrong with a label at this place. */
  const at=x=>D.problems({targets:[{id:"a",name:"Open",tag:"Open",x,y:300,w:200,h:120}]}).join(" ");
  assert.match(at(519),/touches the edge/); assert.match(at(1),/touches the edge/); assert.equal(at(514),""); assert.equal(at(6),"");
});
test("a missing player, ambiguous taps and a wide word squeezed into a narrow label get flagged",()=>{
  const edge={x:6,y:25,w:108,h:110,tag:"Home",name:"Home"};
  const other={...edge,x:110,tag:"1",name:"First"};
  const found=D.problems({art:"<g/>",targets:[edge,other]}).join(" ");
  assert.match(found,/player is missing/);
  assert.match(found,/too long/);
  assert.match(found,/touch areas.*overlap/);
});
test("the sheet reaches the fourth crossing, an early elevator exit and on-time and missed bus stops",()=>{
  /** All the words of a trip. */
  const lines=name=>D.walk(name).map(s=>s.words).join(" ");
  assert.match(lines("crossStreet"),/This is practice/);
  assert.match(lines("elevator"),/You’re on floor 2\. The library is on floor 3/);
  assert.match(lines("rideBus"),/You got off at Grocery Store/);
  assert.match(lines("rideBus"),/You got off at Job Center/);
});

test("Words I can use follows the scene and stays separate from the actions",()=>{
  for (const trip of Object.keys(D.TRIPS)){
    const steps=D.walk(trip,"power-chair");
    assert.ok(steps.some(s=>s.message),trip);
    for(const {message,targets} of steps){
      assert.equal(typeof message,"string");
      assert.ok(message.length<=90);
      assert.doesNotMatch(message,/undefined|\[object|NaN|@|\d{4}|PIN/);
      assert.ok(!targets.some(t=>t.name==="Words I can use"));
    }
  }
  /** The message to show at the step with these words. */
  const messageAt=(name,words)=>D.walk(name).find(s=>s.words.includes(words)).message;
  assert.match(messageAt("rideBus","your stop. It’s OK"),/Grocery Store stop/);
  assert.match(messageAt("payCheckout","Your receipt says"),/milk.*twice/);
  assert.equal(messageAt("checkIn","birthday"),"Can I write that down?");
  assert.match(messageAt("laundryTrip","won’t start"),/Washer 5/);
  assert.equal(messageAt("elevator","Practice calling"),"");
});

test("every round opens directly with the same instruction, choices and request as the full trip",()=>{
  const firstSteps={lostKeys:[1,5,11],poolDay:[1,5,10],powerOut:[1,5,9],flyKite:[1,6,10],karaoke:[1,6,11],otherHelper:[1,5,9],findGroup:[1,4,9],letMeTry:[1,5,9],brokenTalker:[1,6,10],interviewRide:[1,5,12,17],camping:[1,6,11],dogWalk:[1,5,9],fairDay:[1,4,10],shareScreen:[1,5,9,27,32,37],lostPhone:[1,6,11,30,37,40],shouldAnswer:[1,5,9,24,29],loudWork:[1,5,10,39,42],myRide:[1,6,10,23],planMeeting:[1,5,9,12,17],interviewDay:[1,5,10,13],myDoor:[1,5,8,22,25],crossStreet:[1,14,27,41],rideBus:[1,11,36],elevator:[1,8,14,27],payCheckout:[1,7,11,14,21],checkIn:[1,8,13,16,23,27,33],laundryTrip:[1,9,12,19],firstShift:[1,7,12,20,28],joinIn:[1,8,11],lendMoney:[1,4,7,12,15],strangeCall:[1,5,8],callWork:[1,5,8,16,19],orderCounter:[1,5,8,10,14],smokeAlarm:[1,3,6],haircut:[1,4,7,10]};
  /** Everything that a step asks, as one text to compare. */
  const prompt=({label,words,targets,message})=>JSON.stringify({label,words,targets,message});
  for(const [name,numbers] of Object.entries(firstSteps)){
    const full=D.walk(name,"wheelchair");
    numbers.forEach((n,i)=>{
      const [first]=D.walk(name,"wheelchair",i);
      assert.equal(prompt(first),prompt(full[n-1]),name+" round "+(i+1));
      assert.deepEqual(D.problems(first),[]);
    });
  }
});

test("the tail of a speech bubble stays short and is never a sliver",()=>{
  const {bubble}=require("../src/ui-hobby-play.js"), x=240,y=120,w=200;
  for(let toX=0;toX<=720;toX+=30) for(let toY=0;toY<=430;toY+=10){
    const tail=bubble("Sure.",x,y,w,toX,toY).match(/d="M([\d.-]+) ([\d.-]+)L([\d.-]+) ([\d.-]+)L([\d.-]+) ([\d.-]+)Z"/).slice(1).map(Number);
    const [ax,ay,tx,ty,bx,by]=tail, wide=Math.hypot(bx-ax,by-ay), high=Math.abs((bx-ax)*(ay-ty)-(ax-tx)*(by-ay))/wide;
    const at=toX+","+toY;
    assert.ok(high>=14&&high<=38,"the tail is "+high+" high for "+at);
    assert.ok(tx<x||tx>x+w||ty<y||ty>y+64,"the tail stays inside the bubble for "+at);
  }
});
test("someone who acts on a button must be there, and a bench can’t cross a seated player’s lap",()=>{
  D.walk("lostKeys");
  /** One answer with this label. */
  const button=tag=>[{id:"v",name:"Omar tells him",tag,x:20,y:300,w:200,h:120}];
  /** What is wrong when someone acts on a button. */
  const named=(tag,words)=>D.problems({art:'<g data-player="true"/>',words,targets:button(tag)}).join(" ");
  assert.match(named("Omar says","Andre asks to see your ID."),/names Omar/);
  assert.doesNotMatch(named("Omar says","Omar waits with you. Andre asks to see your ID."),/names Omar/);
  assert.doesNotMatch(named("Tell Omar","Andre asks to see your ID."),/names Omar/);
  const s=243/650, player=`<g data-player="true" transform="translate(${150-120*s} ${339-650*s}) scale(${s})"><rect x="0" y="0" width="9" height="9"/></g>`;
  const bench='<rect x="120" y="290" width="200" height="20" fill="#a3704a" rx="6"/>';
  /** What is wrong with something in front of a seated player. */
  const lap=(art,mobility="wheelchair",inFront,words="You sit on the bench.")=>D.problems({art,mobility,inFront,words,targets:[]}).join(" ");
  assert.match(lap(player+bench),/across the seated player/);
  assert.match(lap(player+bench,"power-chair"),/across the seated player/);
  assert.equal(lap(bench+player),"");
  assert.equal(lap(player+bench,"walking"),"");
  assert.equal(lap(player+bench.replace("fill=",'opacity=".3" fill=')),"");
  const allowed=[{words:/bench/,shape:'fill="#a3704a"'}];
  assert.equal(lap(player+bench,"wheelchair",allowed),"");
  assert.match(lap(player+bench,"wheelchair",allowed,"You wait by the door."),/across the seated player/);
  assert.match(lap(player+bench+bench.replace("#a3704a","#16344c"),"wheelchair",allowed),/across the seated player/);
  assert.equal(lap(player+'<svg x="300" y="20" width="200" height="120" viewBox="0 0 720 436">'+bench+"</svg>"),"");
});
test("only the Ferris wheel names a bar in front on purpose, and only for its own steps and shapes (900)",()=>{
  const named=Object.entries(D.TRIPS).filter(([,t])=>t.inFront);
  assert.deepEqual(named.map(([n])=>n),["fairDay"]);
  for(const {words,shape} of named[0][1].inFront){ assert.ok(words instanceof RegExp); assert.match(shape,/width=.*fill=/); }
});
test("someone quoted in the words must be drawn, unless they’re on the phone, at the door or on the way out (896)",()=>{
  D.walk("lostKeys");
  /** What is wrong with these words for this picture. */
  const said=(words,art='<g data-player="true"/>')=>D.problems({art,words,targets:[]}).join(" ");
  assert.match(said("“See you soon,” says Omar."),/Omar speaks here but isn’t in the picture/);
  assert.match(said("Omar says, “See you soon.”"),/Omar speaks here/);
  for(const away of ["“See you soon,” says Omar on the phone.","“See you soon,” says Omar through the door.","“See you soon,” says Omar on his way out.","You call Omar. “See you soon,” says Omar."]) assert.doesNotMatch(said(away),/speaks here/,away);
  assert.doesNotMatch(said("“See you soon,” says Omar.",'<g data-player="true"/><g><!--who:Omar--></g>'),/speaks here/);
  assert.doesNotMatch(said("Ray asks Omar for help. Then Taylor asks how it was."),/speaks here/);
});
test("a box over someone’s face is noticed, and glass, outlines and a driver inside a van are fine (897)",()=>{
  const s=230/650, lena=`<g transform="translate(${540-120*s} ${339-230}) scale(${s})"><!--who:Lena--><rect x="0" y="0" width="9" height="9"/></g>`;
  const note='<rect x="330" y="70" width="220" height="110" fill="#fffdf6" rx="10"/>';
  /** What is wrong with something in front of a face. */
  const faces=(art,words="At the desk.",coversFaces)=>D.problems({art:'<g data-player="true"/>'+art,words,coversFaces,targets:[]}).join(" ");
  assert.match(faces(lena+note),/covers the face of Lena/);
  assert.equal(faces(note+lena),"");
  assert.equal(faces(lena+note.replace('fill="#fffdf6"','fill="none" stroke="#000"')),"");
  assert.equal(faces(lena+note.replace("<rect",'<rect opacity=".3"')),"");
  assert.equal(faces('<g transform="translate(200 0)">'+lena+"</g>"+note),"");
  assert.equal(faces(lena+note,"A message pops up.",[/message pops up/]),"");
  // A group that only marks something for the picture views (891–894) doesn't move what it holds, so it hides nothing.
  for(const mark of ['<g data-keep="caller">','<g data-sign="Exit">','<g>']) assert.match(faces(lena+mark+note+"</g>"),/covers the face of Lena/,mark);
  assert.match(faces(`<g data-person="Lena"${lena.slice(2)}`+note),/covers the face of Lena/);
});
test("every symbol says what it means in a few words that fit beside it in the picture (891)",()=>{
  const meanings=new Set();
  for(const trip of Object.keys(D.TRIPS)) for(const s of D.walk(trip)) for(const m of s.art.matchAll(/data-symbol="([^"]*)"/g)) meanings.add(m[1]);
  assert.deepEqual([...meanings].sort(),["Card: meet at the big clock","Card: meet at the blue whale","Check: it is sure","Copy: read it at home","Line: the old word","Name: you signed","No: you didn’t sign","Photo: meet at the big clock","Photo: meet at the blue whale","Question: nobody has it yet","Question: not sure yet","Ring: what is too much","Seven: your number","Star: it marks your phone","Yellow: a different letter","Yellow: check this word","Yellow: what I want to say","Yellow: what is new"]);
  for(const m of meanings) assert.ok(m.length<=30&&/^[A-Z][a-z]+: /.test(m),m);
});
test("a step that promises two keys shows two, and a phone that’s been answered doesn’t say Calling (898, 899)",()=>{
  const spare=D.walk("lostKeys").find(s=>/two new keys/.test(s.words));
  assert.equal((spare.art.match(/<!--prop:key-->/g)||[]).length,2);
  assert.match(D.problems({...spare,art:spare.art.replace("<!--prop:key-->","")}).join(" "),/promise 2 × key, and the picture shows 1/);
  /** What is wrong with a picture of a phone call. */
  const call=(art,words)=>D.problems({art:'<g data-player="true"/>'+art,words,targets:[]}).join(" ");
  assert.match(call("<text>Calling…</text>","You call. “Main Street Locks, this is Andre.”"),/still says Calling/);
  assert.doesNotMatch(call("<text>Calling…</text>","It rings and rings. No answer."),/still says Calling/);
  assert.doesNotMatch(call("<text>Andre answered</text>","You call. “Main Street Locks, this is Andre.”"),/still says Calling/);
});
test("someone on a call has a caller card, and nobody is on the phone and in the room at once (890)",()=>{
  const call=D.walk("lostKeys").find(s=>/Robin says on the phone/.test(s.words));
  assert.ok(call.art.includes("<!--caller:Robin-->"));
  assert.match(D.problems({...call,art:call.art.replace(/<!--caller:Robin-->[^]*?<\/text>/,"")}).join(" "),/Robin talks on the phone without a caller card/);
  assert.match(D.problems({...call,art:call.art+"<g><!--who:Robin--></g>"}).join(" "),/Robin is on the phone and in the room at once/);
  for(const [trip,words,who] of [["lostKeys","you hang up","Andre"],["planMeeting","says Jamie on the phone","Jamie"],["lostPhone","I’ll come inside and find you","Nia"]])
    assert.ok(D.walk(trip).find(s=>s.words.includes(words)).art.includes("<!--caller:"+who+"-->"),who);
  assert.doesNotMatch(D.problems({art:'<g data-player="true"/>',words:"Dana texts: “It’s a trick,” says Dana.",targets:[]}).join(" "),/caller card/);
});
test("someone in front never hides another person’s face, talk board, walker or guide dog (883, 885)",()=>{
  D.walk("haircut");
  const s=243/650, at=(name,x)=>`<g data-person="${name}" transform="translate(${x-120*s} ${339-243}) scale(${s})"><!--who:${name}--><rect x="0" y="0" width="9" height="9"/></g>`;
  assert.deepEqual(D.crowding({art:at("Lena",300)+at("Omar",330)}),["Omar stands in front of the face of Lena"]);
  assert.deepEqual(D.crowding({art:at("Tomas",300)+at("Omar",370)}),[]);
  assert.match(D.crowding({art:at("Tomas",300)+at("Omar",330)}).join(" "),/hides the walker of Tomas|face of Tomas/);
  assert.match(D.crowding({art:at("Priya",300)+at("Omar",370)}).join(" "),/hides the guide dog of Priya/);
  // The player’s own guide dog counts too, and the hug at Join in leaves it room.
  const player=`<g data-player="true" transform="translate(${300-120*s} ${339-243}) scale(${s})"><!--who:Player--></g>`;
  assert.match(D.crowding({art:player+at("Omar",370),mobility:"guide-dog"}).join(" "),/guide dog of the player/);
  assert.deepEqual(D.walk("joinIn","guide-dog").flatMap(step=>D.crowding(step)),[]);
});