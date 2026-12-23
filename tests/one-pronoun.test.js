"use strict";
/** Each made-up person keeps the same pronoun in every story, talk and course (roadmap item 315). Nobody is asked for their own. */
const test = require("node:test"),
  assert = require("node:assert/strict");
const HE = "Alex Andre Drew Gus Jordan Kwame Lee Omar Ray Robin Sam Walt".split(" "),
  SHE = "Amina Casey Dana Ines Lena Mei Morgan Nia Pat Priya Riley Rosa Sofia Taylor".split(" ");
const { stories } = require("../src/job-community.js"),
  { arcs } = require("../src/chapters.js"),
  talks = require("../src/convo.js"),
  { courses } = require("../src/staff-academy.js");

test("“Rosa … she”: a name and the pronoun right after it fit together", () => {
  const all = [...stories, ...arcs.flatMap(a => a.chapters), ...(talks.list || []), ...courses.map(c => c.scenario)],
    wrong = [];
  for (const s of all)
    for (const n of Object.values(s.nodes))
      for (const text of [n.text, ...(n.choices || []).flatMap(c => [c.feedback, ...(c.or || []).map(o => o.feedback)])].filter(Boolean)) {
        // “…,” says Rosa. She … and Rosa <verb> her: only when nobody else could be meant.
        const plain = text.replace(/“[^”]*”/g, "“”"),
          m = plain.match(/^(?:“” )?(?:says |asks )?([A-Z][a-z]+)(?:[^.]*)\. (He|She)\b/);
        if (!m || (plain.match(/\b[A-Z][a-z]+\b/g) || []).filter(w => [...HE, ...SHE].includes(w)).length !== 1) continue;
        if ((HE.includes(m[1]) && m[2] === "She") || (SHE.includes(m[1]) && m[2] === "He")) wrong.push(s.id + ": " + text);
      }
  // These lines are about somebody else in the scene.
  const about = [/checks on her/, /asks you to walk her/, /with a treat/, /finds her under/, /finds out at night/, /after he leaves/i, /picks Dana/, /talks with him/, /He goes red/, /Grandpa Joe/];
  assert.deepEqual(wrong.filter(w => !about.some(r => r.test(w))), []);
});
