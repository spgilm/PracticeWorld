"use strict";
/**
 * Writes docs/MODULE_REFERENCE.md: what every file is for, taken from the comment at its top. So a file is explained in one
 * place, in the file itself. Run it after adding a file or changing the comment at the top of one.
 *   node scripts/module-reference.js
 */
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const FILE = path.join(root, "docs", "MODULE_REFERENCE.md");

/** What each on-demand group of src/loader.js is, for a reader. A group without a name here is listed under its own id. */
const GROUPS = {
  dialogue: "Characters' recorded lines",
  staffLanguage: "Staff text in Spanish, Portuguese and Haitian Creole",
  qr: "QR codes",
  adventures: "Everyday adventures",
  leisure: "Café, store and picnic in the walkable town",
  personalRooms: "Garden, pets and art studio in the walkable town",
  hobbyRooms: "The town bus, writing a melody, the wardrobe and the gallery",
  steadyHelp: "The finer choices for a switch, eye gaze, touch and keys",
  magnify: "Choices that are close together, shown bigger first",
  rowReader: "Hear a paper or a table one row at a time",
  readAlong: "Words that light up as they are read",
  listenWays: "More ways to listen in a trip",
  hearFirst: "Hear an answer before it is picked",
  stickerBook: "The sticker book",
  avatarStudio: "The avatar studio",
  comfort: "Try a look, and check the voice",
  search: "Search",
  linkCode: "Links that carry something someone made",
  switchKeyboard: "Typing with a switch",
  storyMaker: "Story maker",
  phone: "Practice phone",
  jobTasks: "Hands-on job tasks",
  snacks: "Snack bar and market",
  musicMaker: "Beat maker",
  health: "Health tools",
  picks: "Buttons to pick from",
  paint: "Paintings, as data",
  paintStudio: "Paint studio",
  hobbyBase: "What fishing, mini golf and bowling share",
  fishing: "Fishing at the lake",
  miniGolf: "Mini golf",
  bowling: "Bowling",
  photography: "Photography walk",
  myPet: "My pet",
  petTogether: "More with my pet",
  jigsaw: "Jigsaw puzzles",
  words: "Word and picture games",
  together: "Play together",
  cookAlong: "Cook it on screen",
  garden: "My garden",
  comic: "Comic maker",
  sceneMaker: "Picture maker",
  surprise: "A new surprise every day",
  petSchool: "Pet school",
  placeSounds: "The sound of each place",
  apartment: "My apartment",
  townArt: "Rooms in town",
  street: "Main Street, the town map and rides",
  rights: "My rights and choices",
  kits: "Hands-on activities",
  skillsTried: "Skills I’ve tried",
  celebrations: "What I celebrate",
  movement: "Move my way",
  quiet: "Quiet space",
  memoryPage: "Memory pages",
  storyPaths: "Other ways a story can go",
  depth: "What happens next, after a story",
  player: "The story player",
  resume: "Resume and job application, as data",
  stories: "Stories",
  conversations: "Conversations",
  lessons: "Situations, lessons and role practice",
  games: "Games",
  chapters: "Story chapters, town events and the vet visit",
  mainStreet: "Places in town",
  talk: "Calls, texts, tone of voice and speak-up cards",
  tools: "My tools",
  living: "Living on my own",
  supporter: "Goals and the supporter view",
  supporterCorner: "Supporter corner",
  work: "Careers, resume, workday and job coach",
  workMore: "A work week, applying online and following someone’s day",
  business: "My own small business",
  interview: "Interview studio",
  travel: "Travel training",
  practice: "Money, my meeting and feelings",
  stepVideo: "Videos on a step",
  dayPlan: "My day when plans change",
  staffNotes: "The Staff practice page",
  players: "Who’s playing, and a guest visit",
  saves: "What is saved here, and backups",
  setup: "Setting up",
  tour: "The tour of the app",
  visit: "The guided visit for employers",
  account: "Optional account",
  demo: "Demo data",
  academy: "Staff academy",
  storyVoice: "Recorded stories",
  sync: "Keeping things on a second device",
  offline: "Use without internet, and help when something can’t load"
};
/** Made by a script or by someone else, so there is no comment to read. */
const MADE = {
  "src/build-info.js": "Which commit this is. The build fills it in.",
  "src/qrcode-vendor.js": "QR codes, by Kazuhiko Arase (MIT license). Not our code.",
  "src/dialogue-index.js": "Which recorded line is in which file. Made by `scripts/dialogue-index.js`."
};

/** The comment at the top of a file as one paragraph: its first two sentences, without the file's own name. */
function about(file) {
  if (MADE[file]) return MADE[file];
  if (/dialogue-(clips|extra)-\d/.test(file)) return "Recorded lines, as sound data. Made by a script.";
  const code = fs.readFileSync(path.join(root, file), "utf8"),
    top = /^(?:\s|#!.*\n|"use strict";|\/\/ eslint.*\n)*(?:\/\*\*?([\s\S]*?)\*\/|((?:\/\/.*\n|#.*\n)+)|"""([\s\S]*?)""")/.exec(code);
  if (!top) return "";
  const text = (top[1] || top[2] || top[3])
    .replace(/^\s*(?:\*|\/\/|#)\s?/gm, "")
    .replace(/See docs\/ARCHITECTURE\.md and docs\/MODULE_REFERENCE\.md for ownership\./, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(new RegExp("^" + path.basename(file).replace(/\./g, "\\.") + "\\s*[—-]\\s*"), "");
  const sentences = text.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]*/g) || [text];
  let out = "";
  // Whole sentences only, until about two lines are full.
  for (const s of sentences) {
    if (out && out.length + s.length > 260) break;
    out += s;
  }
  return out.trim().replace(/\|/g, "/");
}
/** One table of files. */
const table = files => [
  "| File | What it is |",
  "| --- | --- |",
  ...files.map(f => `| [${path.basename(f)}](../${f}) | ${about(f)} |`),
  ""
];

/** The text of MODULE_REFERENCE.md: every file with what its opening comment says, by group. */
function text() {
  const { lazy } = require("../src/loader.js"),
    html = fs.readFileSync(path.join(root, "index.html"), "utf8"),
    start = [...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m => m[1]),
    screens = start.filter(f => /\/(ui-|app\.js)/.test(f)),
    rules = start.filter(f => !screens.includes(f)),
    known = new Set([...start, ...Object.values(lazy).flat()]),
    others = fs
      .readdirSync(path.join(root, "src"))
      .filter(f => f.endsWith(".js") && !known.has("src/" + f))
      .map(f => "src/" + f),
    scripts = fs
      .readdirSync(path.join(root, "scripts"))
      .filter(f => /\.(js|py|sh)$/.test(f))
      .map(f => "scripts/" + f);
  const lines = [
    "# What every file is for",
    "",
    "Made by `scripts/module-reference.js` from the comment at the top of each file. To change a line, change that comment. Don’t edit this page by hand.",
    "",
    "A file named `ui-….js` draws screens. The others hold rules, words or pictures, and most of them run in Node, too. How they work together is in [Architecture](ARCHITECTURE.md). Sizes are in [the module map](MODULE_MAP.md).",
    "",
    "## Loaded at the start",
    "",
    "### Rules, words and pictures",
    "",
    ...table(rules),
    "### Screens",
    "",
    ...table(screens),
    "## Loaded when someone opens it",
    ""
  ];
  // A part of the page for each group of files that load together.
  for (const [id, files] of Object.entries(lazy))
    lines.push(`### ${GROUPS[id] ? GROUPS[id] + " (`" + id + "`)" : "`" + id + "`"}`, "", ...table(files));
  lines.push(
    "## State rules",
    "",
    "`src/states/` has two files for each state and Washington, DC: the rules with their official links, and the same lines in the other three languages.",
    ""
  );
  if (others.length) lines.push("## Loaded in another way", "", ...table(others));
  lines.push("## Scripts", "", "None of these run on the site. They build it, check it, or make lists and media.", "", ...table(scripts));
  return lines.join("\n");
}
module.exports = { FILE, text, about };
if (require.main === module) {
  fs.writeFileSync(FILE, text());
  console.log("Wrote docs/MODULE_REFERENCE.md");
}
