/** job-coach.js — Job coach mode: a supporter picks a job track and the tasks to practice; the app
 * makes a practice set and a printable checklist for the real job (with the person's own photos). */
const jobCoach = (() => {
  /** A practice set with only the chosen tasks, in routine order. */
  function buildSet(track, routine, taskLabels) {
    const tasks = routine.steps.filter(s => taskLabels.includes(s.label));
    return {
      track: track[0],
      title: track[1],
      routine: routine.id,
      tasks: tasks.map((s, i) => ({ label: s.label, emoji: s.emoji, index: routine.steps.indexOf(s) }))
    };
  }
  /** Checklist lines; a line has a photo slot when the person added their own photo for that step. */
  const checklist = (set, photoMap = {}) =>
    set.tasks.map(t => {
      const slot = "step:" + set.routine + ":" + t.index;
      return { text: t.label, emoji: t.emoji, photo: photoMap[slot] ? slot : null };
    });
  return { buildSet, checklist };
})();
if (typeof module === "object" && module.exports) module.exports = jobCoach;
else globalThis.jobCoach = jobCoach;
