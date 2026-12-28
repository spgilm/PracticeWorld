/**
 * story-paths.js — Adds more ways a story can go (roadmap items 216–230) without copying the story. The branches are in
 * story-paths-life.js, -places.js and -work.js. Lines that stay the same keep their recorded voice.
 */
const storyPaths = (() => {
  "use strict";
  /**
   * @param {object[]} stories Stories for engine.js. Changed in place.
   * @param {...Object<string,object>} sets Changes by story id. The keys are explained in story-paths-life.js. "*" changes the story
   * itself, such as its place.
   * @returns {object[]} The same list.
   */
  function apply(stories, ...sets) {
    const byId = new Map(stories.map(s => [s.id, s]));
    // Apply each change to its story: whole steps first, then single choices and words.
    for (const [id, { "*": whole, ...changes }] of sets.flatMap(set => Object.entries(set))) {
      const story = byId.get(id);
      if (!story) throw Error("No story to change: " + id);
      Object.assign(story, whole);
      // Whole steps first, so the other keys can change those, too.
      const [steps, parts] = [[], []];
      // Sort the changes: a key with . + or ~ changes part of a step; anything else is a whole step.
      for (const entry of Object.entries(changes)) (/[.+~]/.test(entry[0]) ? parts : steps).push(entry);
      story.nodes = Object.fromEntries(Object.entries({ ...story.nodes, ...Object.fromEntries(steps) }).filter(([, node]) => node));
      // Each part change: step.N changes choice N, step+ adds a choice, and step~ changes the step's own words or picture.
      for (const [key, value] of parts) {
        const [, step, index] = /^([\w-]+)(?:\.(\d+)|\+|~)$/.exec(key) || [],
          node = story.nodes[step];
        if (!node || (index && !node.choices?.[index])) throw Error("No such step: " + id + " " + key);
        if (key.endsWith("+")) story.nodes[step] = { ...node, choices: [...node.choices, value] };
        else if (key.endsWith("~")) story.nodes[step] = { ...node, ...value };
        else
          story.nodes[step] = {
            ...node,
            /** Only choice N changes: an array adds other ways it can go; an object changes the choice itself. */
            choices: node.choices.map((choice, i) =>
              i !== Number(index)
                ? choice
                : Array.isArray(value)
                  ? { ...choice, or: [...(choice.or || []), ...value] }
                  : { ...choice, ...value }
            )
          };
      }
      // A new line or picture for a step isn't another way to go.
      if (steps.length || parts.some(([key]) => !key.endsWith("~"))) story.branched = true;
    }
    return stories;
  }
  /** The same for a finished list: gives back new stories and leaves the old ones as they were. Ids that aren't in the list are skipped. */
  function grow(list, set) {
    const copies = list.map(story => ({ ...story })),
      mine = Object.fromEntries(Object.entries(set).filter(([id]) => copies.some(story => story.id === id)));
    return Object.freeze(apply(copies, mine).map(Object.freeze));
  }
  return { apply, grow };
})();
if (typeof module === "object" && module.exports) module.exports = storyPaths;
