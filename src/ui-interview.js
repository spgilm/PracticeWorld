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
  const urls = [];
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
      ({ practice, mock, record, strengths })[key]();
    }
  );
  dialog.append(tabs, body);

  // ── See myself: record an answer, watch it, and pick one thing you liked and one to try. ──
  /** Turns the camera and microphone off. The light on the device goes out. */
  function stopCamera() {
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
      // Each recording file shown.
      for (const u of urls) URL.revokeObjectURL(u);
    },
    { once: true }
  );

  /** @param {string} [id] The question to answer. */
  function record(id = "about") {
    const V = interviewClips,
      question = K.find(id),
      heading = el("h3", "See myself answer"),
      note = status(),
      stage = el("div", undefined, "interview-stage"),
      say = el("p", "Pat asks: “" + question.q + "”", "lesson-prompt");
    let how = "video";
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
          stage.replaceChildren(sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()));
          main.textContent = words();
        }
      );
    // Each question, as a choice in the menu.
    for (const q of K.questions) pick.append(new Option(q.q, q.id));
    pick.value = id;
    /** Practices another question. */
    pick.onchange = () => {
      stopCamera();
      record(pick.value);
      heading.focus();
    };
    label.append(pick);
    stage.append(sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()));
    /** What the main button says, for the way of recording chosen. */
    const words = () =>
      how === "none" ? "Ask me the question" : how === "sound" ? "Start recording sound" : "Turn on the camera and record";
    const main = button(words(), () => (how === "none" ? listen() : start()), "vs-primary");
    const clips = el("section", undefined, "interview-clips");
    /** Asks the question aloud. Nothing is recorded. */
    function listen() {
      practiceAudio.readAuthored(question.q);
      note.textContent = "Say your answer out loud. Nobody is recording. " + question.tip;
    }
    /** Starts recording an answer after the browser asks for permission. Saying no is fine; practice out loud still works. */
    async function start() {
      if (!globalThis.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
        note.textContent = "This browser can’t record. You can still practice out loud.";
        return;
      }
      main.disabled = true;
      note.textContent = "Your browser will ask first. You can say no.";
      try {
        live = await navigator.mediaDevices.getUserMedia(
          how === "sound" ? { audio: true } : { audio: true, video: { facingMode: "user", width: { ideal: 640 } } }
        );
      } catch {
        main.disabled = false;
        note.textContent = "The camera or microphone is off. That’s fine. You can still practice out loud.";
        how = "none";
        // Only No recording is pressed now.
        for (const b of ways.children) b.setAttribute("aria-pressed", String(b.dataset.value === how));
        main.textContent = words();
        return;
      }
      main.disabled = false;
      const type = V.kind(how === "sound"),
        recorder = new MediaRecorder(live, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 600000, audioBitsPerSecond: 64000 }),
        parts = [],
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
        const seconds = Math.round((Date.now() - began) / 1000),
          blob = new Blob(parts, { type: recorder.mimeType || type });
        stopCamera();
        if (dialog.open && body.contains(stage)) watch({ blob, seconds, sound, question: id });
      };
      recorder.start(1000);
    }
    /** Watch it back before anything is kept. */
    function watch(raw) {
      const h = el("h3", "How did it go?"),
        actions = el("div", undefined, "day-actions"),
        player = media(raw),
        told = status();
      let liked = "",
        trying = "";
      h.tabIndex = -1;
      actions.append(
        button(
          "Keep it for a week",
          /** Keeps the recording on this device for a week, with what was liked and what to try. */
          async () => {
            try {
              const saved = await V.add(raw);
              await V.change(saved, { liked, trying });
              record(id);
              announce("Kept on this device for a week.");
            } catch (error) {
              told.textContent = error.message || "It could not be kept.";
            }
          },
          "vs-primary"
        ),
        button("Record again", () => record(id)),
        /** Throws the recording away. */
        button("Delete it", () => {
          record(id);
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
          () => [liked],
          /** Remembers one thing I liked. */
          v => {
            liked = v;
          }
        ),
        el("h4", "One thing to try next time"),
        pickRow(
          "One thing to try next time",
          V.trying.map(t => [t, t]),
          () => [trying],
          /** Remembers one thing to try next time. */
          v => {
            trying = v;
          }
        ),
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
        kept = await V.tidy();
      } catch {
        return;
      }
      if (!kept.length || !clips.isConnected) return;
      clips.append(el("h3", "My recordings"));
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
        clips.append(box);
      }
    }
    const { scene, words: side } = storySpread(body, heading);
    scene.append(stage, say);
    side.append(
      el("p", "Only you can see this. Recordings stay on this device, and are deleted after a week unless you keep them."),
      label,
      ways,
      main,
      authoredLineButton("Read the question aloud", () => question.q),
      note,
      clips
    );
    showClips();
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
    /** Question `i` of the mock interview. */
    function ask(i) {
      if (i >= K.mock.length) return summary();
      const question = K.find(K.mock[i]);
      const heading = el("h3", "Mock interview · Question " + (i + 1) + " of " + K.mock.length);
      heading.tabIndex = -1;
      const { wrap, area } = answerBox(question);
      const { scene, words } = storySpread(body, heading);
      scene.append(
        sceneWithPeople("office", "role-scene", ["Pat"], practiceSky.at()),
        el("p", "Pat asks: “" + question.q + "”", "lesson-prompt")
      );
      words.append(
        wrap,
        button(
          i + 1 < K.mock.length ? "Next question" : "Finish the interview",
          /** Keeps this answer and asks the next question. */
          () => {
            answers.push([question, area.value]);
            ask(i + 1);
          },
          "vs-primary"
        ),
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
        for (const n of K.review(question.id, answer).notes) notes.append(el("li", n));
        li.append(el("strong", question.q), el("p", answer.trim() || "(No answer)"), notes);
        list.append(li);
      }
      body.replaceChildren(
        heading,
        el("p", "Pat says: “Thank you for coming in today.” Here are your answers with tips.", "lesson-outcome"),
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
