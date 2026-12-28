/** workday-sim.js — A full workday: get there, clock in, four tasks from your job track, a break,
 * a change, asking for help and clocking out. Every step has one good choice and two others. */
const workdaySim = (() => {
  /** One step of the workday: its kind, the question, the good choice, two others and why. */
  const step = (kind, prompt, good, others, why) => ({
    kind,
    prompt,
    choices: [{ label: good, good: true }, ...others.map(label => ({ label, good: false }))],
    why
  });
  /** A day for a track: [id,title,goal,routine,...] from job-community.js and its routine from day.js. */
  function build(track, routine, seed = 1) {
    const [id, title] = track,
      tasks = routine.steps.slice(0, 4);
    const rotate = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
    const steps = [
      step(
        "travel",
        "Your shift starts at 9. The bus takes 25 minutes. When do you leave?",
        "8:25, with a few minutes to spare",
        ["8:55", "9:00"],
        "Leaving early gives you time if the bus is late."
      ),
      step(
        "clock-in",
        "You arrive. What first?",
        "Say hello and clock in",
        ["Start working right away", "Check my phone in the break room"],
        "Clocking in makes sure you get paid."
      ),
      /** One step for each of the four tasks from the job track. */
      ...tasks.map((t, i) =>
        step(
          "task",
          "Task " + (i + 1) + ": " + t.label + ".",
          "Do it carefully, then check it",
          ["Skip it", "Do it as fast as I can"],
          "Careful work is good work."
        )
      ),
      step(
        "break",
        "It's break time.",
        "Take my break and come back on time",
        ["Skip my break", "Take a longer break"],
        "Breaks are yours, and coming back on time matters."
      ),
      step(
        "change",
        "Your supervisor asks you to switch to a new task.",
        "Say “Okay” and ask how to do it",
        ["Say “That's not my job”", "Ignore it"],
        "Changes happen. Asking how keeps you safe and right."
      ),
      step(
        "help",
        "You're not sure how to do the new task.",
        "Ask for help",
        ["Guess", "Leave it undone"],
        "Asking for help is a work skill."
      ),
      step(
        "clock-out",
        "Your shift is over.",
        "Clean up, tell my supervisor what I finished and clock out",
        ["Leave without clocking out", "Clock out and leave a mess"],
        "Finishing well is part of the job."
      )
    ];
    return { track: id, title, steps: steps.map((s, i) => ({ ...s, choices: rotate(s.choices, (seed + i) % 3) })) };
  }
  /** Scoring is just a summary of good choices, never a grade. */
  function summary(day, picks) {
    const good = picks.filter((p, i) => day.steps[i]?.choices[p]?.good).length;
    return {
      good,
      total: day.steps.length,
      message:
        good === day.steps.length ? "A great day at work!" : "You finished the day. Look back at the steps marked “Try this next time.”"
    };
  }
  return { build, summary };
})();
if (typeof module === "object" && module.exports) module.exports = workdaySim;
else globalThis.workdaySim = workdaySim;
