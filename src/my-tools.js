/** My tools: AccessFlow's remaining self-advocacy tools (yes/no, what hurts, how I feel, I'm stuck,
 * change my plan, break plan, choice wheel, check in, About me, goals). Pure data and message rules;
 * messages are shown and read aloud, never sent anywhere. Only About me and goals are saved, in the browser. */
(() => {
  "use strict";
  // [id, label, emoji fallback, symbol file]
  const tools = [
    ["yesno", "Yes / No", "👍", "good"],
    ["hurt", "What hurts", "🤕", "stomach_ache"],
    ["feel", "How I feel", "🙂", "happy_man"],
    ["stuck", "I'm stuck", "🤔", "think_to"],
    ["change", "Change my plan", "🔄", "change_mind_to"],
    ["break", "Break plan", "⏲️", "timer_2"],
    ["wheel", "Choice wheel", "🎲", "dice_to"],
    ["checkin", "Check in", "👋", "hello"],
    ["about", "About me", "🪪", "man_face"],
    ["goals", "My goals", "⭐", "star"]
  ];
  const answers = [
    ["yes", "Yes", "👍", "good"],
    ["no", "No", "👎", "bad"],
    ["maybe", "Maybe", "🤔", "think_to"],
    ["unsure", "I don't know", "❓", "confused_man"],
    ["later", "Ask me later", "⏰", "clock"],
    ["time", "I need more time", "⏳", "timer_2"],
    ["again", "Say it again", "🔁", "talk_1_to"],
    ["show", "Show me", "👀", "look_to"]
  ];
  // [id, label, emoji, symbol, phrase]
  const body = [
    ["head", "Head", "👤", "head", "my head"],
    ["ear", "Ear", "👂", "ear", "my ear"],
    ["mouth", "Mouth / teeth", "👄", "mouth", "my mouth or teeth"],
    ["throat", "Throat", "🗣️", "throat", "my throat"],
    ["stomach", "Stomach", "🤢", "stomach", "my stomach"],
    ["chest", "Chest", "🫁", "chest_male", "my chest"],
    ["back", "Back", "🧍", "back", "my back"],
    ["arm", "Arm / hand", "💪", "arm", "my arm or hand"],
    ["leg", "Leg / foot", "🦵", "leg", "my leg or foot"],
    ["skin", "Skin", "✋", "skin", "my skin"]
  ];
  const sensations = [
    ["hurts", "Hurts"],
    ["sharp", "Sharp"],
    ["sore", "Sore"],
    ["burns", "Burns"],
    ["itchy", "Itchy"],
    ["hot", "Too hot"],
    ["cold", "Too cold"],
    ["numb", "Numb"]
  ];
  const painLevels = [
    ["little", "A little"],
    ["medium", "Medium"],
    ["lot", "A lot"],
    ["emergency", "Emergency"]
  ];
  const feelings = [
    ["happy", "Happy", "🙂", "happy_man"],
    ["sad", "Sad", "😢", "sad_man"],
    ["mad", "Mad", "😠", "angry_man"],
    ["worried", "Worried", "😟", "worried_man"],
    ["confused", "Confused", "😕", "confused_man"],
    ["tired", "Tired", "😴", "sleep_male_to"],
    ["sick", "Sick", "🤒", "headache"],
    ["excited", "Excited", "🤩", "excited_man"]
  ];
  const intensity = [
    ["little", "A little"],
    ["medium", "Medium"],
    ["lot", "A lot"],
    ["toomuch", "Too much"]
  ];
  const stuckReasons = [
    ["what", "I don't know what to do"],
    ["start", "I don't know where to start"],
    ["hard", "It feels too hard"],
    ["materials", "I need materials"],
    ["help", "I need help"],
    ["break", "I need a break"]
  ];
  const stuckHelps = [
    ["first", "Show me the first step", "Can you show me the first step?"],
    ["smaller", "Make it smaller", "Can we make it smaller?"],
    ["how", "Show me how", "Can you show me how?"],
    ["timer", "Start a timer", "Can we start a timer?"],
    ["choices", "Give me choices", "Can you give me choices?"],
    ["later", "Try later", "Can I try later?"]
  ];
  const changes = [
    ["later", "Move this later"],
    ["break", "Break first"],
    ["different", "Choose something different"],
    ["skip", "Skip this today"],
    ["time", "More time"],
    ["talk", "Talk with staff"]
  ];
  const breakChoices = [
    ["breathe", "Breathing", "🌬️", "blow_to"],
    ["music", "Music", "🎵", "music"],
    ["quiet", "Quiet", "🤫", "quiet"],
    ["sensory", "Sensory item", "🧸", "relax_2_to"],
    ["walk", "Walk", "🚶", "walk_to"],
    ["water", "Water", "💧", "water"]
  ];
  const breakMinutes = [2, 5, 10];
  const moods = [
    ["great", "Great"],
    ["okay", "Okay"],
    ["notgood", "Not so good"],
    ["help", "I need help"]
  ];
  const energy = [
    ["high", "High energy"],
    ["okay", "Okay energy"],
    ["low", "Low energy"]
  ];
  const needs = [
    ["nothing", "Nothing right now"],
    ["break", "A break"],
    ["help", "Help"],
    ["drink", "A drink"],
    ["bathroom", "The bathroom"],
    ["quiet", "Somewhere quiet"]
  ];
  const aboutFields = [
    ["likes", "Things I like"],
    ["helps", "What helps me"],
    ["hard", "Things that are hard"],
    ["ask", "How I ask for help"],
    ["yesno", "How I say yes or no"],
    ["breaks", "My break choices"],
    ["people", "My safe people"],
    ["sensory", "My sensory tools"]
  ];
  const MAX_ABOUT = 200,
    MAX_GOALS = 5,
    MAX_GOAL = 80,
    MAX_CHOICE = 30;

  const pick = (list, id) => list.find(item => item[0] === id);
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);

  /** "My stomach feels sharp. A lot." Emergency always ends with a request for help now. */
  function painMessage(partId, sensationId, levelId) {
    const part = pick(body, partId),
      feel = pick(sensations, sensationId),
      level = pick(painLevels, levelId);
    const lines = [];
    if (part) lines.push(cap(part[4]) + (!feel || feel[0] === "hurts" ? " hurts." : " feels " + feel[1].toLowerCase() + "."));
    else if (feel) lines.push(feel[0] === "hurts" ? "Something hurts." : "Something feels " + feel[1].toLowerCase() + ".");
    if (level)
      lines.push(
        { little: "Just a little.", medium: "Medium.", lot: "A lot.", emergency: "This is an emergency. I need help now." }[level[0]]
      );
    return { text: lines.join(" "), emergency: level?.[0] === "emergency" };
  }
  /** "I feel very worried." Strong or hard feelings suggest a calm option, never require one. */
  function feelingMessage(feelingId, levelId) {
    const feeling = pick(feelings, feelingId),
      level = pick(intensity, levelId);
    if (!feeling) return { text: "", calm: false };
    const name = feeling[1].toLowerCase();
    const text =
      {
        little: "I feel a little " + name + ".",
        medium: "I feel " + name + ".",
        lot: "I feel very " + name + ".",
        toomuch: "I feel too " + name + ". I need help to calm down."
      }[level?.[0]] || "I feel " + name + ".";
    return { text, calm: ["lot", "toomuch"].includes(level?.[0]) && !["happy", "excited"].includes(feeling[0]) };
  }
  /** The sentence for I'm stuck: why, and what would help. */
  function stuckMessage(reasonId, helpId) {
    const reason = pick(stuckReasons, reasonId),
      help = pick(stuckHelps, helpId);
    return ["I'm stuck.", reason ? reason[1] + "." : "", help ? help[2] : ""].filter(Boolean).join(" ");
  }
  /** A request to the support person; the schedule itself only changes when someone changes it. */
  function changeMessage(changeId, activity) {
    const what = activity || "my plan";
    return (
      {
        later: "Can I move " + what + " later?",
        break: "Can I take a break before " + what + "?",
        different: "Can I choose something different instead of " + what + "?",
        skip: "Can I skip " + what + " today?",
        time: "Can I have more time for " + what + "?",
        talk: "I want to talk with staff about " + what + "."
      }[changeId] || ""
    );
  }
  /** One sentence for a check-in from how I am, my energy and what I need. */
  function checkInMessage(moodId, energyId, needId) {
    const mood = pick(moods, moodId),
      level = pick(energy, energyId),
      need = pick(needs, needId);
    const lines = [];
    if (mood) lines.push(mood[0] === "help" ? "I need help." : "I feel " + mood[1].toLowerCase() + ".");
    if (level) lines.push("I have " + level[1].toLowerCase() + ".");
    if (need)
      lines.push(
        need[0] === "nothing" ? "I don't need anything right now." : "I need " + need[1].charAt(0).toLowerCase() + need[1].slice(1) + "."
      );
    return lines.join(" ");
  }

  /** Break timers are guides: they can be extended or ended early at any time. */
  function startBreak(minutes, now) {
    if (!breakMinutes.includes(minutes)) throw Error("Choose 2, 5 or 10 minutes.");
    return Object.freeze({ minutes, endsAt: now + minutes * 60000 });
  }
  const remaining = (timer, now) => Math.max(0, timer.endsAt - now);
  /** Adds minutes to a break, counting from now if the break had already ended. */
  const extend = (timer, minutes, now) =>
    Object.freeze({ minutes: timer.minutes + minutes, endsAt: Math.max(timer.endsAt, now) + minutes * 60000 });
  /** Milliseconds left, as minutes:seconds. */
  function clock(ms) {
    const total = Math.ceil(ms / 1000);
    return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
  }

  const clean = (value, max) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
  /** Wheel choices: 2 to 8 short, distinct names. */
  function wheelChoices(list) {
    const names = (Array.isArray(list) ? list : []).map(value => clean(value, MAX_CHOICE));
    if (names.length < 2 || names.length > 8) throw Error("Use 2 to 8 choices.");
    if (names.some(name => !name)) throw Error("Give every choice a name.");
    return Object.freeze(names);
  }
  const spin = (choices, random) => Math.min(choices.length - 1, Math.floor(random * choices.length));
  const defaultWheel = Object.freeze(["Music", "Walk", "Puzzle", "Draw"]);

  /** About me: short text per known field. Unknown fields are dropped. */
  function cleanAbout(data) {
    const out = {};
    // Keep each About me answer that is known, cut to its longest length.
    for (const [id] of aboutFields) {
      const value = clean(data?.[id], MAX_ABOUT);
      if (value) out[id] = value;
    }
    return out;
  }
  /** Goals: up to five short goals, each with a done mark the person controls. */
  function cleanGoals(list) {
    return (Array.isArray(list) ? list : [])
      .map(goal => ({ text: clean(goal?.text, MAX_GOAL), done: goal?.done === true }))
      .filter(goal => goal.text)
      .slice(0, MAX_GOALS);
  }
  /** My tools as text to save: About me, goals and the choice wheel, all cleaned. */
  function saveTools(about, goals, wheel) {
    return JSON.stringify({ version: 1, about: cleanAbout(about), goals: cleanGoals(goals), wheel: [...wheel] });
  }
  /** Never throws; unreadable data gives empty tools and the default wheel. */
  function restoreTools(raw) {
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {
      /* fall through */
    }
    if (!data || data.version !== 1) return { about: {}, goals: [], wheel: defaultWheel };
    let wheel = defaultWheel;
    try {
      wheel = wheelChoices(data.wheel);
    } catch {
      /* keep default */
    }
    return { about: cleanAbout(data.about), goals: cleanGoals(data.goals), wheel };
  }

  const api = {
    tools,
    answers,
    body,
    sensations,
    painLevels,
    feelings,
    intensity,
    stuckReasons,
    stuckHelps,
    changes,
    breakChoices,
    breakMinutes,
    moods,
    energy,
    needs,
    aboutFields,
    MAX_GOALS,
    painMessage,
    feelingMessage,
    stuckMessage,
    changeMessage,
    checkInMessage,
    startBreak,
    remaining,
    extend,
    clock,
    wheelChoices,
    spin,
    defaultWheel,
    cleanAbout,
    cleanGoals,
    saveTools,
    restoreTools
  };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.myToolsKit = api;
})();
