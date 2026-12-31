"use strict";
/** Interview studio: practice questions with starters and feedback, a mock interview, and a printable strengths sheet. */
function openInterviewStudio() {
  const K = interviewKit,
    KEY = "practiceworld.interview.v1";
  const dialog = dayWorkspace.open("Interview studio");
  dialog.classList.add("lessons", "interview-studio", "is-wide");
  const body = el("div");
  // The camera and the clock, used by "See myself". They are set up before the tabs, which open a page right away.
  let live = null,
    clock = null;
  let cameraRun = 0;
  const urls = [];
  /** Drop every playback link when leaving its screen, even while the studio stays open. */
  function release() {
    for (const url of urls.splice(0)) URL.revokeObjectURL(url);
  }
  let profile = K.cleanProfile(null);
  try {
    profile = K.cleanProfile(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    /* not saved */
  }
  /** A note that a screen reader reads when it changes. */
  const status = () => {
    const s = el("div", undefined, "interview-feedback");
    s.setAttribute("role", "status");
    return s;
  };
  const tabs = pageChoices(
    "Interview studio parts",
    [
      ["practice", "Practice questions"],
      ["mock", "Mock interview"],
      ["record", "See myself"],
      ["strengths", "My strengths"]
    ],
    "practice",
    /** Turns the camera off and shows the part chosen. */
    key => {
      stopCamera();
      release();
      ({ practice, mock, record, strengths })[key]();
    }
  );
  dialog.append(tabs, body);

  // ── See myself: record an answer, watch it, and pick one thing you liked and one to try. ──
  /** Turns the camera and microphone off. The light on the device goes out. */
  function stopCamera() {
    cameraRun++;
    clearInterval(clock);
    live?.getTracks().forEach(track => track.stop());
    live = null;
  }
  dialog.addEventListener(
    "close",
    /** Closing turns the camera off, stops reading aloud and lets go of the recordings shown. */
    () => {
      stopCamera();
      stopSpeech();
      release();
    },
    { once: true }
  );

  /** A blocked browser store cannot stop practice without a recording. */
  function currentPlayer() {
    try {
      return playerProfiles.active(localStorage).id;
    } catch {
      return null;
    }
  }
  /** @param {string} [id] The question to answer. */
  function record(id = "about", first = null, mode = "video", order = [0, 1, 2]) {
    stopCamera();
    release();
    const V = interviewClips,
      player = currentPlayer(),
      question = K.find(id),
      heading = el("h3", "See myself answer"),
      note = status(),
      stage = el("div", undefined, "interview-stage"),
      say = el("p", "Pat asks: “" + question.q + "”", "lesson-prompt");
    let how = mode;
    heading.tabIndex = -1;
    const pick = el("select"),
      label = el("label", "Question", "vs-field"),
      ways = pickRow(
        "How do I want to practice?",
        [
          ["video", "Video", "🎥"],
          ["sound", "Sound only", "🎙️"],
          ["none", "No recording", "🙂"]
        ],
        () => [how],
        /** Records with video, sound or nothing, from now on. */
        value => {
          how = value;
          stopCamera();
          main.disabled = false;
          main.hidden = false;
          note.textContent = "";
          stage.replaceChildren(sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()));
          main.textContent = words();
        }
      );
    // Each question, as a choice in the menu.
    for (const q of K.questions) pick.append(new Option(q.q, q.id));
    pick.value = id;
    /** Practices another question. */
    pick.disabled = !!first;
    pick.onchange = () => {
      record(pick.value, null, how, order);
      body.querySelector("h3").focus();
    };
    label.append(pick);
    stage.append(sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()));
    /** What the main button says, for the way of recording chosen. */
    const words = () =>
      how === "none" ? "Ask me the question" : how === "sound" ? "Start recording sound" : "Turn on the camera and record";
    const main = button(words(), () => (how === "none" ? listen() : start()), "vs-primary");
    const clips = el("section", undefined, "interview-clips");
    const cues = el("details", undefined, "setting-fold"),
      promptList = el("ol", undefined, "job-prompts");
    cues.append(el("summary", "Three picture notes"), el("p", "Only on this screen. The pictures stay out of the recording."), promptList);
    /** Keep the same note in focus as it moves. A single press can move it back. */
    function prompts(focus) {
      promptList.replaceChildren();
      order.forEach((index, i) => {
        const [pic, text] = V.prompts[index],
          row = el("li"),
          words = pictured(el("strong"), pic, text),
          tools = el("div", undefined, "day-actions");
        // Keep the first and last boundaries visible, with no wrap.
        for (const [label, to] of [
          ["Move up", i - 1],
          ["Move down", i + 1]
        ]) {
          const move = button(label, () => {
            order = V.movePrompt(order, i, to);
            prompts(index);
            announce(text + " is number " + (to + 1) + " of 3.");
          });
          move.setAttribute("aria-label", label + ": " + text);
          move.disabled = to < 0 || to >= order.length;
          tools.append(move);
        }
        row.append(words, tools);
        promptList.append(row);
        if (focus === index) tools.querySelector("button:enabled").focus();
      });
    }
    prompts();
    /** Asks the question aloud. Nothing is recorded. */
    function listen() {
      practiceAudio.readAuthored(question.q);
      note.textContent = "Answer your way. Nobody is recording. " + question.tip;
    }
    /** Starts recording an answer after the browser asks for permission. Saying no is fine; practice out loud still works. */
    async function start() {
      if (!globalThis.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
        note.textContent = "This browser can’t record. You can still practice out loud.";
        return;
      }
      const run = ++cameraRun;
      main.disabled = true;
      note.textContent = "Your browser will ask first. You can say no.";
      try {
        const stream = await navigator.mediaDevices.getUserMedia(
          how === "sound" ? { audio: true } : { audio: true, video: { facingMode: "user", width: { ideal: 640 } } }
        );
        // Permission can arrive after closing, switching questions or choosing No recording.
        if (run !== cameraRun || !dialog.open || !body.contains(stage)) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        live = stream;
      } catch {
        if (run !== cameraRun) return;
        main.disabled = false;
        note.textContent = "The camera or microphone is off. That’s fine. You can still practice out loud.";
        how = "none";
        // Only No recording is pressed now.
        for (const b of ways.children) b.setAttribute("aria-pressed", String(b.dataset.value === how));
        main.textContent = words();
        return;
      }
      main.disabled = false;
      const type = V.kind(how === "sound");
      let recorder;
      /** A failed recording leaves the first take available for another try. */
      function failed() {
        if (run !== cameraRun) return;
        stopCamera();
        stage.replaceChildren(sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()));
        main.hidden = false;
        note.textContent = "Nothing was recorded. Try again or choose No recording.";
        main.focus();
      }
      try {
        recorder = new MediaRecorder(live, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 600000, audioBitsPerSecond: 64000 });
      } catch {
        return failed();
      }
      recorder.onerror = failed;
      const parts = [],
        sound = how === "sound",
        began = Date.now();
      if (!sound) {
        const view = el("video", undefined, "interview-video");
        view.muted = true;
        view.playsInline = true;
        view.srcObject = live;
        view.setAttribute("aria-label", "What the camera sees");
        stage.replaceChildren(view);
        view.play().catch(() => {});
      } else stage.replaceChildren(el("p", "🎙️ Recording sound", "interview-sound"));
      const left = el("p", undefined, "interview-time"),
        stop = button("Stop recording", () => recorder.state === "recording" && recorder.stop(), "vs-primary");
      stage.append(left, stop);
      main.hidden = true;
      practiceAudio.stop?.();
      stop.focus();
      note.textContent = "Recording. Take your time.";
      /** Shows the time recorded, and stops at the most allowed. */
      const tick = () => {
        const s = (Date.now() - began) / 1000;
        left.textContent = V.time(s) + " of " + V.time(V.MOST_SECONDS);
        if (s >= V.MOST_SECONDS && recorder.state === "recording") recorder.stop();
      };
      tick();
      clock = setInterval(tick, 500);
      /** Keeps each piece of the recording as it comes. */
      recorder.ondataavailable = e => {
        if (e.data.size) parts.push(e.data);
      };
      /** The recording is done: puts the pieces together and shows it to watch back. */
      recorder.onstop = () => {
        if (run !== cameraRun) return;
        const seconds = Math.round((Date.now() - began) / 1000),
          blob = new Blob(parts, { type: recorder.mimeType || type });
        if (!blob.size) return failed();
        stopCamera();
        if (dialog.open && body.contains(stage)) {
          const take = { blob, seconds, sound, question: id, liked: "", trying: "" };
          if (first) compare(first, take);
          else watch(take);
        }
      };
      try {
        recorder.start(1000);
      } catch {
        failed();
      }
    }
    /** Save just the chosen recording with its notes in one transaction. Leave both on screen on failure. */
    async function keep(raw, tools, told) {
      const buttons = tools.querySelectorAll("button");
      for (const b of buttons) b.disabled = true;
      try {
        if (!player || currentPlayer() !== player) throw Error("The player changed. Open your own player to record.");
        await V.add(raw, V.shelf(localStorage, true));
        if (!tools.isConnected || !dialog.open) return;
        record(id, null, how, order);
        body.querySelector("h3").focus();
        announce("Kept on this device for a week.");
      } catch (error) {
        for (const b of buttons) b.disabled = false;
        told.textContent = error.message || "It could not be kept. Try again.";
      }
    }
    /** Compare takes in memory. Deleting one brings back the other for its own review. */
    function compare(a, b) {
      release();
      const h = el("h3", "Compare two takes"),
        pair = el("div", undefined, "job-list"),
        told = status();
      h.tabIndex = -1;
      // Each player has its own label and its own Keep and Delete buttons.
      for (const [n, take, other] of [
        [1, a, b],
        [2, b, a]
      ]) {
        const box = el("article", undefined, "interview-clip"),
          title = "Take " + n,
          player = media(take);
        player.setAttribute("aria-label", title + ". " + question.q);
        player.onplay = () =>
          pair.querySelectorAll("audio,video").forEach(m => {
            if (m !== player) m.pause();
          });
        const sure = el("div", undefined, "day-actions"),
          remove = button("Delete take " + n, () => {
            sure.hidden = false;
            remove.hidden = true;
            sure.querySelector("button").focus();
          });
        sure.hidden = true;
        sure.append(
          el("p", "Delete take " + n + "? You can’t bring it back."),
          button("Yes, delete take " + n, () => watch(other)),
          button("Go back to take " + n, () => {
            sure.hidden = true;
            remove.hidden = false;
            remove.focus();
          })
        );
        box.append(
          el("h4", title),
          player,
          button("Keep take " + n + " for a week", () => keep(take, pair, told)),
          remove,
          sure
        );
        pair.append(box);
      }
      pair.append(
        button("Keep neither", () => {
          record(id, null, how, order);
          body.querySelector("h3").focus();
          announce("Both takes were deleted.");
        })
      );
      body.replaceChildren(h, say, el("p", "Both are here for now. Keeping one deletes the other."), pair, told);
      h.focus();
    }
    /** Watch it back before anything is kept. */
    function watch(raw) {
      stopCamera();
      release();
      const h = el("h3", "How did it go?"),
        actions = el("div", undefined, "day-actions"),
        player = media(raw),
        told = status();
      h.tabIndex = -1;
      actions.append(
        button("Keep it for a week", () => keep(raw, actions, told), "vs-primary"),
        button("Record again", () => {
          record(id, raw, how, order);
          body.querySelector("h3").focus();
        }),
        /** Throws the recording away. */
        button("Delete it", () => {
          record(id, null, how, order);
          body.querySelector("h3").focus();
          announce("Deleted.");
        })
      );
      body.replaceChildren(
        h,
        player,
        el("h4", "One thing I liked"),
        pickRow(
          "One thing I liked",
          V.liked.map(t => [t, t]),
          () => [raw.liked],
          /** Remembers one thing I liked. */
          v => {
            raw.liked = v;
          }
        ),
        el("h4", "One thing to try next time"),
        pickRow(
          "One thing to try next time",
          V.trying.map(t => [t, t]),
          () => [raw.trying],
          /** Remembers one thing to try next time. */
          v => {
            raw.trying = v;
          }
        ),
        el("p", "Record again keeps this take here so you can compare two."),
        actions,
        told
      );
      h.focus();
    }
    /** An audio or video player for a saved recording. */
    function media(raw) {
      const m = el(raw.sound ? "audio" : "video", undefined, "interview-video"),
        url = URL.createObjectURL(raw.blob);
      urls.push(url);
      m.controls = true;
      m.playsInline = true;
      m.src = url;
      m.setAttribute("aria-label", "My answer to: " + K.find(raw.question).q);
      return m;
    }
    /** My recordings on this device, after old ones are tidied away, each with play and delete. */
    async function showClips() {
      let kept;
      try {
        const owner = V.shelf(localStorage);
        kept = (await V.tidy()).filter(c => !c.owner || c.owner === owner);
      } catch {
        return;
      }
      if (!kept.length || !clips.isConnected || currentPlayer() !== player) return;
      clips.append(el("h3", "My recordings"));
      const older = el("details", undefined, "setting-fold");
      older.append(el("summary", "Older recordings shared on this device"));
      if (kept.some(c => !c.owner)) clips.append(older);
      // A card for each recording kept, with its question, days left and buttons.
      for (const c of kept) {
        const box = el("article", undefined, "interview-clip"),
          row = el("div", undefined, "day-actions"),
          days = V.daysLeft(c),
          q = K.find(c.question);
        if (!q) continue;
        row.append(
          /** Keeps it past the week, or not. */
          button(c.keep ? "Stop keeping it" : "Keep it longer", async () => {
            await V.change(c, { keep: !c.keep });
            record(id);
          }),
          /** Asks first before deleting. */
          button("Delete this recording", event => {
            sure.hidden = false;
            event.currentTarget.hidden = true;
            sure.querySelector("button").focus();
          })
        );
        const sure = el("div", undefined, "day-actions");
        sure.hidden = true;
        sure.append(
          el("p", "Delete this recording? It can't be brought back."),
          /** Deletes the recording. */
          button("Yes, delete it", async () => {
            await V.remove(c.id);
            record(id);
            announce("Deleted.");
          }),
          /** Keeps the recording and puts the Delete button back. */
          button("Keep it", () => {
            sure.hidden = true;
            row.lastElementChild.hidden = false;
            row.lastElementChild.focus();
          })
        );
        box.append(
          el("h4", q.q),
          media(c),
          ...(c.liked ? [el("p", "I liked: " + c.liked)] : []),
          ...(c.trying ? [el("p", "Next time: " + c.trying)] : []),
          el("p", c.keep ? "Kept until you delete it." : "Deleted in " + days + (days === 1 ? " day." : " days."), "vs-note"),
          row,
          sure
        );
        (c.owner ? clips : older).append(box);
      }
    }
    const { scene, words: side } = storySpread(body, heading);
    scene.append(stage, say, cues);
    if (first)
      scene.prepend(
        el("p", "Your first take is here until you leave this part.", "vs-note"),
        button("Back to my first take", () => watch(first))
      );
    side.append(
      el("p", "Recordings stay on this device for a week unless you keep them longer. Anyone using your player can open them."),
      label,
      ways,
      main,
      authoredLineButton("Read the question aloud", () => question.q),
      note,
      clips
    );
    if (!first) showClips();
  }

  /** One answer box with starters that add words to the answer. */
  function answerBox(question, value = "") {
    const wrap = el("div", undefined, "interview-answer");
    const label = el("label", "My answer", "vs-field");
    const area = el("textarea");
    area.rows = 4;
    area.maxLength = 800;
    area.value = value;
    label.append(area);
    const starters = el("div", undefined, "interview-starters");
    starters.setAttribute("role", "group");
    starters.setAttribute("aria-label", "Answer starters");
    // A button for each way to start the answer.
    for (const s of question.starters)
      starters.append(
        /** Adds the start of the answer and goes on typing. */
        button(s.trim(), () => {
          area.value = (area.value ? area.value.trimEnd() + " " : "") + s;
          area.focus();
        })
      );
    wrap.append(el("p", "Tip: " + question.tip, "vs-note"), starters, label);
    return { wrap, area };
  }
  /** Shows notes on the answer: what is good, or what to try. */
  function showNotes(box, id, text) {
    const result = K.review(id, text);
    const list = el("ul");
    // Each note.
    for (const n of result.notes) list.append(el("li", n));
    box.replaceChildren(el("strong", result.good ? "Nice work." : "Try this:"), list);
  }

  /** Practice one question: type an answer or tap a starter, then check it. */
  function practice(selected) {
    const list = el("div", undefined, "interview-questions");
    // A button for each question, the one shown marked.
    for (const question of K.questions)
      list.append(button(question.q, () => practice(question.id), "lesson-entry" + (question.id === selected ? " is-current" : "")));
    const { scene, words } = storySpread(body, el("h3", "Practice questions"));
    scene.append(el("p", "Pick a question. Type an answer or tap a starter, then check it.", "vs-note"), list);
    if (!selected) return;
    const question = K.find(selected),
      box = el("section", undefined, "interview-card"),
      feedback = status();
    const heading = el("h4", question.q);
    heading.tabIndex = -1;
    const { wrap, area } = answerBox(question);
    box.append(
      heading,
      wrap,
      button("Check my answer", () => showNotes(feedback, question.id, area.value), "vs-primary"),
      authoredLineButton("Read the question aloud", () => question.q),
      feedback
    );
    words.append(box);
    heading.focus();
  }

  /** A mock interview: Pat asks the questions one at a time, then How it went has notes on each answer. */
  function mock() {
    const answers = [];
    const drafts = [];
    /** Question `i` of the mock interview. */
    function ask(i, again = false) {
      if (i >= K.mock.length) return summary();
      const question = K.find(K.mock[i]);
      const heading = el("h3", "Mock interview · Question " + (i + 1) + " of " + K.mock.length);
      heading.tabIndex = -1;
      const { wrap, area } = answerBox(question, drafts[i] ?? "");
      const { scene, words } = storySpread(body, heading);
      scene.append(
        sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()),
        el("p", "Pat asks: “" + question.q + "”", "lesson-prompt")
      );
      words.append(
        wrap,
        button(
          again ? "Back to my answers" : i + 1 < K.mock.length ? "Next question" : "Finish the interview",
          /** Keeps this answer and asks the next question. */
          () => {
            answers[i] = [question, area.value];
            drafts[i] = area.value;
            if (again) summary();
            else ask(i + 1);
          },
          "vs-primary"
        ),
        button(again ? "Leave unanswered" : "Come back to this", () => {
          drafts[i] = area.value;
          answers[i] = [question, ""];
          if (again) summary();
          else ask(i + 1);
        }),
        authoredLineButton("Read the question aloud", () => question.q)
      );
      heading.focus();
    }
    /** Every question with what the person said. */
    function summary() {
      const heading = el("h3", "Mock interview · How it went");
      heading.tabIndex = -1;
      const list = el("ol", undefined, "interview-summary");
      // Each answer, with its notes.
      for (const [question, answer] of answers) {
        const li = el("li"),
          notes = el("ul");
        // Each note on this answer.
        if (answer.trim()) for (const n of K.review(question.id, answer).notes) notes.append(el("li", n));
        li.append(el("strong", question.q), el("p", answer.trim() || "Left unanswered"), notes);
        const index = K.mock.indexOf(question.id);
        if (!answer.trim()) li.append(button("Return to question " + (index + 1), () => ask(index, true)));
        list.append(li);
      }
      body.replaceChildren(
        heading,
        el("p", "Pat says, “Thank you for coming in today.”", "lesson-outcome"),
        el("p", answers.length + " asked. " + answers.filter(([, a]) => a.trim()).length + " answered. You can leave any question open."),
        list,
        /** Prints the questions and answers. */
        button("Print my answers", () => {
          const sheet = el("ol", undefined, "print-about");
          // Each question and its answer.
          for (const [question, answer] of answers) {
            const li = el("li");
            li.append(el("strong", question.q), el("p", answer.trim() || "(No answer)"));
            sheet.append(li);
          }
          printSheet("My interview answers", [sheet]);
        }),
        button("Start again", () => mock(), "vs-primary")
      );
      heading.focus();
    }
    ask(0);
  }

  /** What I am good at: strengths, how I like to work and jobs I want to try, saved in this browser and printable. */
  function strengths() {
    const form = el("form", undefined, "interview-strengths");
    const picks = el("fieldset");
    picks.append(el("legend", "What I am good at"));
    // A checkbox for each strength, ticked if chosen before.
    for (const s of K.strengths) {
      const label = el("label", undefined, "interview-check"),
        box = el("input");
      box.type = "checkbox";
      box.name = "strengths";
      box.value = s;
      box.checked = profile.strengths.includes(s);
      label.append(box, document.createTextNode(" " + s));
      picks.append(label);
    }
    form.append(picks);
    // A set of choices for each way I like to work.
    for (const [key, legend, options] of K.prefs) {
      const set = el("fieldset");
      set.append(el("legend", legend));
      // A round button for each choice.
      for (const option of options) {
        const label = el("label", undefined, "interview-check"),
          radio = el("input");
        radio.type = "radio";
        radio.name = key;
        radio.value = option;
        radio.checked = profile.choice[key] === option;
        label.append(radio, document.createTextNode(" " + option));
        set.append(label);
      }
      form.append(set);
    }
    const jobs = el("label", "Jobs I want to try", "vs-field"),
      area = el("textarea");
    area.name = "jobs";
    area.rows = 2;
    area.maxLength = 200;
    area.value = profile.jobs;
    jobs.append(area);
    const save = el("button", "Save my strengths", "vs-primary");
    save.type = "submit";
    const note = status();
    form.append(jobs, save, note);
    /** Saves my strengths and how I like to work. */
    form.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(form);
      profile = K.cleanProfile({
        strengths: data.getAll("strengths"),
        choice: Object.fromEntries(K.prefs.map(([key]) => [key, data.get(key)])),
        jobs: data.get("jobs")
      });
      try {
        localStorage.setItem(KEY, JSON.stringify(profile));
        note.textContent = "Saved in this browser.";
      } catch {
        note.textContent = "This browser is not saving right now.";
      }
    });
    /** Prints my strengths, how I like to work, and the jobs I want to try. */
    const print = button("Print my strengths", () => {
      const list = el("dl", undefined, "print-about");
      list.append(el("dt", "What I am good at"), el("dd", profile.strengths.join(", ") || "Not filled in yet"));
      // Each way I like to work, if chosen.
      for (const [key, legend] of K.prefs) if (profile.choice[key]) list.append(el("dt", legend), el("dd", profile.choice[key]));
      if (profile.jobs) list.append(el("dt", "Jobs I want to try"), el("dd", profile.jobs));
      printSheet("My strengths", [list]);
    });
    body.replaceChildren(
      el("h3", "My strengths"),
      el("p", "Pick what fits you. Bring the printed sheet to a job interview or a planning meeting.", "vs-note"),
      form,
      print
    );
  }
}
