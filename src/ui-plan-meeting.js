/** ui-plan-meeting.js — A meeting table, a plan with one line that matters, and the same plan at home. */
/** @param {number} [round] Which situation to open with, from 0. */
function openPlanMeeting(round) {
  "use strict";
  const { person, bubble, playerWheels } = hobbyPlay;
  const ink = "#16344c",
    paper = "#fffaf0",
    gold = "#ffc955",
    teal = "#176968",
    red = "#b8352f";
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const words = (x, y, t, size = 34, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const room = (kind, floor) =>
    sceneWithPeople(kind, "plan-" + kind, [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, floor);
  /** The meeting room, with a clean whiteboard behind the table, so that faces and words stand out. */
  const hall = room("centerhall", "#cfc6b6") + rect(292, 34, 414, 208, ink, 10) + rect(300, 42, 398, 192, "#eef5f6", 5);
  const chair = x =>
    rect(x - 46, 206, 92, 92, "#7b5237", 12) + rect(x - 38, 214, 76, 50, "#a3704a", 8) + rect(x - 48, 292, 96, 15, "#5f3d28", 5);
  /** The player's own chair, or the one they bring. */
  const seated = (x, doing) => (playerWheels() ? "" : chair(x)) + person("Player", x, playerWheels() ? 339 : 322, 246, true, doing);
  /** Someone on the far side of the table: head, shoulders and hands, never floating above it. */
  const across = (name, x, doing) =>
    `<svg width="720" height="246" viewBox="0 0 720 246">${chair(x)}${person(name, x, 322, 246, true, doing)}</svg>`;
  const table = x =>
    rect(x + 22, 262, 16, 66, "#5f3d28", 4) +
    rect(690 - 16, 262, 16, 66, "#5f3d28", 4) +
    rect(x, 238, 712 - x, 28, "#5f3d28", 10) +
    rect(x, 238, 712 - x, 19, "#b07c50", 9);
  const sheet = (x, y, w, h, art) => rect(x, y, w, h, ink, 12) + rect(x + 7, y + 7, w - 14, h - 14, paper, 7) + art;
  const pen = (x, y) => line(`M${x} ${y}l26 -40`, ink, 14) + line(`M${x + 3} ${y - 5}l20 -31`, gold, 7);
  const pin = (x, y) =>
    `<path d="M${x} ${y}c-10 0-11 12-7 20c5 11-12 20-12 39c0 13 6 21 10 25h18c4-4 10-12 10-25c0-19-17-28-12-39c4-8 3-20-7-20Z" fill="#fff" stroke="${ink}" stroke-width="5"/>` +
    line(`M${x - 6} ${y + 23}h12`, red, 6);
  /** Page four: a pin and a ball, a bigger 4 than any page has, and what happened to the line. */
  const pageFour = (x, y, mark) =>
    sheet(
      x,
      y,
      164,
      158,
      words(x + 36, y + 44, "4", 36, teal) +
        (mark === "no" ? words(x + 104, y + 48, "No", 46, red) : line(`M${x + 66} ${y + 32}h74`, "#9fb2bd", 8)) +
        pin(x + 54, y + 58) +
        circle(x + 110, y + 118, 26, "#385a93") +
        circle(x + 103, y + 109, 4, paper) +
        circle(x + 115, y + 107, 4, paper) +
        circle(x + 111, y + 119, 4, paper) +
        (mark === "out" ? line(`M${x + 24} ${y + 138}L${x + 142} ${y + 58}`, red, 13) : "")
    );
  /** The bus line on Jamie's page: written about someone, empty, or in that person's own words. */
  const busNote = (x, y, mark) =>
    sheet(
      x,
      y,
      150,
      126,
      rect(x + 22, y + 26, 74, 52, gold, 9) +
        rect(x + 29, y + 33, 17, 18, "#bfe3ea", 3) +
        rect(x + 51, y + 33, 17, 18, "#bfe3ea", 3) +
        rect(x + 73, y + 33, 17, 18, "#bfe3ea", 3) +
        circle(x + 40, y + 80, 9, ink) +
        circle(x + 78, y + 80, 9, ink) +
        (mark === "no" ? line(`M${x + 20} ${y + 86}L${x + 100} ${y + 22}`, red, 9) : "") +
        (mark === "yes" ? line(`M${x + 104} ${y + 58}l10 12 18-28`, teal, 9) : "") +
        (mark === "phones"
          ? line(`M${x + 106} ${y + 62}v-8a13 13 0 0 1 26 0v8`, teal, 6) +
            rect(x + 101, y + 56, 10, 20, teal, 4) +
            rect(x + 127, y + 56, 10, 20, teal, 4)
          : "") +
        (mark === "empty" ? words(x + 118, y + 72, "?", 48, teal) : "") +
        line(`M${x + 24} ${y + 104}h${mark === "empty" ? 34 : 100}`, mark === "empty" ? "#9fb2bd" : ink, 7)
    );
  /** What goes on the plan, as a picture: a screen, two friends, or a day that stays the same. */
  const wish = (x, y, id) =>
    sheet(
      x,
      y,
      176,
      150,
      id === "films"
        ? rect(x + 26, y + 26, 124, 76, ink, 8) +
            `<path d="M${x + 76} ${y + 44}l30 20-30 20Z" fill="${gold}"/>` +
            line(`M${x + 44} ${y + 124}h88`, teal, 9)
        : id === "friends"
          ? circle(x + 60, y + 52, 19, "#a8714f") +
            circle(x + 116, y + 52, 19, "#edc19e") +
            `<path d="M${x + 30} ${y + 112}q0-36 30-36t30 36ZM${x + 86} ${y + 112}q0-36 30-36t30 36Z" fill="${teal}"/>` +
            line(`M${x + 44} ${y + 126}h88`, teal, 7)
          : `<path d="M${x + 88} ${y + 36}l46 38h-12v40h-68v-40h-12Z" fill="${teal}"/>` +
            rect(x + 78, y + 84, 20, 30, gold, 3) +
            line(`M${x + 44} ${y + 126}h88`, ink, 7)
    );
  /** Jamie's drawing: a person, a way to go, and the town at the end of it. */
  const drawing = (x, y) =>
    sheet(
      x,
      y,
      196,
      134,
      circle(x + 40, y + 48, 14, "#c48d68") +
        `<path d="M${x + 19} ${y + 98}q0-30 21-30t21 30Z" fill="${teal}"/>` +
        line(`M${x + 72} ${y + 76}h34m-12-12l12 12-12 12`, ink, 7) +
        rect(x + 122, y + 52, 26, 48, "#385a93", 3) +
        rect(x + 150, y + 34, 28, 66, red, 3) +
        rect(x + 129, y + 60, 12, 10, gold) +
        rect(x + 158, y + 44, 12, 10, gold) +
        rect(x + 158, y + 64, 12, 10, gold)
    );
  const myCard = rect(200, 172, 146, 86, ink, 14) + rect(207, 179, 132, 72, gold, 9) + words(273, 226, "Ask me", 31);

  /** A bubble wide enough for its words, kept inside the picture. */
  function says(text, toX, y = 6, toY = 92) {
    const w = Math.max(130, 64 + 19.5 * text.length);
    return bubble(text, Math.max(8, Math.min(712 - w, toX - w / 2)), y, w, toX, toY);
  }
  /** Round 1: two people talk to each other. When Jamie hears it, she moves her chair across the picture. */
  function talkedAbout({ step, ending, how }) {
    if (ending === "after")
      return hall + across("Jamie", 560) + table(440) + seated(120) + busNote(250, 112, "yes") + says("Thank you.", 560);
    if (step !== "turned" && step !== "done")
      return (
        hall +
        across("Jamie", 482, "think") +
        across("Drew", 626, "point") +
        table(390) +
        seated(120) +
        busNote(222, 112, step === "listen" ? "no" : undefined) +
        says(step === "listen" ? "No bus." : "Too loud.", 626)
      );
    const page = { like: "yes", loud: "phones", unsure: "empty" }[ending];
    return (
      hall +
      across("Drew", 640, ending === "loud" ? "wave" : undefined) +
      table(520) +
      seated(120) +
      chair(432) +
      person("Jamie", 432, 322, 246, true) +
      (page ? busNote(208, 150, page) : how === "card" ? myCard : "") +
      (ending === "loud" ? says("Headphones?", 640) : says({ like: "You like it.", unsure: "That’s fine." }[ending] || "How is it?", 428))
    );
  }
  /** Round 2: long words get a long bubble, and a drawing makes it short. */
  function hardWords({ step, ending, how }) {
    const puzzled = step === "hard" || step === "still";
    return (
      hall +
      across("Jamie", 482, step === "plain" ? "out" : undefined) +
      across("Drew", 626, step === "still" ? "shrug" : undefined) +
      table(390) +
      seated(120, puzzled ? "think" : undefined) +
      (step === "plain" && how === "draw" ? drawing(192, 126) : "") +
      (ending ? wish(204, 116, ending) : "") +
      says(
        { hard: "Functional outcomes…", still: "Assess your function?", plain: "What do you want?" }[step] || "Got it.",
        step === "still" ? 626 : 482
      )
    );
  }
  /** A phone in a call, with nobody's number on it. */
  const phone = (x, y) =>
    rect(x, y, 66, 104, ink, 13) +
    rect(x + 7, y + 9, 52, 76, "#aee6dd", 7) +
    circle(x + 33, y + 94, 5, paper) +
    line(`M${x + 22} ${y + 34}q-4 18 22 32`, teal, 11);
  /** At home on the sofa, or beside it in their own chair. */
  function readAtHome(ending) {
    const friend = ending === "friend",
      x = friend ? 640 : 590;
    return (
      room("home", "#baa692") +
      (friend ? person("Nia", 528, 316, 243, true) : "") +
      person("Player", x, playerWheels() ? 337 : 316, 243, true) +
      pageFour(ending === "call" ? 210 : 262, 124, ending === "write" ? "no" : ending === "call" ? "out" : undefined) +
      (ending === "write" ? pen(436, 270) : "") +
      (ending === "call" ? phone(414, 150) + says("We can change it.", 447, 30, 132) : "") +
      (friend ? says("“Loves to cook.”", 528) : "")
    );
  }
  /** Round 3: the page is big, because the page is what this is about. */
  function toSign({ step, ending }) {
    if (step === "athome" || ["call", "write", "friend"].includes(ending)) return readAtHome(ending);
    const first = step === "sign",
      cover =
        words(316, 176, "My plan", 34, teal) +
        line("M262 200h108M262 222h108", "#9fb2bd", 7) +
        line("M290 254h80", ink, 5) +
        line("M262 242l13 13m0-13l-13 13", red, 6);
    return (
      hall +
      across("Jamie", 580, first ? "point" : undefined) +
      table(462) +
      seated(120) +
      (first ? sheet(250, 100, 164, 158, "") + sheet(242, 108, 164, 158, "") + sheet(234, 116, 164, 158, cover) + pen(388, 278) : "") +
      (first ? "" : pageFour(238, 116, ending === "change" ? "out" : undefined)) +
      says(first ? "Sign here?" : { change: "What instead?", notyet: "Friday?" }[ending] || "Page four.", 580)
    );
  }
  hobbyPlay.conversation({
    id: "plan-meeting",
    title: "At my plan meeting",
    round,
    trip: planMeetingTrip,
    scene: state => [talkedAbout, hardWords, toSign][state.round](state),
    story: ["What’s in my plan?", "skill-st-plan"],
    source: ["The U.S. rule for Medicaid support plans", "https://www.law.cornell.edu/cfr/text/42/441.301"],
    reminder: ({ round, step }) =>
      round === 0
        ? "You choose who comes to your meeting."
        : round === 1
          ? "Your plan should be in words you understand."
          : step === "sign"
            ? "You can ask for time before you sign."
            : "You can ask for a change, also after you sign."
  });
}
