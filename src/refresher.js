/** Mix completed courses, taking one question per course before revisiting one.
 * The caller supplies the completed subset. No prompts, seeds or answers are persisted. */
const refresher = (() => {
  /** Picks refresher questions from the courses done, one from each course before any course repeats. */
  function pick(completedCourses, seed = Date.now()) {
    let state = seed >>> 0;
    /** The items in a shuffled order, from the seed. */
    const shuffle = items => {
      const copy = items.slice();
      // Shuffle with a seeded number maker, the Fisher–Yates way.
      for (let i = copy.length - 1; i > 0; i--) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const j = Math.floor((state / 4294967296) * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const pool = shuffle(completedCourses).map(c => ({ course: c, questions: shuffle(c.check) }));
    const seen = new Set(),
      items = [];
    // Take questions round and round the courses, one from each course in turn, until there are ten or none are left.
    while (pool.some(p => p.questions.length)) {
      // One question from each course, skipping one already asked.
      for (const { course, questions } of pool) {
        const check = questions.pop();
        if (!check || seen.has(check[0])) continue;
        seen.add(check[0]);
        items.push({ id: course.id, title: course.title, check });
        if (items.length === 10) return items;
      }
    }
    return items;
  }
  return { pick };
})();
if (typeof module === "object" && module.exports) module.exports = refresher;
