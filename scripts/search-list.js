"use strict";
/**
 * Writes src/search-list.js: everything search can open, taken from the data modules, so opening search doesn't
 * load every feature first. Run after adding stories, recipes, courses, jobs or places:
 *   node scripts/search-list.js
 */
const fs = require("node:fs");
const path = require("node:path");
const from = name => require("../src/" + name + ".js");

function rows() {
  const out = [],
    add = (type, id, title, words, scene) => out.push([type, id, title, words || "", scene || ""]);
  const jobs = from("job-community"),
    groupName = Object.fromEntries(jobs.groups.map(g => [g[0], g[1]]));
  for (const s of jobs.stories) add("story", s.id, s.title, groupName[s.group], s.setting + (s.cast[0] ? "," + s.cast[0] : ""));
  const known = {
    pharmacy: "medicine prescription drugstore",
    salon: "haircut barber",
    gym: "exercise workout",
    postoffice: "mail stamps package",
    restaurant: "eat dinner food",
    theater: "movie film",
    communitycenter: "club class join",
    apartmentoffice: "rent repair landlord",
    idoffice: "id card license photo",
    urgentcare: "sick doctor hurt medical"
  };
  for (const p of from("town-places").places) add("place", p.id, p.title, "town " + (known[p.id] || ""), p.setting + "," + p.cast[0]);
  const day = from("day");
  // Bowling, fishing and golf have a tile, and search adds the tiles itself (src/ui-search.js).
  for (const [id, title] of day.catalog.filter(([id]) => id !== "bowling")) add("go", id, title, "town place", "@" + id);
  for (const [id, title] of day.games)
    add("go", id, title, "play game" + (id === "garden" ? " garden grow flowers herbs beds" : ""), "@" + id);
  for (const [id, title, words, scene] of [
    ["music", "Write a melody", "song tune notes play hobby music studio", "music"],
    ["photo", "Photography walk", "camera pictures hobby", "photo"],
    ["gallery", "Artwork gallery", "art pictures museum", "gallery"],
    ["wardrobe", "Wardrobe", "clothes dress outfit", "openMyDay"],
    ["transit", "Town bus", "ride travel", "route"]
  ])
    add("hobby", id, title, words, "@" + scene);
  for (const [id, title, words, scene] of [
    ["studio", "Make a mosaic", "paint draw color tiles art studio pattern", "studio"],
    ["pets", "My pet", "dog cat rabbit animal tricks lounge room", "pets"],
    ["festival", "Town square", "events people", "festival"]
  ])
    add("room", id, title, words, "@" + scene);
  for (const r of from("recipes").recipes) add("recipe", r.id, r.title || r.label, "cook food kitchen recipe", "kitchen,Casey");
  for (const c of from("convo").list)
    add("conversation", c.id, c.title, "talk conversation chat", (c.setting || "cafe") + (c.cast?.[0] ? "," + c.cast[0] : ""));
  const phone = from("phone-sims");
  for (const c of phone.calls) add("call", c.id, c.title, "phone call", "@phone");
  for (const c of phone.videos) add("video", c.id, c.title, "video call", "@video");
  for (const c of phone.social) add("social", c.id, c.title, "online social media internet", "@social");
  for (const a of from("chapters").arcs)
    add("chapter", a.id, a.title, "chapters long story " + a.chapters.map(c => c.title).join(" "), "@chapters");
  for (const a of day.library) add("steps", a.id, a.label, "steps routine my day pictures", "");
  for (const area of from("kit-areas").areas)
    for (const kit of area.kits)
      add("kit", kit.id, kit.title, area.title + " " + kit.kind + " practice", kit.setting + (kit.cast[0] ? "," + kit.cast[0] : ""));
  for (const c of from("careers").cards) add("job", c.id, c.title, "job career work " + c.tags.join(" "), c.setting);
  for (const c of from("staff-academy").courses) add("course", c.id, c.title, "staff training course", c.setting + "," + c.cast[0]);
  return out;
}
function text() {
  return (
    "/** search-list.js — Made by scripts/search-list.js. What search can open: type, id, title, extra words, picture. */\n" +
    "const searchList=[\n" +
    rows()
      .map(r => JSON.stringify(r))
      .join(",\n") +
    '\n];\nif(typeof module==="object"&&module.exports) module.exports=searchList;\n'
  );
}
module.exports = { rows, text };
if (require.main === module) fs.writeFileSync(path.join(__dirname, "../src/search-list.js"), text());
