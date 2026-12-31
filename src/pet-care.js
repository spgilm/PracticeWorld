/**
 * pet-care.js — Pets 2.0: your companion grows (young, grown, older) as you care for it on
 * different days, learns tricks through play, has a vet visit story and can come along on outings.
 * Saved in this browser. Nothing is lost by missing a day: care only ever adds up.
 */
const petCare = (() => {
  const KEY = "practiceworld.pet.v1";
  const kinds = ["cat", "dog", "rabbit", "bird", "guinea pig", "turtle"];
  const tricks = Object.freeze([
    ["sit", "Sit", 2],
    ["wave", "Wave a paw", 4],
    ["spin", "Spin around", 6],
    ["fetch", "Fetch a toy", 8],
    ["high-five", "High five", 10]
  ]);
  const pad = n => String(n).padStart(2, "0");
  const dayKey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  /** Where the pet's bed can stand: the middle of the bed in the pet room (hobby-art.js). The words are in pet-together.js. */
  const nests = Object.freeze({ window: [396, 288], shelf: [624, 320], tree: [104, 322] });
  const fresh = () => ({ kind: null, careDays: [], plays: 0, bring: false });
  /** Saved pet data made safe: unknown kinds and values fall back to a fresh pet. */
  function clean(raw) {
    const out = fresh();
    if (!raw || typeof raw !== "object") return out;
    if (kinds.includes(raw.kind)) out.kind = raw.kind;
    if (Array.isArray(raw.careDays))
      out.careDays = [...new Set(raw.careDays.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-400);
    if (Number.isInteger(raw.plays) && raw.plays >= 0) out.plays = Math.min(raw.plays, 9999);
    out.bring = raw.bring === true;
    // Only someone who picked a place for the bed has one.
    if (Object.hasOwn(nests, raw.nest)) out.nest = raw.nest;
    return out;
  }
  /** Young for the first 3 days of care, grown until day 10, then older. */
  const stage = days => (days < 3 ? "young" : days < 10 ? "grown" : "older");
  const learned = plays => tricks.filter(t => plays >= t[2]);
  /** One care action today. Returns the new state and any trick learned just now. */
  function care(state, action, date = new Date()) {
    const s = clean(state);
    if (!s.kind || !["play", "brush", "rest", "pet"].includes(action)) return { state: s, trick: null };
    const before = learned(s.plays).length;
    const next = { ...s, careDays: [...new Set([...s.careDays, dayKey(date)])].sort(), plays: s.plays + (action === "play" ? 1 : 0) };
    const now = learned(next.plays);
    return { state: next, trick: now.length > before ? now.at(-1) : null };
  }
  /** Session-only room state. Time away never changes the saved pet. */
  const roomStart = () => ({ away: false, handled: 0 });
  /** What happens in the pet's room: invite it over, sit together, or give it space when it is away. */
  function roomAction(room, id) {
    if (id === "invite") return { room: roomStart(), care: null, words: "Your pet comes over when it is ready." };
    if (id === "sit") return { room, care: null, words: "You sit together quietly." };
    if (room.away) return { room, care: null, words: "Your pet is taking some space. You can sit or invite it back." };
    if (id === "rest") return { room: { away: true, handled: 0 }, care: id, words: "Your pet is resting." };
    if (!["pet", "brush", "play"].includes(id)) return { room, care: null, words: "You can just visit." };
    const handled = room.handled + 1,
      away = handled >= 3,
      words = { pet: "You gently pet your companion.", brush: "You gently brush your companion.", play: "Your pet plays with you." }[id];
    return { room: { away, handled }, care: id, words: words + (away ? " Your pet walks to its bed for a rest." : "") };
  }
  /** What happens when someone just sits with a pet. It changes with the day and counts for nothing (item 418). */
  const quiet = Object.freeze({
    cat: ["The cat sits next to you and shuts its eyes.", "The cat looks out of the window. You look, too."],
    dog: ["The dog puts its head on your foot.", "The dog sighs and stretches out next to you."],
    rabbit: ["The rabbit chews slowly and watches you.", "The rabbit hops once and sits down again."],
    bird: ["The bird sings three notes and stops.", "The bird fluffs up and gets round."],
    "guinea pig": ["The guinea pig makes small happy sounds.", "The guinea pig hides in the hay. One eye looks out."],
    turtle: ["The turtle takes four steps. It’s in no hurry.", "The turtle puts out its neck in the sun."]
  });
  const near = (kind, date = new Date()) => (quiet[kind] || ["You sit quietly for a while."])[date.getDate() % (quiet[kind]?.length || 1)];
  const choose = (state, kind) => ({ ...clean(state), kind: kinds.includes(kind) ? kind : null });
  const vetVisit = Object.freeze({
    id: "pet-vet",
    title: "A visit to the vet",
    group: "town",
    setting: "clinic",
    cast: ["Priya"],
    card: "Vet visit · Yearly checkup · Bring the pet carrier.",
    start: "start",
    nodes: {
      start: {
        text: "It's your pet's yearly checkup. Your pet doesn't want to go in the carrier.",
        choices: [
          {
            label: "Put a favorite blanket in the carrier",
            next: "calm",
            feedback: "Your pet sniffs the blanket and walks in.",
            or: [{ next: "nope", feedback: "Your pet sniffs the blanket and walks away." }]
          },
          { label: "Push your pet in quickly", next: "scared", feedback: "Your pet gets scared and hides under the bed." }
        ]
      },
      nope: {
        text: "Your appointment is in 40 minutes. The ride takes 20.",
        choices: [
          {
            label: "Put a treat inside and wait next to it",
            next: "calm",
            feedback: "After a few minutes, your pet walks in for the treat."
          },
          { label: "Push your pet in quickly", next: "scared", feedback: "Your pet gets scared and hides under the bed." }
        ]
      },
      calm: {
        text: "At the vet, Priya asks if your pet has been eating normally.",
        choices: [
          {
            label: "Say yes, and mention it drinks a lot of water lately",
            next: "tell",
            feedback: "Priya writes that down. “Good to know. We'll check it.”",
            or: [{ next: "test", feedback: "Priya feels your pet's belly and thinks for a moment." }]
          },
          {
            label: "Just say yes",
            next: "short",
            feedback: "Priya nods and starts the checkup.",
            or: [{ next: "remember", feedback: "Priya finds nothing. At home, you remember all the water your pet drank." }]
          }
        ]
      },
      scared: {
        text: "You're running late now.",
        choices: [
          { label: "Call the vet and say you'll be 15 minutes late", next: "call", feedback: "The front desk says that's fine." },
          {
            label: "Sit on the floor and wait",
            next: "calm",
            feedback: "You talk softly. Your pet comes out, and you get there just in time."
          },
          { label: "Skip the appointment", next: "skip", feedback: "You'll need to book a new time." }
        ]
      },
      test: {
        text: "“I'd like to do a blood test,” says Priya. “It costs $60 more.”",
        choices: [
          {
            label: "Ask what the test is for",
            next: "why",
            feedback: "“It shows if the kidneys work well,” says Priya. “It's good to know early.”"
          },
          {
            label: "Say you need to think about the money",
            next: "money",
            feedback: "“That's okay,” says Priya. “It can wait until next week.”"
          },
          {
            label: "Do the test today",
            next: "result",
            feedback: "It is one small needle. Your pet gets a treat.",
            or: [{ next: "clear", feedback: "It is one small needle. Your pet doesn't even look up." }]
          }
        ]
      },
      why: {
        text: "Now you know what the test is for. It's your decision.",
        choices: [
          { label: "Do the test today", next: "result", feedback: "It is one small needle. Your pet gets a treat." },
          { label: "Come back for it next week", next: "money", feedback: "“No problem,” says Priya. She writes down the price for you." }
        ]
      },
      money: {
        time: "That evening",
        at: "home",
        with: ["Player"],
        text: "You look at your money. You have $45 for your pet this month.",
        choices: [
          {
            label: "Ask the clinic if you can pay in two parts",
            next: "parts",
            feedback: "“Yes. $30 now and $30 next month,” says the front desk."
          },
          {
            label: "Ask someone you trust to help you plan it",
            next: "parts",
            feedback: "You look at the numbers together. You can save the rest by Friday."
          },
          {
            label: "Wait, and write down how much your pet drinks",
            next: "watch",
            feedback: "You fill the bowl to the same line every morning."
          }
        ]
      },
      result: {
        time: "Two days later",
        at: "home",
        with: ["Player"],
        text: "Priya calls. “The kidneys are a little weak. Special food helps a lot.”",
        choices: [
          { label: "Ask what food to buy, and write it down", next: "food", feedback: "Priya spells the name for you." },
          { label: "Say you need a minute", next: "minute", feedback: "“Of course,” says Priya. “It's a lot to hear.”" }
        ]
      },
      minute: {
        text: "You sit down next to your pet. Priya is still on the phone.",
        choices: [
          {
            label: "Ask, “Will my pet be okay?”",
            next: "food",
            feedback: "“With the right food, most pets do well for years,” says Priya."
          },
          {
            label: "Ask her to send it in a message",
            next: "food",
            feedback: "The message comes a few minutes later. You can read it slowly."
          }
        ]
      },
      remember: {
        at: "home",
        with: ["Player"],
        text: "The water bowl is empty again. The clinic is still open.",
        choices: [
          { label: "Call the clinic now", next: "monday", feedback: "“I'm glad you called,” says Priya. “Can you come on Monday?”" },
          { label: "Wait for the next checkup", next: "waited", feedback: "The next checkup is a year away." }
        ]
      },
      tell: { text: "Priya checks everything. Your pet is healthy, and the water is normal for the hot weather.", end: true },
      short: { text: "The checkup goes well. Next time you'll mention anything new you notice.", end: true },
      call: { text: "You arrive a little late. The checkup goes fine.", end: true },
      clear: { text: "Two days later, Priya calls. Everything is normal. Now you know for sure.", end: true },
      parts: { text: "The test is next week. You have a plan to pay for it, and your pet has you.", end: true },
      watch: { text: "It gets cooler, and your pet drinks less. You keep your notes and show Priya next time.", end: true },
      food: { text: "Your pet likes the new food. You found it early because you told Priya what you saw.", end: true },
      monday: { text: "Priya checks your pet again on Monday. It's fine to call when you remember something later.", end: true },
      waited: { text: "Two weeks later you call after all. Priya says you can always call between checkups.", end: true },
      skip: { text: "You book a new appointment for next week, and try the blanket trick.", end: true }
    }
  });
  const E = (x, y, rx, ry, c, t = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${t}/>`,
    P = (d, c) => `<path d="${d}" fill="${c}"/>`,
    L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  /** An eye at x, y: open as a dot, or shut as a curve. */
  const eye = (x, y, shut, r = 3.6) =>
    shut
      ? L(`M${x - 4} ${y}Q${x} ${y + 4} ${x + 4} ${y}`, "#1b2150", 2.2)
      : E(x, y, r, r * 1.15, "#1b2150") + E(x + 1.2, y - 1.5, 1.3, 1.3, "#ffffff");
  /** Pets with a shape of their own. Each sits on the same floor line as the others. */
  const small = {
    /** A bird on a perch. `shut` closes its eyes. */
    bird: shut =>
      L("M-22 36H22", "#8a5a3c", 5) +
      P("M8 10Q26 34 20 52L4 26Z", "#1f7a5c") +
      E(0, 0, 20, 27, "#3fa66b") +
      E(-2, 8, 13, 17, "#c9e88f") +
      E(0, -32, 17, 16, "#f2d64b") +
      P("M-14 -6Q-28 12 -14 24Q-4 12 -14 -6Z", "#2b8a57") +
      P("M-4 -31L-13 -25L-3 -22Z", "#e8743b") +
      eye(-7, -36, shut, 2.8) +
      eye(6, -36, shut, 2.8) +
      E(12, -27, 4, 3, "#e08ab0") +
      L("M-6 27V35M6 27V35", "#c98a4b", 3.4),
    /** A guinea pig. `shut` closes its eyes. */
    "guinea pig": shut =>
      E(6, 14, 36, 23, "#f4efe6") +
      P("M6 -9Q42 -8 42 14Q42 34 20 36Q6 20 6 -9Z", "#c98a4b") +
      E(-22, 2, 22, 20, "#8a5a3c") +
      P("M-26 -18Q-20 -10 -21 20Q-34 20 -40 8Q-40 -10 -26 -18Z", "#f4efe6") +
      E(-8, -13, 8, 7, "#c98a4b") +
      E(-8, -12, 5, 4, "#f0a8a0") +
      eye(-15, -2, shut) +
      eye(-32, -1, shut, 3) +
      E(-36, 7, 4, 3, "#e79a93") +
      L("M-36 11Q-33 14 -29 12", "#1b2150", 1.6) +
      E(-14, 35, 7, 4, "#e8b3a4") +
      E(24, 36, 7, 4, "#e8b3a4"),
    /** A turtle. `shut` closes its eyes. */
    turtle: shut =>
      E(30, 30, 10, 7, "#6fa35a") +
      E(-18, 31, 10, 8, "#6fa35a") +
      P("M36 22L50 28L36 30Z", "#6fa35a") +
      P("M-34 24Q-32 -20 4 -22Q40 -20 42 24Q4 34 -34 24Z", "#8a5a3c") +
      P("M-26 18Q-22 -12 4 -14Q30 -12 34 18Q4 25 -26 18Z", "#a8713b") +
      L("M4 -14V20M-14 -4L22 -4M-12 14L-6 -8M20 14L14 -8", "#6d4232", 3) +
      E(-42, 4, 15, 13, "#7fb56a") +
      P("M-36 12Q-28 20 -30 26L-40 22Z", "#7fb56a") +
      eye(-46, 1, shut, 3) +
      L("M-52 9Q-47 13 -41 11", "#1b2150", 1.7)
  };
  /** Small SVG art for a pet, sized by stage. Shapes only; no user text. */
  function art(kind, stageName = "grown", asleep = false) {
    const scale = { young: 0.7, grown: 0.9, older: 1 }[stageName] || 0.9;
    if (small[kind])
      return (
        '<g class="scene-pet" data-pet="' +
        kind +
        '" data-stage="' +
        stageName +
        '" transform="scale(' +
        scale +
        ')">' +
        E(0, 38, 38, 6, "#10233822") +
        small[kind](asleep) +
        "</g>"
      );
    const [fur, light, deep] = {
      cat: ["#d08a4c", "#f2cfa2", "#a8652f"],
      dog: ["#8a5a3c", "#d9b48c", "#5a3a28"],
      rabbit: ["#d9d2c7", "#ffffff", "#b3a899"]
    }[kind] || ["#8a5a3c", "#d9b48c", "#5a3a28"];
    const ink = "#1b2150",
      shape = (d, c) => '<path d="' + d + '" fill="' + c + '"/>',
      dot = (x, y, rx, ry, c) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>',
      stroke = (d, c, w) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    const tail =
      {
        cat: stroke("M26 26Q54 24 48 -2Q44 -16 52 -24", fur, 9) + stroke("M49 -16Q48 -20 52 -24", deep, 9),
        dog: stroke("M24 20Q46 14 48 -8", fur, 10),
        rabbit: dot(27, 20, 11, 10, light)
      }[kind] || "";
    const ears =
      {
        cat:
          shape("M-22 -48L-20 -74L-3 -60ZM22 -48L20 -74L3 -60Z", fur) + shape("M-18 -55L-17 -67L-8 -60ZM18 -55L17 -67L8 -60Z", "#f0a8a0"),
        dog: shape("M-18 -58Q-36 -56 -34 -30Q-32 -16 -22 -24Q-18 -40 -14 -52ZM18 -58Q36 -56 34 -30Q32 -16 22 -24Q18 -40 14 -52Z", deep),
        rabbit: dot(-10, -80, 8, 26, fur) + dot(10, -80, 8, 26, fur) + dot(-10, -78, 4, 19, "#f0b7b7") + dot(10, -78, 4, 19, "#f0b7b7")
      }[kind] || "";
    const marks =
      {
        cat:
          stroke("M-6 -61V-54M0 -62V-54M6 -61V-54", deep, 2.6) +
          stroke("M-15 -34L-31 -37M-15 -31L-30 -29M15 -34L31 -37M15 -31L30 -29", "#7a4a26", 1.3),
        dog: shape("M6 -56Q22 -58 20 -38Q12 -34 5 -42Z", light),
        rabbit: dot(-13, -32, 5, 3, "#f0b7b7") + dot(13, -32, 5, 3, "#f0b7b7")
      }[kind] || "";
    // Sitting up and looking at you: body, chest, front legs, then the head.
    return (
      '<g class="scene-pet" data-pet="' +
      kind +
      '" data-stage="' +
      stageName +
      '" transform="scale(' +
      scale +
      ')">' +
      dot(0, 37, 38, 6, "#10233822") +
      tail +
      shape("M-30 34Q-40 8 -22 -12Q-10 -24 0 -24T22 -12Q40 8 30 34Q0 42 -30 34Z", fur) +
      shape("M-13 28Q-17 0 0 -16Q17 0 13 28Z", light) +
      stroke("M-10 10V31M10 10V31", fur, 12) +
      dot(-11, 34, 9, 5, light) +
      dot(11, 34, 9, 5, light) +
      (kind === "dog" || kind === "rabbit" ? ears : "") +
      dot(0, -41, 24, 21, fur) +
      (kind === "cat" ? ears : "") +
      marks +
      dot(0, -32, 12, 9, stageName === "older" ? "#fffaf0" : light) +
      (asleep
        ? stroke("M-13 -43Q-9 -39 -5 -43M5 -43Q9 -39 13 -43", ink, 2.2)
        : dot(-9, -44, 3.6, 4.2, ink) +
          dot(9, -44, 3.6, 4.2, ink) +
          '<circle cx="-7.8" cy="-45.6" r="1.3" fill="#ffffff"/><circle cx="10.2" cy="-45.6" r="1.3" fill="#ffffff"/>') +
      dot(0, -36, kind === "dog" ? 4.6 : 3.2, kind === "dog" ? 3.4 : 2.4, kind === "dog" ? ink : "#c9605a") +
      stroke("M0 -33Q-1 -29 -5 -29M0 -33Q1 -29 5 -29", ink, 1.6) +
      shape("M-17 -23Q0 -13 17 -23L15 -17Q0 -8 -15 -17Z", { cat: "#305f91", dog: "#c9503f", rabbit: "#196c69" }[kind] || "#c9503f") +
      '<circle cx="0" cy="-12" r="4" fill="#edc461"/></g>'
    );
  }
  /** The pet from this device, cleaned, or a new one. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return fresh();
    }
  };
  /** Saves the pet after cleaning it. Returns false when the browser won't store it. */
  const save = state => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(state)));
    } catch {}
  };
  return {
    roomStart,
    roomAction,
    near,
    KEY,
    kinds,
    nests,
    tricks,
    dayKey,
    fresh,
    clean,
    stage,
    learned,
    care,
    choose,
    vetVisit,
    art,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = petCare;
else globalThis.petCare = petCare;
