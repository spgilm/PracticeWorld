// Development-only authored voice generation. Never run with participant input or regenerate immutable shards as part of routine maintenance.
"use strict";
// Build-time original speech recordings; generated output does not bundle eSpeak or FFmpeg.
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  cp = require("node:child_process"),
  crypto = require("node:crypto");
const L = require("../src/life.js"),
  C = require("../src/contextplay.js"),
  H = require("../src/skillplay.js"),
  J = require("../src/kitchen.js"),
  Y = require("../src/daily.js");
const profiles = {
  Jordan: [43, 153],
  Sam: [65, 145],
  Alex: [37, 158],
  Morgan: [72, 151],
  Casey: [57, 163],
  Riley: [49, 148],
  Narrator: [50, 155]
};
const lines = new Map();
/** Adds one line to record. The same person never says the same words twice, and someone without a voice becomes the Narrator. */
function add(name, text) {
  if (typeof text !== "string" || !text.trim()) return;
  name = profiles[name] ? name : "Narrator";
  const key = name + "\u001f" + text;
  lines.set(key, { name, text });
}
// Every small talk moment: what someone asks, what they say next, and a second hello.
for (const e of L.events) {
  const initial = { ...L.start(e.role, e.place, 1), eventId: e.id, reply: e.prompt, turn: 0 };
  add(e.name, e.prompt);
  add(e.name, e.follow);
  add(e.name, "Hello again. " + e.prompt);
  // Their answers to each choice and to things anyone may say.
  for (const phrase of [
    ...e.options,
    "thank you",
    "help",
    "another way",
    "you misunderstood",
    "myself",
    "stop talking",
    "a break",
    "unclear example"
  ])
    add(e.name, L.send(initial, phrase, "text").reply);
}
// Conversations that go with a place, such as home or work.
for (const e of C.events) {
  const initial = {
    role: e.role,
    place: e.role === "staff" ? "home" : "work",
    contextId: e.id,
    eventId: "event-0",
    reply: e.prompt,
    turn: 0,
    paused: false
  };
  add(e.name, e.prompt);
  // What the person can say themselves.
  for (const r of e.replies) add(e.name, r);
  // And their answers to things anyone may say.
  for (const phrase of ["thank you", "help", "another way", "you misunderstood", "myself", "stop talking", "a break", "unclear example"])
    add(e.name, C.send(initial, phrase, "text").reply);
}
// The kitchen and the daily tasks work the same way, so they share this part.
for (const [kind, defs] of [
  ["kitchen", J.recipes],
  ["daily", Y.defs]
]) {
  // Each recipe or task, with whoever helps.
  for (const def of defs) {
    const c = H.conversation(kind, def.id),
      s = kind === "kitchen" ? J.start(def.id) : Y.start(def.id);
    add(c.person, c.reply);
    // The helper's answer to every choice and common phrase.
    for (const phrase of [...H.choices, "another way", "you misunderstood", "thank you", "myself", "unclear example"])
      add(c.person, H.reply(c, s, phrase, "text").reply);
  }
}
// One calm line in every voice.
for (const name of Object.keys(profiles).filter(n => n !== "Narrator")) add(name, "Take as much time as you need.");
// Supplemental coverage is generated separately; historical shard bytes are never regenerated.
if (process.argv[4] === "extension") {
  const F = require("../src/followup.js");
  // Newer phrases for small talk.
  for (const e of L.events) {
    const initial = { ...L.start(e.role, e.place, 1), eventId: e.id, reply: e.prompt, turn: 0 };
    // The answer to each of them.
    for (const phrase of ["must go", "take your time", "clarify", "no", "I need more time", "show me", "thank you"]) {
      add(e.name, L.send(initial, phrase, "text").reply);
    }
  }
  // The same for conversations in a place.
  for (const e of C.events) {
    const initial = {
      role: e.role,
      place: e.role === "staff" ? "home" : "work",
      contextId: e.id,
      eventId: "event-0",
      reply: e.prompt,
      turn: 0,
      paused: false
    };
    // The answer to each of them.
    for (const phrase of ["must read", "clarify", "no", "more time", "show me", "not now"]) {
      add(e.name, C.send(initial, phrase, "text").reply);
    }
  }
  // And for the kitchen and the daily tasks.
  for (const [kind, defs] of [
    ["kitchen", J.recipes],
    ["daily", Y.defs]
  ]) {
    // Each recipe or task, as it is after the first step.
    for (const def of defs) {
      const c = H.conversation(kind, def.id);
      let state = kind === "kitchen" ? J.transition(J.start(def.id), { type: "wash" }) : Y.start(def.id);
      add(c.person, H.resume(c).reply);
      // The helper's answer when someone asks for help.
      for (const phrase of ["help", "clarify", "another way"]) add(c.person, H.reply(c, state, phrase, "text").reply);
      if (kind !== "daily" || !["laundry", "shopping"].includes(def.id)) continue;
      // Each individual selected item: cover empty hands, carry, first placement, second carry and completion.
      for (const [id] of def.items) {
        let session = Y.transition(Y.start(def.id), { type: "select", id });
        // Carry on until everything is done.
        while (session.stage !== "done") session = Y.transition(session, { type: "continue" });
        session = F.transition(session, { type: "open" }).session;
        add(c.person, F.describe(session.followup));
        // Pick it up and put it down in each place, and record what the helper says each time.
        for (const action of [
          { type: "pick", id },
          { type: "place", station: 1 },
          { type: "pick", id },
          { type: "place", station: 2 }
        ]) {
          const out = F.transition(session, action);
          if (!out.accepted) throw Error("Invalid generated follow-up action");
          session = out.session;
          add(c.person, F.describe(session.followup));
        }
      }
    }
  }
  // Leave out every line that already has a recording.
  for (let shard = 0; shard < 8; shard++)
    // Each file with recordings.
    for (const key of Object.keys(require("../src/dialogue-clips-" + shard + ".js"))) lines.delete(key);
}
const all = [...lines.entries()].sort(([a], [b]) => a.localeCompare(b, "en"));
const groups = Number(process.argv[2] || 1),
  group = Number(process.argv[3] || 0);
if (!Number.isInteger(groups) || groups < 1 || !Number.isInteger(group) || group < 0 || group >= groups) throw Error("Invalid group");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pw-speech-"));
try {
  const out = {};
  // Record this group's lines, one at a time.
  for (const [key, { name, text }] of all.filter((_, i) => i % groups === group)) {
    const wav = path.join(tmp, "line.wav"),
      mp3 = path.join(tmp, "line.mp3"),
      [pitch, speed] = profiles[name];
    cp.execFileSync("espeak", ["-v", "en-us", "-p", String(pitch), "-s", String(speed), "-w", wav, "--", text], { stdio: "ignore" });
    cp.execFileSync(
      "ffmpeg",
      ["-nostdin", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-ar", "16000", "-b:a", "24k", "-map_metadata", "-1", mp3],
      { stdio: "ignore" }
    );
    const bytes = fs.readFileSync(mp3);
    out[key] = bytes.toString("base64");
  }
  const json = JSON.stringify(out);
  const encoded = Buffer.from(json).toString("base64");
  // Chunks are kept below individual CI log line limits. No private input is present.
  for (let i = 0; i < encoded.length; i += 4000) console.log("PW_CLIP_CHUNK " + group + " " + i / 4000 + " " + encoded.slice(i, i + 4000));
  console.log(
    "PW_CLIP_SUMMARY " +
      JSON.stringify({
        group,
        groups,
        count: Object.keys(out).length,
        total: all.length,
        sha256: crypto.createHash("sha256").update(json).digest("hex")
      })
  );
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
