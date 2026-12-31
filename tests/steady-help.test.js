"use strict";
/** Page 44: choices shown bigger first, a paper read one row at a time, where things are in a picture, and where an activity moved to. */
const test=require("node:test"),assert=require("node:assert/strict");
const magnify=require("../src/magnify.js"),rows=require("../src/row-reader.js"),play=require("../src/ui-hobby-play.js"),day=require("../src/day.js");
/** A box on the screen: left, top, width and height. */
const box=(left,top,width=80,height=48)=>({left,top,right:left+width,bottom:top+height});

test("a tap near more than one thing finds them all, nearest first and four at most (870)",()=>{
  const boxes=[box(0,0),box(88,0),box(0,56),box(300,300)];
  assert.deepEqual(magnify.near(boxes,40,24),[0],"the middle of a button is only that button");
  assert.deepEqual(magnify.near(boxes,78,24),[0,1],"near the edge there are two"); assert.deepEqual(magnify.near(boxes,78,46),[0,1,2]);
  assert.deepEqual(magnify.near(boxes,200,200),[],"nothing is near an empty place");
  // Six small keys around the finger: four are shown, in the order they have on the screen.
  const keys=Array.from({length:6},(_,i)=>box(i%3*22,Math.floor(i/3)*22,20,20)), found=magnify.near(keys,31,21);
  assert.equal(found.length,magnify.MOST); assert.deepEqual(found,[...found].sort((a,b)=>a-b)); assert.ok(found.includes(1)&&found.includes(4));
});

test("a payslip can be heard by row and by column (877)",()=>{
  const columns=["The line","It says"], paper=[["Hours","20"],["Pay before taxes","$300.00"],["Can I ask?",""]];
  let at=rows.move({row:-1,column:-1},"next",columns,paper); assert.equal(rows.say(columns,paper,at),"Row 1 of 3. The line: Hours. It says: 20.");
  at=rows.move(at,"next",columns,paper); at=rows.move(at,"across",columns,paper); assert.equal(rows.say(columns,paper,at),"The line: Pay before taxes.");
  at=rows.move(at,"across",columns,paper); assert.equal(rows.say(columns,paper,at),"It says: $300.00.","only that part, not the row again");
  at=rows.move(at,"across",columns,paper); assert.equal(at.column,0,"after the last part comes the first");
  at=rows.move(at,"next",columns,paper); assert.equal(rows.say(columns,paper,at),"Row 3 of 3. The line: Can I ask?","an empty part is left out, and nothing ends twice");
  assert.deepEqual(rows.move(at,"next",columns,paper),{row:2,column:-1},"it stays on the last row"); assert.deepEqual(rows.move({row:0,column:1},"before",columns,paper),{row:0,column:-1});
  assert.deepEqual(rows.move({row:-1,column:-1},"across",columns,paper),{row:0,column:0},"it can begin with Across");
});

test("the things to pick in a picture are told with their side of it (876)",()=>{
  /** An area with its middle at x and y. */
  const area=(name,x,y)=>({id:name,name,tag:name,x:x-50,y:y-40,w:100,h:80});
  assert.deepEqual([[100,60],[360,60],[640,60],[100,218],[360,218],[640,380]].map(([x,y])=>play.sideOf(area("a",x,y))),["top left","top middle","top right","left","middle","bottom right"]);
  assert.equal(play.placesOf([area("Get on",100,380),area("Ask the driver what to do?",640,380)]),"There are 2 things to pick. Bottom left: Get on. Bottom right: Ask the driver what to do?");
  assert.equal(play.placesOf([area("Next round",360,380)]),"There is 1 thing to pick. Bottom middle: Next round.");
  // The usual row of answers reads from left to right.
  const three=play.answerRow([["a","Yes"],["b","No"],["c","Wait"]]); assert.match(play.placesOf(three),/Bottom left: Yes\. Bottom middle: No\. Bottom right: Wait\.$/);
});

test("the same answers in another order are still the same answers, and new ones aren't (873)",()=>{
  /** Areas with these ids. */
  const ids=(...list)=>list.map(id=>({id}));
  assert.equal(play.sameChoices(["wait","go"],ids("go","wait")),true); assert.equal(play.sameChoices(["wait","go"],ids("go","help")),false); assert.equal(play.sameChoices(["wait","go"],ids("go","wait","help")),false);
});

test("a moved activity is told by its neighbors, and first and last say so (878)",()=>{
  const list=["Breakfast","Laundry","Lunch"];
  assert.equal(day.placeWords(list,0),"Breakfast is now first, before Laundry. 1 of 3."); assert.equal(day.placeWords(list,1),"Laundry is now between Breakfast and Lunch. 2 of 3.");
  assert.equal(day.placeWords(list,2),"Lunch is now last, after Laundry. 3 of 3."); assert.equal(day.placeWords(["Lunch"],0),"Lunch is now on its own. 1 of 1.");
});
