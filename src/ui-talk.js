/** ui-talk.js — Talking and connecting: conversations, pretend phone and video calls, texting,
 * the TownSquare social app, tone of voice, self-advocacy cards, the talk board and the practice partner. */

/** Which way each choice went, until the app closes. */
const chatWays = new Map();
/** Plays an engine script as a chat: their lines on the left, your choices on the right.
 * opts: {bubbles: element, onEnd(path), sideNote(node)} */
function chatPlayer(box, script, opts = {}) {
  const E = practiceEngine;
  const log = el("ol", undefined, "chat-log");
  log.setAttribute("aria-live", "polite");
  const cue = el("p", undefined, "chat-cue");
  let actions = el("div", undefined, "lesson-choices");
  const ownReply = el("div");
  box.replaceChildren(log, cue, actions, ownReply);
  /** Keep the entire line in one message, including the spaces between sentences. */
  function write(target, text) {
    const lines = readingLevel.lines(text, readingLevel.current());
    target.textContent = "";
    if (lines.length < 2) target.textContent = text;
    else
      /** Each sentence on its own line, with a space between them for a screen reader. */
      lines.forEach((line, i) => {
        const sentence = el("span", line, "one-line");
        sentence.style.display = "block";
        target.append(...(i ? [" "] : []), sentence);
      });
    return target;
  }
  let state = E.begin(script);
  /** Adds one line of the talk to the log, on the left for the other person and on the right for "You". */
  const bubble = (who, text, mine) => {
    const li = el("li", undefined, "chat-bubble " + (mine ? "is-mine" : "is-theirs"));
    li.append(el("strong", mine ? "You" : who), write(el("span"), text));
    log.append(li);
    li.scrollIntoView?.({ block: "nearest" });
  };
  /** Shows the current step of a conversation as bubbles: a time note, who speaks and what they say, then my choices. */
  function show() {
    const node = script.nodes[state.node];
    if (node.time) (bubble("", node.time, false), log.lastChild.classList.add("is-note"));
    if (node.speaker && node.speaker !== "Narrator") bubble(node.speaker, node.text, false);
    else (bubble("", node.text, false), log.lastChild.classList.add("is-note"));
    write(cue, node.cue || "");
    ownReply.replaceChildren();
    if (node.end) {
      actions.replaceChildren();
      opts.onEnd?.(state);
      actions.append(scenarioFollowupButton(script.id, node.text));
      return;
    }
    let waiting = false;
    /** The person picked reply `i`: show it, then the answer it leads to. */
    const say = i => {
      if (waiting || node !== script.nodes[state.node] || !box.isConnected) return;
      const c = node.choices[i];
      bubble("You", c.label, true);
      // The same words can get another answer the next time, like in a real talk.
      const key = script.id + "|" + state.node + "|" + i,
        way = E.wayFor(script, state, i, [], chatWays.get(key));
      chatWays.set(key, [...(chatWays.get(key) || []), way]);
      state = E.select(script, state, i, way);
      const said = state.history.at(-1).feedback;
      if (said)
        bubble(
          script.nodes[state.node].speaker && script.nodes[state.node].speaker !== "Narrator"
            ? script.nodes[state.node].speaker
            : script.cast?.[0] || "",
          said,
          false
        );
      show();
      actions.querySelector("button")?.focus();
    };
    const choices = node.choices.map((c, index) => ({ ...c, index }));
    const replies = readingLevel.choiceButtons({ choices }, say);
    replies.classList.add("lesson-choices", "chat-actions");
    // Both pictured answers come first, including when someone asks for two choices at a time.
    for (const [i, { symbol }] of choices.entries()) {
      if (!symbol) continue;
      const image = el("img"),
        plate = el("span", undefined, "vs-pic has-symbol");
      image.alt = "";
      plate.setAttribute("aria-hidden", "true");
      image.addEventListener("error", () => plate.remove(), { once: true });
      image.src = symbolKit.url(symbol);
      plate.append(image);
      replies.children[i].prepend(plate);
    }
    actions.replaceWith(replies);
    actions = replies;
    // Typed, spoken or from the talk board: the same turn, any way someone likes (item 253). Nobody hurries them.
    // A pause is local to this turn. Keep the input and Talk available without a reply slipping through.
    function wait(on) {
      waiting = on;
      if (on) replies.remove();
      else ownReply.before(replies);
      write(cue, on ? "I’m still saying it" : node.cue || "");
    }
    if (choices.length) ownReply.append(sayItMyWay({ choices, wait }, say));
    if (opts.readAloud) practiceAudio.readAuthored(node.text);
  }
  show();
  return { restart: () => chatPlayer(box, script, opts) };
}
/** "Conversation map": the path you took, as a numbered list. */
function conversationMap(state) {
  const ol = el("ol", undefined, "convo-map");
  state.history.forEach(h => ol.append(el("li", h.label)));
  const box = el("section", undefined, "convo-map-box");
  box.append(
    el("h4", "Conversation map"),
    ol,
    // What was said is known. What someone thought is not (item 259).
    el("p", "You know what they said. You don’t know what they were thinking, unless they told you. You can ask.", "vs-note")
  );
  return box;
}

/** Longer talks to practice. With an id it opens that one; without, the list. */
function openConversation(id) {
  const dialog = dayWorkspace.open("Conversations");
  dialog.classList.add("lessons", "conversations");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  /** Every conversation as a button. */
  function list() {
    page.replaceChildren(el("p", "Longer talks with turns. Watch for cues like “Your turn” and “They changed the topic”.", "vs-note"));
    const grid = el("div", undefined, "lesson-choices");
    // A button for each practice conversation.
    for (const c of conversations.list)
      grid.append(pictureEntry(sceneWithPeople(c.setting, "practice-thumbnail", c.cast), c.title, () => play(c)));
    page.append(grid);
    page.querySelector("button")?.focus();
  }
  /** One conversation, with the people and the place beside the words. */
  function play(c) {
    const stage = el("div", undefined, "chat-stage"),
      chat = el("div");
    stage.append(sceneWithPeople(c.setting, "role-scene", c.cast));
    const { scene, words } = storySpread(page, el("h3", c.title));
    scene.append(stage);
    words.append(chat, button("Back to conversations", list));
    chatPlayer(chat, c, {
      /** At the end: the map of the talk and a way to try again. */
      onEnd: state => {
        chat.append(
          conversationMap(state),
          button("Try it again", () => play(c))
        );
        globalThis.practiceEvents?.emit("story-ended", { id: c.id, group: "friends" });
      }
    });
  }
  const pick = id && conversations.find(id);
  pick ? play(pick) : list();
}

/** A phone frame used by calls, texting and the social app. */
function phoneFrame(title) {
  const frame = el("div", undefined, "phone-frame");
  const top = el("div", undefined, "phone-top");
  top.append(el("span", "9:41"), el("strong", title), el("span", "🔋"));
  const screen = el("div", undefined, "phone-screen");
  frame.append(top, screen);
  return { frame, screen };
}

/** Pretend phone calls: answering, calling and leaving. Nothing is dialed. */
function openPhoneCalls(id) {
  const dialog = dayWorkspace.open("Phone calls");
  dialog.classList.add("lessons", "phone-calls");
  dialog.addEventListener(
    "close",
    /** Closing stops reading aloud and the background sounds. */
    () => {
      stopSpeech();
      globalThis.soundFx?.stopAmbient?.();
    },
    { once: true }
  );
  const page = el("div");
  dialog.append(page);
  /** Every pretend call as a button. The picture says who calls whom. */
  function list() {
    const grid = el("div", undefined, "lesson-choices");
    // A button for each call, marked as one coming in or going out.
    for (const c of phoneSims.calls) grid.append(pictureEntry(c.incoming ? "📲" : "📞", c.title, () => start(c)));
    page.replaceChildren(
      el("p", "Practice answering, making and finishing calls. Lines are shown as captions and can be read aloud.", "vs-note"),
      grid
    );
  }
  /** An incoming call rings first, so the person can answer, decline or let it go to voicemail. An outgoing one starts talking. */
  function start(c) {
    const { frame, screen } = phoneFrame(c.caller);
    page.replaceChildren(frame, button("Back to calls", list));
    if (!c.incoming) {
      talk(c, screen);
      return;
    }
    screen.replaceChildren(el("p", "Incoming call", "phone-ringing"), el("p", c.caller, "phone-caller"));
    const row = el("div", undefined, "phone-buttons");
    row.append(
      button("Answer", () => talk(c, screen), "phone-answer"),
      button("Decline", () => voicemail(c, screen), "phone-decline")
    );
    screen.append(row);
    globalThis.soundFx?.play?.("ring");
    announce("Your phone is ringing: " + c.caller + ".");
    row.querySelector("button").focus();
  }
  /** What the caller left, with a way to call back. */
  function voicemail(c, screen) {
    screen.replaceChildren(el("p", "Voicemail", "phone-ringing"), el("p", "“" + c.voicemail + "”", "phone-voicemail"));
    const row = el("div", undefined, "phone-buttons");
    row.append(
      authoredLineButton("Play it aloud", () => c.voicemail),
      button("Call back", () => talk(c, screen), "phone-answer")
    );
    screen.append(row);
    announce("New voicemail from " + c.caller + ".");
  }
  /** The call itself, as a branching talk. */
  function talk(c, screen) {
    const box = el("div");
    screen.replaceChildren(el("p", c.incoming ? "On a call" : "Calling…", "phone-ringing"), box);
    chatPlayer(box, c, {
      /** At the end: the map of the call and a way to try again. */
      onEnd: state => {
        box.append(
          conversationMap(state),
          button("Try this call again", () => start(c))
        );
        globalThis.practiceEvents?.emit("story-ended", { id: c.id, group: "people" });
      }
    });
  }
  const pick = id && phoneSims.calls.find(c => c.id === id);
  pick ? start(pick) : list();
}

/** Pretend video calls: mute, camera, raising a hand and saying goodbye. The real camera stays off. */
function openVideoCall(id) {
  const dialog = dayWorkspace.open("Video calls");
  dialog.classList.add("lessons", "video-calls");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  /** Every pretend video call as a button. */
  function list() {
    const grid = el("div", undefined, "lesson-choices");
    // A button for each video call.
    for (const v of phoneSims.videos) grid.append(pictureEntry("@" + v.cast[0], v.title, () => call(v)));
    page.replaceChildren(
      el("p", "Practice muting, the camera, raising your hand and saying goodbye. The camera is pretend: nothing is turned on.", "vs-note"),
      grid,
      mixupList(mixups.calls, "When a call goes wrong", p => callMixup(page, p, list))
    );
  }
  /** One video call. `muted`, `camera` and `hand` are the pretend state of the person's own tile. */
  function call(v) {
    let muted = true,
      camera = false,
      hand = false;
    const tiles = el("div", undefined, "video-tiles");
    const order = el("ol", undefined, "speaking-order");
    order.setAttribute("aria-label", "Speaking order");
    /** Draws the faces again after a button changes something. */
    const draw = () => {
      tiles.replaceChildren(
        ...v.cast.map(n => {
          // A tile for each person on the call.
          const t = el("figure", undefined, "video-tile");
          t.append(sceneWithPeople("office", "video-face", [n]), el("figcaption", n));
          return t;
        })
      );
      const me = el("figure", undefined, "video-tile is-me" + (camera ? "" : " camera-off"));
      me.dataset.muted = String(muted);
      me.append(
        camera ? sceneWithPeople("home", "video-face", ["Player"]) : el("span", "📷 Camera off", "video-off"),
        el("figcaption", (muted ? "🔇 " : "🎙️ ") + "You" + (hand ? " ✋" : ""))
      );
      tiles.append(me);
      order.replaceChildren(...(hand ? [el("li", "You")] : []));
      mute.textContent = muted ? "Unmute" : "Mute";
      mute.setAttribute("aria-pressed", String(muted));
      cam.textContent = camera ? "Turn camera off" : "Turn camera on";
      cam.setAttribute("aria-pressed", String(camera));
      raise.textContent = hand ? "Lower hand" : "Raise hand";
      raise.setAttribute("aria-pressed", String(hand));
    };
    const mute = button(
      "",
      /** Mutes or unmutes, and says which. */
      () => {
        muted = !muted;
        draw();
        announce(muted ? "You are muted." : "You are unmuted.");
      },
      "video-mute"
    );
    const cam = button(
      "",
      /** Turns the pretend camera on or off, and says which. */
      () => {
        camera = !camera;
        draw();
        announce(camera ? "Pretend camera on." : "Camera off.");
      },
      "video-camera"
    );
    const raise = button(
      "",
      /** Raises or lowers the hand, and says which. */
      () => {
        hand = !hand;
        draw();
        announce(hand ? "Hand raised. You're in the speaking order." : "Hand lowered.");
      },
      "video-hand"
    );
    const leave = button(
      "Leave the call",
      /** Leaves the call without saying goodbye. */
      () => {
        announce("You left the call. Say goodbye first next time, if you can.");
        list();
      },
      "video-leave"
    );
    const controls = el("div", undefined, "video-controls");
    controls.append(mute, cam, raise, leave);
    const chat = el("div");
    page.replaceChildren(el("h3", v.title), tiles, controls, el("h4", "Speaking order"), order, chat);
    draw();
    chatPlayer(chat, v, {
      /** At the end: the map of the call and a way back. */
      onEnd: state => {
        chat.append(conversationMap(state), button("Back to video calls", list));
        globalThis.practiceEvents?.emit("story-ended", { id: v.id, group: "people" });
      }
    });
  }
  const pick = id && phoneSims.videos.find(v => v.id === id),
    mixup = id && mixups.calls.find(p => p.id === id);
  pick ? call(pick) : mixup ? callMixup(page, mixup, list) : list();
}

/** A pretend message inbox, with a scam text to spot, delete and report. */
function openTexting(id) {
  const dialog = dayWorkspace.open("Texting");
  dialog.classList.add("lessons", "texting");
  const page = el("div");
  dialog.append(page);
  const deleted = new Set();
  /** The threads that haven't been deleted. */
  function inbox() {
    const { frame, screen } = phoneFrame("Messages");
    const list = el("ul", undefined, "text-threads");
    // A button for each text thread not deleted, with its first message.
    for (const t of phoneSims.texts.filter(x => !deleted.has(x.id))) {
      const li = el("li");
      const b = button("", () => thread(t), "text-thread");
      // Who writes: a face, a group, or a sign to look twice.
      const pic = mixupFace(t.scam ? { pic: "⚠️" } : t.cast.length > 1 ? { pic: "👥" } : { face: t.cast[0] }),
        words = el("span", undefined, "thread-words");
      words.append(el("strong", t.title), el("span", t.nodes[t.start].text));
      b.append(pic, words);
      li.append(b);
      list.append(li);
    }
    screen.append(list);
    const emoji = el("details", undefined, "emoji-cards");
    emoji.append(el("summary", "What emoji mean"));
    const ul = el("ul");
    // Each emoji and what it usually means.
    for (const [e, m] of phoneSims.emojiCards) ul.append(el("li", e + "  " + m));
    emoji.append(ul);
    page.replaceChildren(
      el("p", "It's okay not to reply right away. Unknown numbers with links are often scams.", "vs-note"),
      frame,
      mixupList(mixups.texts, "When a message goes wrong", p => textMixup(page, p, inbox)),
      emoji
    );
  }
  /** One thread. A scam gets a "Delete and report" button at the end. */
  function thread(t) {
    const { frame, screen } = phoneFrame(t.title);
    const box = el("div");
    screen.append(box);
    page.replaceChildren(frame, button("Back to messages", inbox));
    chatPlayer(box, t, {
      /** At the end of a text conversation: the map of what happened, and for a scam, delete and report. */
      onEnd: state => {
        box.append(conversationMap(state));
        if (t.scam)
          box.append(
            button(
              "Delete and report this text",
              /** Deletes and reports the scam text. */
              () => {
                deleted.add(t.id);
                announce("Deleted and reported. Don't tap links, and tell someone you trust.");
                inbox();
              },
              "text-delete"
            )
          );
        globalThis.practiceEvents?.emit("story-ended", { id: t.id, group: "people" });
      }
    });
  }
  const pick = id && phoneSims.texts.find(t => t.id === id),
    mixup = id && mixups.texts.find(p => p.id === id);
  pick ? thread(pick) : mixup ? textMixup(page, mixup, inbox) : inbox();
}

/** TownSquare, a pretend social app: what to post, what to keep private and what to do about mean comments. */
function openSocialSim(id) {
  const dialog = dayWorkspace.open("TownSquare (pretend social app)");
  dialog.classList.add("lessons", "social-sim");
  const page = el("div");
  dialog.append(page);
  /** The posts to pick from. */
  function feed() {
    const { frame, screen } = phoneFrame("TownSquare");
    const list = el("div", undefined, "lesson-choices"),
      pictures = {
        "social-post": "📷",
        "social-mean": "💬",
        "social-stranger": "👤",
        "social-photo-others": "👥",
        "social-scroll": "⏳"
      };
    // A button for each pretend post.
    for (const s of phoneSims.social) list.append(pictureEntry(pictures[s.id] || "📱", s.title, () => play(s)));
    screen.append(el("p", "A pretend app for practice. Nothing here is real or posted anywhere.", "vs-note"), list);
    page.replaceChildren(frame);
  }
  /** One post and the choices about it. */
  function play(s) {
    const { frame, screen } = phoneFrame("TownSquare");
    const box = el("div");
    screen.append(el("h3", s.title), box);
    page.replaceChildren(frame, button("Back to the feed", feed));
    chatPlayer(box, s, {
      /** At the end: the map of the talk. */
      onEnd: state => {
        box.append(conversationMap(state));
        globalThis.practiceEvents?.emit("story-ended", { id: s.id, group: "people" });
      }
    });
  }
  const pick = id && phoneSims.social.find(s => s.id === id);
  pick ? play(pick) : feed();
}

/** Hear and see a line said in different ways, and pick how the person may feel. The words show as text too. */
function openToneGame() {
  const dialog = dayWorkspace.open("Tone of voice");
  dialog.classList.add("lessons", "tone-game");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  let i = 0;
  /** One line: the face, the voice and the choices. */
  function show() {
    const item = toneGame.items[i % toneGame.items.length];
    const face = characterIllustration(item.who, "listening");
    setExpression(face, item.face);
    face.classList.add("tone-face");
    const result = el("p", undefined, "tone-result");
    result.setAttribute("role", "status");
    /** Says the line with the device's voice, at the speed and pitch that carry the feeling. */
    const say = () => {
      try {
        const u = new SpeechSynthesisUtterance(item.text);
        u.rate = item.rate;
        u.pitch = item.pitch;
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
      } catch {
        /* captions still work */
      }
    };
    const picks = el("div", undefined, "lesson-choices");
    // A button for each tone of voice.
    for (const [key, t] of Object.entries(toneGame.tones))
      picks.append(
        button(
          t.label,
          /** Says whether that is the tone; the right one shows Next. */
          () => {
            const r = toneGame.check(item, key);
            result.textContent = [r.message, r.other].filter(Boolean).join(" ");
            if (r.ok) next.hidden = false;
          },
          "lesson-answer"
        )
      );
    const next = button(
      "Next",
      /** On to the next line. */
      () => {
        i++;
        show();
      },
      "vs-primary"
    );
    next.hidden = true;
    const { scene, words } = storySpread(page, el("h3", item.who + " says: “" + item.text + "”"));
    scene.append(face, el("p", "Caption: " + item.caption, "tone-caption"), button("Hear it", say));
    words.append(el("p", "How could they mean it?", "vs-note"), picks, result, next);
  }
  show();
}

/** Cards to show or read aloud, such as "I need a break". */
function openAdvocacyCards() {
  const dialog = dayWorkspace.open("Speak-up cards");
  dialog.classList.add("lessons", "advocacy-cards");
  const page = el("div");
  dialog.append(page);
  /** All cards, with favorites first if the person wants that. */
  function grid() {
    const favs = advocacyCards.loadFavorites();
    const only = el("label", "Show favorites first"),
      box = el("input");
    box.type = "checkbox";
    box.checked = true;
    only.prepend(box);
    const list = el("div", undefined, "advocacy-grid");
    const ordered = [...advocacyCards.cards.filter(c => favs.includes(c.id)), ...advocacyCards.cards.filter(c => !favs.includes(c.id))];
    // A card for each advocacy card, favorites first, with a star to make it one.
    for (const c of ordered) {
      const card = el("article", undefined, "advocacy-card" + (favs.includes(c.id) ? " is-fav" : ""));
      const star = button(
        favs.includes(c.id) ? "★ Favorite" : "☆ Favorite",
        /** Makes this card a favorite, or not. */
        () => {
          advocacyCards.saveFavorites(favs.includes(c.id) ? favs.filter(x => x !== c.id) : [...favs, c.id]);
          grid();
        },
        "advocacy-fav"
      );
      star.setAttribute("aria-pressed", String(favs.includes(c.id)));
      star.setAttribute("aria-label", "Favorite: " + c.text);
      card.append(
        el("span", c.pic, "advocacy-pic"),
        el("strong", c.text),
        button("Show big", () => big(c), "advocacy-show"),
        star
      );
      card.querySelector(".advocacy-show").setAttribute("aria-label", "Show big: " + c.text);
      list.append(card);
    }
    page.replaceChildren(
      el("p", "Show a card to someone, or have it read aloud. Print your favorites for your wallet.", "vs-note"),
      list,
      /** Prints the favorite cards as wallet cards, or the first eight if there are none. */
      button("Print my favorite cards", () => {
        const picks = advocacyCards.cards.filter(c => advocacyCards.loadFavorites().includes(c.id));
        const sheet = el("div", undefined, "advocacy-print");
        // Each card, as a wallet card.
        for (const c of picks.length ? picks : advocacyCards.cards.slice(0, 8)) {
          const w = el("div", undefined, "wallet-card");
          w.append(el("span", c.pic), el("strong", c.text));
          sheet.append(w);
        }
        printSheet("Speak-up cards", [sheet]);
      })
    );
  }
  /** One card, large enough to hold up for someone to read. */
  function big(c) {
    const view = el("div", undefined, "advocacy-big");
    view.append(el("span", c.pic, "advocacy-big-pic"), el("p", c.text, "advocacy-big-text"));
    page.replaceChildren(
      view,
      button("Read aloud", () => practiceAudio.readText(c.text)),
      button("Back to all cards", grid)
    );
    practiceAudio.readText(c.text);
  }
  grid();
}

/** An optional practice partner that runs on this device. Nothing typed here is sent anywhere. */
function openAIPartner() {
  const P = aiPartner;
  const dialog = dayWorkspace.open("Practice partner");
  dialog.classList.add("lessons", "ai-partner");
  const label = el(
    "p",
    "This is a computer practice partner, not a person. It runs only on this device, and the chat is not saved.",
    "ai-label"
  );
  dialog.append(label);
  if (!P.supported()) {
    dialog.append(
      el("p", "This device can't run the practice partner. Here are practice conversations instead.", "vs-note"),
      button(
        "Open practice conversations",
        /** Closes this and opens the practice conversations. */
        () => {
          dialog.close();
          openConversation();
        },
        "vs-primary"
      )
    );
    return;
  }
  const page = el("div");
  dialog.append(page);
  let engine = null;
  const scenes = el("div", undefined, "lesson-choices");
  // A button for each scene to talk in.
  for (const [id, s] of Object.entries(P.scenes)) scenes.append(button(s.title, () => ready(id), "lesson-entry"));
  page.append(el("h3", "Pick a scene"), scenes);
  /** Asks before the one-time download. After that it goes straight to the talk. */
  async function ready(sceneId) {
    if (engine) return chat(sceneId);
    const status = el(
      "p",
      "The first time, the partner needs a one-time download of about 300 MB from free public servers. Use Wi-Fi.",
      "vs-note"
    );
    status.setAttribute("role", "status");
    page.replaceChildren(
      status,
      button(
        "Download and start",
        /** Downloads the practice partner once (about 300 MB), with progress, then starts the talk. If it can't, offers the practice conversations. */
        async () => {
          try {
            status.textContent = "Downloading… this can take a few minutes.";
            const webllm = await import("https://esm.run/@mlc-ai/web-llm");
            engine = await webllm.CreateMLCEngine(P.MODEL, {
              /** Shows how much has downloaded. */
              initProgressCallback: p => {
                status.textContent = "Downloading… " + Math.round((p.progress || 0) * 100) + "%";
              }
            });
            chat(sceneId);
          } catch {
            status.textContent = "The partner couldn't start on this device. Try the practice conversations instead.";
            page.append(
              /** Closes this and opens the practice conversations. */
              button("Open practice conversations", () => {
                dialog.close();
                openConversation();
              })
            );
          }
        },
        "vs-primary"
      ),
      button("Not now", () => dialog.close())
    );
  }
  /** The talk with the partner. `history` is what the model has seen so far; it is gone when the window closes. */
  function chat(sceneId) {
    const s = P.scenes[sceneId],
      history = [
        { role: "system", content: P.buildPrompt(sceneId) },
        { role: "assistant", content: s.opener }
      ];
    const log = el("ol", undefined, "chat-log");
    log.setAttribute("aria-live", "polite");
    /** Adds a speech bubble to the talk. */
    const add = (who, text, mine) => {
      const li = el("li", undefined, "chat-bubble " + (mine ? "is-mine" : "is-theirs"));
      li.append(el("strong", who), el("span", text));
      log.append(li);
    };
    add("Partner", s.opener, false);
    const input = el("input");
    input.id = "partner-input";
    input.maxLength = 200;
    const field = el("label", "Say something", "vs-field");
    field.append(input);
    const send = button(
      "Send",
      /** Sends what was typed to the partner and shows its reply. After enough turns, the practice ends. */
      async () => {
        const text = input.value.trim();
        if (!text) return;
        if (!P.canTalk(history)) {
          add("Partner", "That's the end of this practice. Nice work!", false);
          send.disabled = true;
          return;
        }
        add("You", text, true);
        input.value = "";
        history.push({ role: "user", content: text });
        try {
          const r = await engine.chat.completions.create({ messages: history, max_tokens: 80, temperature: 0.6 });
          const out = P.filterReply(r.choices?.[0]?.message?.content, sceneId);
          history.push({ role: "assistant", content: out.text });
          add("Partner", out.text, false);
          practiceAudio.readText(out.text);
        } catch {
          add("Partner", "Sorry, something went wrong. Let's try again.", false);
        }
      },
      "vs-primary"
    );
    page.replaceChildren(
      el("h3", s.title),
      log,
      field,
      send,
      button(
        "Stop",
        /** Forgets the talk and closes. */
        () => {
          history.length = 0;
          dialog.close();
        },
        "ai-stop"
      )
    );
    input.focus();
  }
}
