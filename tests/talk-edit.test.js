/** Talk edits by position, including repeated words, phrase tiles and the message limit. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {edit, sentence} = require("../src/aac-boards.js");

test("replace just the second want and insert before a chosen word without losing the tail", () => {
  const words = Object.freeze(["I", "want", "water", "and", "I", "want", "music"]);
  const changed = edit(words, "replace", 5, 5, "like");
  assert.equal(sentence(changed), "I want water and I like music.");
  assert.deepEqual(edit(changed, "insert", 5, 5, "not"), ["I", "want", "water", "and", "I", "not", "like", "music"]);
  assert.equal(sentence(words), "I want water and I want music.");
  assert.equal(edit(words, "replace", 5, 5, "want"), words);
});

test("a phrase moves by one place with its internal order intact", () => {
  const words = Object.freeze(["a break", "I", "need", "please"]);
  const earlier = edit(words, "earlier", 1, 2);
  assert.equal(sentence(earlier), "I need a break please.");
  assert.deepEqual(edit(earlier, "later", 0, 1), words);
  assert.deepEqual(edit(words, "later", 0), ["I", "a break", "need", "please"]);
  assert.equal(edit(words, "earlier", 0), words);
  assert.equal(edit(words, "later", 2, 3), words);
});

test("24 tiles block insertion but allow replacement, with no changes for an invalid range", () => {
  const full = Object.freeze(Array(24).fill("yes"));
  assert.equal(edit(full, "insert", 1, 1, "no"), full);
  assert.equal(edit(full, "replace", 23, 23, "no").at(-1), "no");
  assert.equal(edit(full.slice(1), "insert", 0, 0, "no").length,24);
  for (const [a,b] of [[-1,0],[1,0],[0,24],[0,0.5]]) assert.equal(edit(full,"replace",a,b,"no"),full);
  assert.equal(edit(full, "replace", 1, 1, "  "), full);
  assert.equal(edit(full, "later", 0), full);
});

const boards = require("../src/aac-boards.js");
/** A small board with two words. */
const board = name => ({name,cells:[{text:"Lunch",pic:"🥪"},{text:"Water",pic:"💧",slot:4}]});

test("a familiar word keeps its own place through neighboring deletions and duplicates never lose a word",()=>{
  const saved=board("Break");
  /** The words in their places, with null for an empty one. */
  const layout=cells=>boards.layout(cells).map(c=>c?.text||null);
  assert.deepEqual(layout(saved.cells),["Lunch",null,null,"Water"]);
  assert.deepEqual(layout(saved.cells.slice(1)),[null,null,null,"Water"]);
  const bad={name:"Test",cells:[...saved.cells,{text:"Same",slot:4},{text:"Off",slot:-1},{text:"High",slot:25}]};
  assert.deepEqual(layout(boards.clean([bad])[0].cells),["Lunch","Same","Off","Water","High"]);
  assert.deepEqual(boards.clean([saved]),[saved]);
});

test("edit and copy are independent, all six slots can be edited and none can be replaced by a copy",()=>{
  const saved=Array.from({length:6},(_,i)=>board("Board "+i));
  const edit=boards.draft(saved,5,false);
  edit.cells[0].text="Soup";
  assert.equal(saved[5].cells[0].text,"Lunch");
  assert.equal(boards.draft(saved,5,true),null);
  const copy=boards.draft([saved[0],board("Board 0 copy")],0,true);
  assert.equal(copy.name,"Board 0 copy 2");
  copy.cells[1].slot=2;
  assert.equal(saved[0].cells[1].slot,4);
});

test("preview and save parse the same labels and reject truncation",()=>{
  const sample=boards.fromLines(" Break ","🥪 Lunch\n\n💧 Water\nMore time");
  assert.equal(sample.name,"Break");
  assert.deepEqual(sample.cells.map(c=>[c.text,c.pic]),[["Lunch","🥪"],["Water","💧"],["More time","⭐"]]);
  for(const lines of ["","⭐","<x>","a".repeat(41),Array(25).fill("word").join("\n")]) assert.equal(boards.fromLines("Break",lines),null);
});

test("stale or overfull board writes fail without changing a saved word",()=>{
  const prior=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  const saved=[board("Before")],later=[board("Later")];
  let raw=JSON.stringify(saved);
  try{
    Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:()=>raw,setItem:(_,s)=>{raw=s;}}});
    assert.equal(boards.save(later,saved),true);
    assert.equal(boards.save([],saved),false);
    assert.equal(boards.save(Array(7).fill(board("Full")),later),false);
    assert.equal(boards.save([{name:"Full",cells:Array(25).fill({text:"one",pic:"1"})}],later),false);
    assert.deepEqual(boards.load(),later);
  }finally{
    if(prior) Object.defineProperty(globalThis,"localStorage",prior);
    else delete globalThis.localStorage;
  }
});
