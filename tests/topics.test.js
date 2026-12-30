"use strict";
/** What is on each page of the main menu (src/topics.js): few enough choices, each activity in one place, and nothing left out. */
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const T=require("../src/topics.js"), jobs=require("../src/job-community.js"), kits=require("../src/kit-areas.js"), {places}=require("../src/town-places.js");
/** The text of a file in the project. */
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const doors=read("src/doors.js"), pages=read("src/ui-pages.js");
/** Every tile a feature registers: the list in doors.js, and the sticker book. */
const list=doors.slice(doors.indexOf("const tiles = ["),doors.indexOf("playCorner.register({ id, label"));
const tiles=[...[...list.matchAll(/^ {4}\[\s*"([a-z0-9-]+)",/gm)].map(m=>m[1]),"stickers"];
const own=pages.slice(pages.indexOf("const doors = {"),pages.indexOf("/** The words, picture and action"));
const extra=[...own.matchAll(/^ {4}"?([a-z-]+)"?: (?:story\(|\{)/gm)].map(m=>m[1]);
const ids=T.all.flatMap(t=>t.tiles).map(T.idOf), quick=Object.values(T.quick).flat();

test("a page shows four pictures, and See more is never a long list",()=>{
  assert.equal(T.SHOWN,4);
  for(const t of T.all) assert.ok(t.tiles.length>T.SHOWN&&t.tiles.length<=T.SHOWN+6,t.id+": "+t.tiles.length);
  assert.ok(T.practice.length<=T.SHOWN+6); assert.ok(T.play.length<=T.SHOWN+6);
});
test("every activity has one place in the menu, and none is left out",()=>{
  assert.ok(tiles.length>70,"tiles found: "+tiles.length);
  assert.equal(new Set(ids).size,ids.length,"twice: "+ids.filter((id,i)=>ids.indexOf(id)!==i));
  for(const id of tiles) assert.equal([ids.includes(id),quick.includes(id),id in T.elsewhere].filter(Boolean).length,1,id);
  for(const id of [...ids,...quick]) assert.ok(tiles.includes(id)||extra.includes(id),id+" opens nothing");
  for(const id of extra) assert.ok(ids.includes(id)||quick.includes(id),id+" is on no page");
});
test("titles are short, and each part of life starts with its stories",()=>{
  assert.equal(new Set(T.all.map(t=>t.title)).size,T.all.length);
  for(const t of T.all) assert.ok(t.title.split(" ").length<=3,t.title);
  for(const t of T.practice) assert.equal(t.tiles[0][1],T.STORIES,t.id);
});
test("the story and hands-on buttons lead to real groups",()=>{
  const groups=jobs.groups.map(g=>g[0]);
  for(const [,group] of own.matchAll(/story\("([a-z]+)"/g)) assert.ok(groups.includes(group),group);
  // Each set of hands-on activities has a tile, and each tile is on a page.
  for(const a of kits.areas) assert.match(list,new RegExp('openKits\\("'+a.id+'"\\)'),a.id);
  assert.ok(places.length>=14);
});
test("a page knows what it belongs to",()=>{
  assert.equal(T.parentOf("money"),"practice"); assert.equal(T.parentOf("games"),"play"); assert.equal(T.parentOf("town"),null);
  assert.equal(T.pageOf("recipes"),"at-home"); assert.equal(T.pageOf("nothing"),null); assert.equal(T.find("nothing"),null);
});
test("no two activities share a name",()=>{
  const labels=[...list.matchAll(/^ {4}\[\s*"[a-z0-9-]+",\s*"([^"]+)"/gm),...own.matchAll(/label: "([^"]+)"/g)].map(m=>m[1]);
  assert.ok(labels.length>80,"found "+labels.length);
  assert.deepEqual(labels.filter((name,i)=>labels.indexOf(name)!==i),[]);
});
test("Beat maker comes before writing a melody one note at a time",()=>{
  const hobbies=T.find("hobbies").tiles.map(T.idOf);
  assert.ok(hobbies.indexOf("music-maker")<T.SHOWN); assert.ok(hobbies.indexOf("music")>=T.SHOWN);
});

const baseline = require("../scripts/activity-list.js");
test("activity IDs, names, pages, doors and staff starting points match the reviewed list", () => {
  assert.deepEqual(baseline.text().split("\n"), fs.readFileSync(baseline.FILE, "utf8").split("\n"),
    "Restore missing entries. For a deliberate change, review the diff from node scripts/activity-list.js.");
});

test("removing a tile together with its door, moving it, renaming it and changing only its argument are all visible", () => {
  const before = baseline.menu(), links = baseline.doors();
  /** The menu made from a changed list. */
  const change = all => baseline.menu({...T, all},links);
  const pages = structuredClone(T.all);
  pages[0].tiles = pages[0].tiles.filter(item => T.idOf(item)!=="cook-along");
  links.delete("cook-along");
  assert.notDeepEqual(change(pages),before);
  links.set("cook-along",baseline.doors().get("cook-along"));
  pages[1].tiles.push("cook-along");
  assert.notDeepEqual(change(pages),before);
  links.get("daily-laundry").label = "Wash it";
  assert.notDeepEqual(change(T.all),before);
  links.get("daily-laundry").label = "Do laundry";
  assert.deepEqual(change(T.all),before);
  links.get("daily-laundry").target = links.get("daily-tidy").target;
  assert.notDeepEqual(change(T.all),before);
});
