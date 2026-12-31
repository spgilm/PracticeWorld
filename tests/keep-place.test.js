"use strict";
/** Focus stays on the same control after a screen redraws, or moves to its neighbor. */
const test=require("node:test"),assert=require("node:assert/strict");
const {match,news}=require("../src/keep-place.js");
/** Buttons for a list. A name with ! can't be used now. */
const list=(...names)=>names.map(n=>({name:n.replace(/^!/,""),disabled:n[0]==="!",group:0}));
test("the same control keeps the focus, also when several share a name",()=>{
  assert.equal(match({name:"Add note C",nth:0},list("Add note C","Add note D")),0);
  assert.equal(match({name:"Favorite",nth:1},list("Favorite","Show big","Favorite")),2);
});
test("a button that changes its words is still the same button",()=>{
  assert.equal(match({name:"Paint tile 2 (cream)",nth:0},list("Paint tile 1 (blue)","Paint tile 2 (blue)")),1);
  assert.equal(match({name:"Plant sunflower",nth:0},list("Plant basil","Water sunflower")),1);
  assert.equal(match({name:"Display Plant",nth:0},list("Move Plant left","Remove Plant","Display Lamp")),1);
});
test("an action with an id keeps the focus when it moves and its words change (873)",()=>{
  /** Buttons with an action id each. */
  const acts=(...pairs)=>pairs.map(([id,name])=>({id,name,disabled:false,group:0}));
  assert.equal(match({id:"wait",name:"Wait here",nth:0},acts(["go","Wait here"],["help","Ask Omar"],["wait","Keep waiting"])),2);
  // When several share the id, the words decide, as before. When the action is gone, new choices don't get the focus.
  assert.equal(match({id:"add",name:"Add milk",nth:0},acts(["add","Add bread"],["add","Add milk"])),1);
  assert.equal(match({id:"wait",name:"Wait here",nth:0},acts(["go","Get on"],["help","Ask Omar"])),-1);
});
test("a control that can't be used hands over to its neighbor in the same group",()=>{
  assert.equal(match({name:"Cast line",nth:0},list("!Cast line","Reel in","Take a break")),1);
  const apart=[{name:"Cast line",disabled:true,group:0},{name:"Take a break",disabled:false,group:1}];
  assert.equal(match({name:"Cast line",nth:0},apart),-1);
});
test("new choices never inherit the focus, so a second press can't pick an answer by accident",()=>{
  assert.equal(match({name:"I'd like a sandwich, please.",nth:0},list("Yes, please.","No, thank you.")),-1);
  assert.equal(match({name:"Take a break",nth:0},list("Keep playing","Leave activity")),-1);
});
test("only what changed is said, and never a long speech",()=>{
  assert.equal(news(["Line is out of the water.","Empty"],["Line in the water.","Empty"]),"Line in the water.");
  assert.equal(news(["a"],["a"]),"");
  assert.ok(news([],Array.from({length:50},(_,i)=>"Line number "+i)).length<=220);
});
