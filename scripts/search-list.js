"use strict";
/**
 * Writes src/search-list.js: everything search can open, taken from the data modules, so opening search doesn't
 * load every feature first. Run after adding stories, recipes, courses, jobs or places:
 *   node scripts/search-list.js
 */
const fs = require("node:fs");
const path = require("node:path");
/** One of the app's files. */
const from = name => require("../src/" + name + ".js");

/** Every row search can open: stories, recipes, courses, jobs and more, each with words to match. */
function rows() {
  const out = [],
    add = (type, id, title, words, scene) => out.push([type, id, title, words || "", scene || ""]);
  const jobs = from("job-community"),
    groupName = Object.fromEntries(jobs.groups.map(g => [g[0], g[1]]));
  // Stories, with the name of their group as extra words.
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
  // Places in town, with other words people use for them.
  for (const p of from("town-places").places) add("place", p.id, p.title, "town " + (known[p.id] || ""), p.setting + "," + p.cast[0]);
  const day = from("day");
  // Hobbies such as bowling and potted plants have a tile, and search adds the tiles itself (src/ui-search.js).
  /** Leaves out what already has a tile. */
  const noTile = ([id]) => !["bowling", "garden"].includes(id);
  // Places and games that open from Go to town.
  for (const [id, title] of day.catalog.filter(noTile)) add("go", id, title, "town place", "@" + id);
  // The games without a tile of their own.
  for (const [id, title] of day.games.filter(noTile)) add("go", id, title, "play game", "@" + id);
  // Four that need their own words, because the name alone wouldn't find them.
  for (const [id, title, words, scene] of [
    ["music", "Write a melody", "song tune notes play hobby music studio", "music"],
    ["gallery", "Artwork gallery", "art pictures museum", "gallery"],
    ["wardrobe", "Wardrobe", "clothes dress outfit", "openMyDay"],
    ["transit", "Town bus", "ride travel", "route"]
  ])
    add("hobby", id, title, words, "@" + scene);
  add("room", "festival", "Town square", "events people", "@festival");
  // Recipes.
  for (const r of from("recipes").recipes) add("recipe", r.id, r.title || r.label, "cook food kitchen recipe", "kitchen,Casey");
  // Conversations.
  for (const c of from("convo").list)
    add("conversation", c.id, c.title, "talk conversation chat", (c.setting || "cafe") + (c.cast?.[0] ? "," + c.cast[0] : ""));
  const phone = from("phone-sims");
  // Phone calls, video calls and the pretend social app.
  for (const c of phone.calls) add("call", c.id, c.title, "phone call", "@phone");
  // Practice for video calls.
  for (const c of phone.videos) add("video", c.id, c.title, "video call", "@video");
  // Practice for social media.
  for (const c of phone.social) add("social", c.id, c.title, "online social media internet", "@social");
  // Long stories, found by any of their chapters.
  for (const a of from("chapters").arcs)
    add("chapter", a.id, a.title, "chapters long story " + a.chapters.map(c => c.title).join(" "), "@chapters");
  // Routines with picture steps.
  for (const a of day.library) add("steps", a.id, a.label, "steps routine my day pictures", "");
  // Hands-on practice, by area.
  for (const area of from("kit-areas").areas)
    // Each picture practice of an area.
    for (const kit of area.kits)
      add("kit", kit.id, kit.title, area.title + " " + kit.kind + " practice", kit.setting + (kit.cast[0] ? "," + kit.cast[0] : ""));
  // Jobs, with their interests as extra words, and staff courses.
  for (const c of from("careers").cards) add("job", c.id, c.title, "job career work " + c.tags.join(" "), c.setting);
  // The staff courses.
  for (const c of from("staff-academy").courses) add("course", c.id, c.title, "staff training course", c.setting + "," + c.cast[0]);
  return out;
}
/** The text of src/search-list.js. */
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
