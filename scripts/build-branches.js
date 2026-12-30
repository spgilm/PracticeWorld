"use strict";
/**
 * The branches of twelve practice situations, for the "Inside a story" page (branches.html), and the totals for all of them.
 * The build writes branches.json from the same stories the app plays, so the page can't fall behind.
 */
const E = require("../src/engine.js");
const { sources } = require("./scenario-catalog.js");
const storyMap = require("../src/story-map.js");

/** What to show, in this order: [id, kind of practice, the link that opens it in the app, a clearer name]. */
const PICKS = [
  ["skill-rx-pickup", "A community story", "#go=story:rx-pickup"],
  ["skill-roommate", "A story about home", "#go=story:roommate"],
  ["skill-cw-equipment", "A work story", "#go=story:cw-equipment"],
  ["skill-boss-schedule", "A work story", "#go=story:boss-schedule"],
  ["nf-5", "A chapter about friends", null, "The birthday party"],
  ["su-4", "A chapter about speaking up", null, "Speaking at the meeting"],
  ["ev-lights-gift", "A town event", null],
  ["text-friend", "A text conversation", null, "Texting with Nia"],
  ["call-interview", "A phone call", null],
  ["pet-vet", "A story about a pet", null],
  ["academy-families", "A staff course", "#go=course:families"],
  ["talk-doctor", "A hard conversation for staff", null]
];

/** The twelve chosen situations with their branch maps, and the totals across all situations. */
function collect() {
  const all = sources().map(source => source.graph),
    totals = { scenarios: all.length, decisions: 0, endings: 0, otherWays: 0 };
  // Counts the steps of every story: where it ends, where someone chooses, and the second answers a choice can have.
  for (const graph of all)
    // Every step of one story.
    for (const node of Object.values(graph.nodes)) {
      if (node.end) totals.endings++;
      else totals.decisions++;
      // Answers that can lead to more than one place.
      for (const choice of node.choices || []) totals.otherWays += E.responses(choice).length - 1;
    }
  /** One chosen situation: its branch map laid out as rows of dots. */
  const stories = PICKS.map(([id, kind, link, name]) => {
    const story = all.find(graph => graph.id === id);
    if (!story) throw Error("No such situation: " + id);
    const map = storyMap.layout(story, [E.begin(story)], []);
    return {
      id,
      kind,
      title: name || story.title,
      link,
      start: story.start,
      rows: map.rows,
      width: map.width,
      lines: map.lines.map(line => [line.from, line.to]),
      nodes: Object.fromEntries(
        /** One dot of the map: its place and what the step says. */
        map.dots.map(dot => {
          const node = story.nodes[dot.id];
          return [
            dot.id,
            {
              row: dot.row,
              x: dot.x,
              text: node.text,
              ...(node.time ? { time: node.time } : {}),
              ...(node.end
                ? { end: true }
                : {
                    choices: node.choices.map(choice => ({
                      label: choice.label,
                      // Some choices are only there because of something earlier.
                      ...(choice.needs || choice.unless ? { depends: true } : {}),
                      ways: E.responses(choice).map(way => [way.next, way.feedback])
                    }))
                  })
            }
          ];
        })
      )
    };
  });
  return { totals, stories };
}
module.exports = { collect, PICKS };
