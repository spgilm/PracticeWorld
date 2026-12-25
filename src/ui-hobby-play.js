/**
 * ui-hobby-play.js — What fishing, mini golf and bowling share: a picture someone touches, a message under it, and buttons for a
 * keyboard, a switch or eye gaze that stay folded for everyone else. The rules are in hobby-rules.js.
 */
const hobbyPlay = (() => {
  "use strict";
  const voices = new WeakMap();
  const NS = "http://www.w3.org/2000/svg";
  const still = () => reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** A picture to touch. `label` says what it shows. */
  function picture(viewBox, label, markup) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    svg.innerHTML = markup;
    return svg;
  }
  /**
   * Someone in a travel scene. A person who uses a wheelchair sits in their own chair, also where others take a seat.
   * @param {string} name Someone in town, or "Player".
   * @param {number} x Where the middle of the body is.
   * @param {number} floor Where the feet or the wheels are.
   * @param {number} tall How tall the person is standing up.
   * @param {boolean} [sits]
   */
  function person(name, x, floor, tall, sits) {
    const figure = characterIllustration(name),
      s = tall / 650;
    const place = (height, art) => `<g transform="translate(${x - 120 * s} ${floor - height * s}) scale(${s})">${art}</g>`;
    if (!sits || usesWheels(figure.dataset.mobility)) return place(650, figure.innerHTML);
    const legs =
      name === "Player" ? avatarKit.color(avatarKit.sanitize(globalThis.practiceAvatarProfile), "pants") : avatarPalettes[name][3];
    return place(
      458,
      `<path fill="${legs}" d="M50 318H190L198 390Q120 404 42 390ZM56 384H106L101 446H62ZM134 384H184L178 446H139Z"/>` +
        '<path fill="#071524" opacity=".28" d="M50 372H190L197 392Q120 404 43 392Z"/>' +
        '<rect x="54" y="440" width="56" height="18" rx="8" fill="#26303c"/><rect x="130" y="440" width="56" height="18" rx="8" fill="#26303c"/>' +
        `<svg width="240" height="380" viewBox="0 0 240 380">${figure.innerHTML}</svg>`
    );
  }
  const usesWheels = mobility => mobility === "wheelchair" || mobility === "power-chair";
  /** Whether the player's own character uses a wheelchair. */
  const playerWheels = () => usesWheels(avatarKit.sanitize(globalThis.practiceAvatarProfile)?.mobility);

  /**
   * Pair each large touch area in a travel scene with a real button in the same order.
   * A target without a `tag` can be touched and has no label in the picture.
   * Keep the fold open and move focus only if the player used a button that was replaced.
   */
  function travelPicture(stage, keys, act) {
    const svg = picture("0 0 720 436", "", "");
    stage.append(svg);
    const dialog = stage.closest("dialog");
    const voice = globalThis.practiceAudio?.tripVoice?.(dialog);
    if (voice) {
      voices.set(stage, voice);
      const stop = button("Stop voice", voice.stop);
      stop.dataset.silent = "true";
      const controls = group("Step audio", button("Hear step", voice.hear), stop);
      controls.dataset.explicitAudio = "true";
      dialog.querySelector(".hobby-say").after(controls);
    }
    svg.addEventListener("click", e => {
      const id = e.target.closest("[data-tap]")?.dataset.tap;
      if (id) act(id);
    });
    showKeysWithoutPictures(stage, keys);
    return (label, art, targets) => {
      const focus = keys.querySelector("button:focus")?.dataset.action;
      const previous = [...keys.querySelectorAll("button")].map(b => b.dataset.action);
      svg.setAttribute("aria-label", label);
      svg.innerHTML =
        art +
        targets
          .map(({ id, tag, x, y, w, h, tx = x + w / 2, ty = y + h / 2 }) => {
            const width = Math.min(w - 6, Math.max(98, tag.length * 20 + 26));
            const label = tag
              ? `<rect x="${tx - width / 2}" y="${ty - 34}" width="${width}" height="68" rx="24" fill="#16344c" stroke="#ffdc76" stroke-width="6"/><text x="${tx}" y="${ty + 12}" text-anchor="middle" font-size="36" font-weight="700" fill="#fff">${tag}</text>`
              : "";
            return `<g data-tap="${id}" cursor="pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>${label}</g>`;
          })
          .join("");
      const buttons = targets.map(({ id, name }) => {
        const b = button(name, () => act(id));
        b.dataset.action = id;
        return b;
      });
      const group = hobbyPlay.group("In the picture", ...buttons);
      keys.querySelector(".hobby-buttons")?.remove();
      keys.append(group);
      if (focus) {
        const same = previous.length === targets.length && targets.every((target, i) => target.id === previous[i]);
        (same ? buttons.find(b => b.dataset.action === focus) : buttons[0])?.focus();
      }
    };
  }
  /** Where a finger or a mouse is, in the picture's own units. */
  function pointIn(svg, event) {
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [at.x, at.y];
  }
  /**
   * Shows something moving. Without motion it goes straight to the end.
   * @param {Element} node Stops when this is no longer on the page.
   * @param {number} steps How many steps there are.
   * @param {number} ms How long it takes.
   * @param {(step:number)=>void} draw Draws one step.
   * @param {()=>void} done Runs once, after the last step.
   */
  function move(node, steps, ms, draw, done) {
    if (still() || steps < 2) {
      draw(steps - 1);
      done();
      return;
    }
    const start = performance.now();
    const frame = now => {
      if (!node.isConnected) return;
      // A frame's clock can begin just before the tap, so the first part is never less than nothing.
      const part = Math.min(1, Math.max(0, (now - start) / ms));
      draw(Math.floor(part * (steps - 1)));
      if (part < 1) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  }
  /**
   * The window: the picture and its message on one side, what to do on the other.
   * @returns {{dialog:HTMLDialogElement, stage:HTMLElement, side:HTMLElement, tell:(words:string, hint?:string)=>void, keys:HTMLDetailsElement}}
   */
  function open(title, cls) {
    const dialog = dayWorkspace.open(title),
      stage = el("div", undefined, "hobby-stage"),
      side = el("div", undefined, "hobby-side"),
      say = el("p", undefined, "hobby-say"),
      keys = el("details", undefined, "setting-fold hobby-keys");
    dialog.classList.add("lessons", "is-wide", "hobby-play", cls);
    say.setAttribute("role", "status");
    keys.append(el("summary", "Play with buttons"));
    keys.open = pressedBy.buttons();
    dialog.append(playSpread([stage, say], [side, keys]));
    function tell(words, hint = "") {
      say.textContent = words;
      voices.get(stage)?.update(words + " " + hint);
    }
    return { dialog, stage, side, keys, tell };
  }
  /** Buttons in a group with a name of its own. */
  function group(name, ...buttons) {
    const box = el("div", undefined, "hobby-buttons");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", name);
    for (const b of buttons) b.dataset.scan = "true";
    box.append(...buttons);
    return box;
  }
  /** When pictures are hidden, expose the alternative controls even after a setting changes. */
  function showKeysWithoutPictures(stage, keys) {
    const show = () => {
      if (stage.firstElementChild && !stage.firstElementChild.getClientRects().length) keys.open = true;
    };
    const observer = new MutationObserver(show);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    keys.closest("dialog").addEventListener("close", () => observer.disconnect(), { once: true });
    show();
  }
  /** "Save a memory" for the Adventure album, which someone opens in the town. */
  function memory(id, tell) {
    const b = button("Save a memory", () => {
      personal = personalWorld.transition(personal, { type: "memory", id });
      b.setAttribute("aria-pressed", "true");
      tell("Saved in your adventure album.");
    });
    b.setAttribute("aria-pressed", String(personal.memories.includes(id)));
    return b;
  }
  /** Tells stickers, "Again" on Home and the counts that someone played. */
  const played = id => globalThis.practiceEvents?.emit("game-tried", { id });
  return { picture, travelPicture, person, playerWheels, pointIn, move, open, group, memory, played, still, showKeysWithoutPictures };
})();
