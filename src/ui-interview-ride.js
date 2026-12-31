/** ui-interview-ride.js — Compare the interview and van times on one page. A question stays a question until the player agrees. */
/** @param {number} [round] Which situation to open with, from 0. */
function openInterviewRide(round) {
  "use strict";
  const { person } = hobbyPlay;
  const { ink, gold, teal, red, rect, circle, room, sheet, words, text, bigPhone, message, reply } = tripArt;
  const place = room("home", "#c6a37e");
  const blue = "#21579d";
  /** A small picture of the van on the timetable. No driver has arrived yet. */
  const van =
    rect(595, 30, 68, 34, gold, 8) +
    rect(651, 44, 34, 20, gold, 6) +
    rect(601, 36, 22, 12, blue, 3) +
    rect(630, 36, 22, 12, blue, 3) +
    [615, 668].map(x => circle(x, 64, 10, ink) + circle(x, 64, 4, "#fff")).join("");

  /** Both labels and numbers stay in their own columns. The paper has no touch targets. */
  function times(title, rows, color = blue) {
    return sheet(
      218,
      10,
      490,
      288,
      rect(226, 18, 474, 62, color, 6) +
        text(246, 60, title, 33, "#fff") +
        van +
        rows
          .map(([what, when], i) => {
            // Each row of the ride plan; the second row (the pickup) is yellow.
            const y = 90 + i * 65;
            return rect(235, y, 456, 60, i === 1 ? "#ffebb3" : "#c3f4f8", 8) + text(250, y + 42, what, 31) + words(588, y + 43, when, 35);
          })
          .join("")
    );
  }
  /** Nia stays for the whole call with the van service when the player asked with her. Leave room for the player's own chair or walker. */
  function scene({ step, withNia, home, how, ending, round, slot, driver }) {
    const together = (withNia && ["when", "time", "back", "plan"].includes(step)) || (step === "clash" && how === "help");
    const player = person("Player", together ? 76 : 108, 339, 240, false, step === "clash" && how === "call" ? "phone" : undefined);
    const base = place + player + (together ? person("Nia", 175, 339, 223) : "");
    const phone = (name, lines, answer) => base + bigPhone(name, teal, message(88, lines) + (answer ? reply(212, answer) : ""));
    // One Friday card. A question mark stays on a ride until someone confirms it.
    if (round === 3) {
      if (ending === "defer") return phone("Amina", ["Take your time.", "No rides booked."]);
      const p = interviewRideTrip.plans[slot];
      if (ending === "video") return phone("Amina", ["Waiting for a reply."], "Video at " + p.time + "?");
      if (step === "invites")
        return (
          base +
          times("One interview", [
            ["Friday", "Office"],
            ["First", "10 AM"],
            ["New", "2 PM"]
          ])
        );
      if (step === "building")
        return (
          base +
          times(
            "New place",
            [
              ["Where", "Library"],
              ["Interview", p.time],
              ["Old van", p.pickup + "?"]
            ],
            red
          )
        );
      if (step === "outbound")
        return (
          base +
          times("Library", [
            ["Van", p.pickup],
            ["Interview", p.time],
            ["Ride home", "?"]
          ])
        );
      if (step === "offers")
        return (
          base +
          times("Ride home?", [
            ["From", "Library"],
            ["Nia", p.back],
            ["Sam", p.back]
          ])
        );
      if (step === "confirm")
        return (
          base +
          times("My choice?", [
            ["Interview", p.time],
            ["Ride home", driver],
            ["Pickup", p.back + "?"]
          ])
        );
      return (
        room("library", "#c4a378") +
        player +
        times(
          "Library",
          [
            ["Interview", p.time],
            ["Finished", p.finish],
            [driver, p.back]
          ],
          teal
        )
      );
    }
    if (step === "change") return phone("Amina", ["Tomorrow at 10 AM", "Can we do 2 PM instead?"]);
    if (step === "write") return phone("Amina", ["Tomorrow at 2 PM", "instead of 10 AM."]);
    if (step === "check") return phone("Nia", ["I can only drive you", "in the morning."]);
    if (step === "day" || step === "reschedule") return phone("Amina", ["How about Friday", "at 10 AM?"]);
    if (step === "ride")
      return (
        base +
        times("My ride", [
          ["Pickup", "?"],
          ["Interview", "2 PM"],
          ["Ride home", "?"]
        ])
      );
    if (step === "when")
      return (
        base +
        times("Which one?", [
          ["Pickup", "2 PM?"],
          ["Arrive", "2 PM?"],
          ["Interview", "2 PM"]
        ])
      );
    if (step === "time")
      return (
        base +
        times("40 minutes", [
          ["Pickup", "2 PM"],
          ["Arrive", "2:40 PM"],
          ["Interview", "2 PM"]
        ])
      );
    if (step === "back")
      return (
        base +
        times("Ride home?", [
          ["Pickup", "1 PM"],
          ["Arrive", "1:40 PM"],
          ["Finish", "3 PM"]
        ])
      );
    if (step === "plan" || ending === "book" || ending === "hold") {
      const title = ending === "book" ? "Booked" : ending === "hold" ? "Not booked" : "Book rides?";
      return (
        base +
        times(
          title,
          [
            ["Pickup", "1 PM"],
            ["Interview", "2 PM"],
            ["Ride home", home]
          ],
          ending === "book" ? teal : blue
        )
      );
    }
    if (step === "late")
      return (
        base +
        times(
          "Running late",
          [
            ["Interview", "2 PM"],
            ["Arrive", "2:15 PM"],
            ["Ride home", "3:15 PM"]
          ],
          red
        )
      );
    if (["clash", "van", "short"].includes(step) || ["meet", "switch"].includes(ending)) {
      const early = step === "short" || ending === "meet";
      const title = ending ? "My new plan" : step === "clash" ? "Ride too early" : "New plan?";
      const ride = ending === "switch" ? "4 PM" : step === "van" ? "4 PM?" : "3:15 PM";
      return (
        base +
        times(
          title,
          [
            ["Arrive", "2:15 PM"],
            ["Finish", early ? "3 PM" : "3:30 PM"],
            ["Ride home", ride]
          ],
          ending ? teal : step === "clash" ? red : blue
        )
      );
    }
    if (ending === "cancel") return phone("Van service", ["Today’s rides", "are canceled."]);
    if (ending === "pass") return phone("Amina", ["Thanks for", "letting me know."]);
    if (ending === "think") return phone("Amina", ["Friday at 10 AM?", "Let me know."], "I’ll check.");
    return phone("Amina", ["Of course.", "Take your time."], "I’ll check.");
  }
  hobbyPlay.conversation({
    id: "interview-ride",
    title: "My interview time changed",
    round,
    trip: interviewRideTrip,
    scene,
    storyRound: 2,
    story: ["Booking a ride", "skill-ride-book"],
    reminder: () => "Practice only. No messages, calls or bookings."
  });
}
