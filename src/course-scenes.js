/** Silent six-second vignettes. The course prompt supplies the full equivalent text.
 * Paths use a 96 × 64 stage. First layer stays in place, second moves once. */
const courseScenes = (() => {
  const clock = "M48 6a26 26 0 1 0 .1 0 M48 12v3 M48 49v3 M28 32h3 M65 32h3";
  const sheet = "M29 7h38v50H29z M39 18h18 M39 28h18 M39 38h9";
  const tablet = "M15 8h66v48H15z M23 18h13v10H23z M42 18h13v10H42z M61 18h12v10H61z M23 36h13v10H23z M42 36h13v10H42z";
  const bubble = "M13 9h69v37H42L27 56V46H13z";
  const dots = "M32 28h1 M47 28h1 M62 28h1";
  const sound = "M56 23q10 9 0 18 M65 14q20 18 0 36 M74 6q28 26 0 52";
  const phone = "M32 5h32v54H32z M45 52h6";
  const lock = "M39 30v-7a9 9 0 0 1 18 0v7 M33 30h30v20H33z";
  const book = "M48 17Q34 7 12 12v39q22-5 36 5 14-10 36-5V12Q62 7 48 17v39";
  const calendar = "M19 12h58v43H19z M19 23h58 M32 6v11 M64 6v11";
  const plate = "M48 7a25 25 0 1 0 .1 0 M11 10v18h9V10 M16 10v44 M83 54V10q-10 14 0 24";
  const scenes = {
    falls: ["M14 54h20V42h20V30h20V18h12", "M22 34l20-14 M36 18h8v8", "slide"],
    skin: ["M14 50h68 M20 50V34q0-6 6-6h44q6 0 6 6v16", "M34 20q14-12 28 0 M58 12l5 8-10 2", "turn"],
    lifting: ["M20 56h56 M48 10v14 M30 24h36", "M34 24v14q14 14 28 0V24", "rise"],
    hydration: ["M32 10h32l-5 44H37z", "M36 28h24l-3 23H39z", "rise"],
    "mental-health": [
      "M30 54V44q-10-4-10-18Q20 8 44 8q24 0 24 22l8 12h-8v6q0 6-10 6v6",
      "M44 20q-10-6-12 4 0 6 12 14 12-8 12-14-2-10-12-4",
      "rise"
    ],
    pain: ["M24 54V26q0-16 24-16t24 16v28", "M50 16l-10 18h12l-8 18", "rise"],
    families: ["M12 32l36-24 36 24 M20 28v26h56V28", "M38 54V42q10-10 20 0v12 M48 30v2", "rise"],
    "assistive-tech": ["M26 6h44v52H26z M44 52h8", "M36 20h24 M36 30h24 M36 40h14", "write"],
    "stepping-back": ["M8 54h22V42h22V30h22V18h14", "M20 38v-8 M20 24a4 4 0 1 0 .1 0 M42 26v-8 M42 12a4 4 0 1 0 .1 0", "slide"],
    "faith-culture": ["M16 54h64 M22 54V30h52v24", "M48 8l22 22H26z M42 54V42h12v12", "rise"],
    "social-media": ["M32 5h32v54H32z M45 52h6", "M40 22a8 8 0 1 0 16 0 8 8 0 1 0-16 0 M38 42h20", "dim"],
    scams: ["M32 5h32v54H32z M45 52h6", "M41 24q0-8 7-8t7 7q0 5-7 9v3 M48 42v1", "rise"],
    "money-help": ["M16 16h64v36H16z M16 16l32 20 32-20", "M48 42a7 7 0 1 0 .1 0", "rise"],
    "staff-changes": ["M18 56V10h28v46z M40 34v2", "M58 56V44q0-8 9-8t9 8v12 M67 20a6 6 0 1 0 .1 0", "slide"],
    couples: [
      "M12 32l36-24 36 24 M20 28v28h56V28",
      "M39 38a4 4 0 1 0 .1 0 M57 38a4 4 0 1 0 .1 0 M32 56q7-12 14 0 M50 56q7-12 14 0",
      "rise"
    ],
    "personal-care": ["M30 58V8h36v50z M58 34v2", "M20 58h56 M42 20h12 M42 26h12", "rise"],
    "doctor-visits": ["M16 58V20h40v38z M36 28v16 M28 36h16", "M70 26a6 6 0 1 0 .1 0 M62 58V46q0-8 8-8t8 8v12", "slide"],
    "support-plan": ["M26 6h44v52H26z", "M34 18l4 4 7-8 M50 19h12 M34 34l4 4 7-8 M50 35h12 M34 49h28", "write"],
    "working-alone": ["M20 58V26l28-18 28 18v32", "M48 24a7 7 0 0 1 7 7q0 5-7 12-7-7-7-12a7 7 0 0 1 7-7", "dim"],
    "person-centered": [clock, "M48 13v19l15 6", "turn"],
    communication: [tablet, "M53 54V34l17 14-10 1", "tap"],
    behavior: ["M9 8h64v40H9z M33 55h16", "M27 21h27l-7-6 M55 34H28l6 6", "slide"],
    teaching: ["M20 21h44v18q0 15-22 15T20 39z M64 25h6q16 8-6 15", "M31 16q-6-5 0-10 M44 16q-6-5 0-10 M57 16q-6-5 0-10", "rise"],
    "job-coach": ["M8 30h80 M8 55h80 M13 13v42 M83 13v42", "M43 12h25v17H43z M55 12v7", "slide"],
    documentation: [sheet, "M47 49l4-11 22-22 7 7-22 22z", "write"],
    reporting: [bubble, dots, "speak"],
    incidents: ["M10 46h74 M16 51h62", "M25 44l22-34 22 34z M47 24v7 M47 37v1", "rise"],
    medication: [sheet, "M9 27h15v26H9z M8 21h17 M67 36l13 13 M80 36L67 49", "slide"],
    boundaries: [phone, "M39 29a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M44 29h8 M48 25v8", "rise"],
    mobility: ["M8 52h80 M10 51l73-34v35", "M30 37V14h29v23 M30 30h29", "slide"],
    mealtime: [plate, "M35 28h26v10H35z M44 28v10 M53 28v10", "slide"],
    trauma: ["M14 51V16l19-9 15 14L63 7l19 9v35 M48 21v32", "M42 36h12v9H42z", "rise"],
    privacy: [bubble, lock, "rise"],
    seizure: [clock, "M48 32V13 M48 32h13", "turn"],
    "tech-help": ["M32 5h32v54H32z M45 52h6", "M41 28v-5q0-7 7-7t7 7v5 M37 28h22v14H37z", "dim"],
    "fire-safety": ["M12 34L48 7l36 27 M20 28v30h56V28", "M39 42a9 5 0 1 0 18 0 9 5 0 1 0-18 0 M32 35q-6 7 0 14 M64 35q6 7 0 14", "speak"],
    "emergency-prep": ["M13 17h65v30H13z M83 26v12", "M22 25v14 M30 25v14 M38 25v14", "dim"],
    deescalation: ["M12 10h36v43H12z M22 19h16 M22 29h16 M22 39h5", sound, "speak"],
    relationships: [calendar, "M39 34q4-10 11-3 9-7 11 3 0 5-11 12-11-7-11-12", "rise"],
    culture: ["M10 45h76 M20 54h56", "M32 42a16 16 0 0 1 32 0 M48 19v-6 M26 25l-5-5 M70 25l5-5", "set"],
    aging: ["M14 29h67v25H14z M34 29v-9h27v9", "M20 16h55v7H20z", "set"],
    autism: [tablet, "M56 34l14 14 M70 34L56 48", "tap"],
    sensory: ["M12 24h14l17-13v42L26 40H12z", sound, "speak"],
    decisions: [calendar, "M53 31h15v15H53z", "slide"],
    alternatives: [sheet, "M64 31v10 M64 48v1", "rise"],
    inclusion: [book, "M21 25l17 4 M21 34l17 4", "write"],
    transport: ["M27 13v35h48 M36 14h31v30", "M65 11L32 46h37", "slide"],
    infection: ["M27 54h42 M19 42q29 9 58 0 M14 32V11h30v9", "M44 25q-10 12 0 12t0-12", "set"],
    evv: [phone, "M39 20l18 18 M57 20L39 38", "rise"],
    grief: ["M12 48h72", "M36 43V17l29-7v27 M36 43a7 5 0 1 1-1-1 M65 37a7 5 0 1 1-1-1", "rise"]
  };
  /** Plays a course's short moving picture once, unless motion is reduced, play is simplified or the quiet space is open. */
  function play(wrap, id, choices) {
    const cue = scenes[id];
    if (
      !cue ||
      document.body.matches(".reduce-motion,.simple-play,.text-first") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector("dialog.quiet-space[open]")
    )
      return;
    const scene = wrap.querySelector(".role-scene");
    const stage = el("div", undefined, "course-moment");
    scene.replaceWith(stage);
    stage.append(scene);
    const ns = "http://www.w3.org/2000/svg";
    const art = document.createElementNS(ns, "svg");
    art.setAttribute("viewBox", "0 0 96 64");
    art.setAttribute("aria-hidden", "true");
    art.setAttribute("class", "course-cue cue-" + cue[2]);
    // Draw the scene's two shapes.
    for (const d of cue.slice(0, 2)) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      art.append(path);
    }
    const skip = button(staffT("Skip animation"), () => finish(true), "course-skip");
    /** Ends the moving picture and shows the scene. Skip, or focus on Skip, moves focus to the first choice. */
    function finish(move) {
      if (!stage.parentNode) return;
      const focus = move || document.activeElement === skip;
      stage.replaceWith(scene);
      if (focus) choices.querySelector("button")?.focus();
    }
    /** When the picture finishes moving, end it. */
    art.addEventListener("animationend", event => {
      if (event.target === art) finish(false);
    });
    /** If the movement is cut off, end it too. */
    art.addEventListener("animationcancel", event => {
      if (event.target === art) finish(false);
    });
    stage.append(art, skip);
  }
  return { scenes, play };
})();
if (typeof module === "object" && module.exports) module.exports = courseScenes;
