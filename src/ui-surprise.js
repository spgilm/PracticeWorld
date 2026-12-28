/** ui-surprise.js — Today’s surprise, and the six before it (roadmap item 179). */
function openSurprise() {
  const D = dailySurprise,
    dialog = dayWorkspace.open("Today’s surprise"),
    page = el("div"),
    week = D.week(new Date());
  dialog.classList.add("lessons", "surprise");
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  const dayName = d => d.toLocaleDateString("en-US", { weekday: "long" });
  /** One day's surprise: what it is, with the days before and after. */
  function show(at, focus) {
    const { date, item } = week[at],
      h = el("h3", D.names[item.kind]),
      card = el("div", undefined, "surprise-card is-" + item.kind),
      answer = el("p", undefined, "surprise-answer"),
      old = el("details"),
      list = el("div", undefined, "lesson-choices");
    h.tabIndex = -1;
    answer.setAttribute("role", "status");
    if (item.pics) {
      const p = el("p", item.pics, "surprise-picture");
      p.setAttribute("aria-hidden", "true");
      if (item.kind === "riddle") p.hidden = true;
      card.append(p);
    }
    card.append(el("p", item.ask, "surprise-words"));
    if (item.answer)
      card.append(
        button(
          item.kind === "joke" ? "Tell me!" : "Show the answer",
          /** Shows the answer, with its picture, and reads it aloud. */
          e => {
            answer.textContent = item.answer;
            const p = card.querySelector(".surprise-picture");
            if (p) p.hidden = false;
            practiceAudio.readAuthored(item.answer);
          },
          "vs-primary"
        )
      );
    if (item.beat) {
      const row = el("div", undefined, "surprise-beat"),
        marks = item.beat.split(" ");
      row.setAttribute("aria-hidden", "true");
      // A mark for each beat: a clap, a stomp, or a rest.
      for (const b of marks) row.append(el("span", { 1: "👏", 2: "🦶", 0: "·" }[b]));
      let timer = null;
      card.append(
        row,
        button(
          "Show me the beat",
          /** Plays the beat three times, lighting each mark as it sounds. */
          () => {
            let i = 0;
            clearInterval(timer);
            /** Every 520 ms: light the next mark and play its sound. Stop after three times or when the window closes. */
            timer = setInterval(() => {
              [...row.children].forEach((n, k) => n.classList.toggle("is-now", k === i % marks.length));
              if (marks[i % marks.length] !== "0")
                globalThis.soundFx?.play(marks[i % marks.length] === "2" ? "thud" : "tap", { asked: true });
              if (++i >= marks.length * 3 || !dialog.open) {
                clearInterval(timer);
              }
            }, 520);
          },
          "vs-primary"
        )
      );
    }
    if (item.kind === "ask")
      card.append(
        button(
          "Copy it to send to someone",
          /** Copies the question so it can be sent to someone. */
          async () => {
            try {
              await navigator.clipboard.writeText(item.ask);
              announce("Copied.");
            } catch {
              announce("Copying isn’t working here.");
            }
          },
          "vs-primary"
        )
      );
    card.append(answer);
    /** A button for each other day this week. */
    week.forEach((w, i) => {
      if (i !== at)
        list.append(
          button((i ? dayName(w.date) : "Today") + ": " + D.names[w.item.kind].toLowerCase(), () => show(i, true), "lesson-entry")
        );
    });
    old.append(el("summary", "Other days this week"), list);
    page.replaceChildren(
      el("p", at ? dayName(date) : "Today, " + dayName(date), "vs-note"),
      h,
      card,
      authoredLineButton("Read aloud", () => item.ask),
      old,
      el("p", "There’s a new one each day. If you miss a day, it’s still here for a week.", "vs-note")
    );
    if (focus) h.focus();
    globalThis.practiceEvents?.emit("game-tried", { id: "surprise" });
  }
  show(0);
}
