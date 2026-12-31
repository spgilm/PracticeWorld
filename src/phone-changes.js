/**
 * phone-changes.js — When a phone changes: a setting that moved, a yes for one picture, a way back in, a question that is too old, and
 * a look to try first (roadmap items 691–695). Only the practice phone changes. No real setting, picture or account is touched.
 *
 * They work like the practices in mixups.js: `start()`, `view(state)` and `choose(state, id)`. The screens are in ui-phone-changes.js.
 */
const phoneChanges = (() => {
  "use strict";
  const go = (state, step, extra) => ({ state: { ...state, step, ...extra } });
  const end = (state, ending, extra) => go(state, "done", { ending, ...extra });
  /** Makes one practice. A press that isn't on the screen changes nothing and reads the words again. */
  const practice = (id, title, about, first, view, next) => ({
    id,
    title,
    about,
    start: () => ({ ...first }),
    view,
    choose(state, choice) {
      if (state.step === "done" || !view(state).choices.some(([key]) => key === choice)) return { state, note: view(state).words };
      return next(state, choice);
    }
  });

  // ---- An update moves a setting (691) ----
  const menus = {
    before: ["Wi-Fi", "Sound", "Text size", "Battery"],
    after: ["Connections", "Sound", "Display", "Battery"],
    connections: ["Wi-Fi", "Bluetooth"],
    display: ["Brightness", "Text size", "Dark colors"]
  };
  const moved = practice(
    "moved",
    "A setting has moved",
    "Find it by its name after an update",
    { step: "look" },
    ({ step, open, ending }) => {
      const shown = [
        ["Before the update", menus.before, "Text size", "It was here"],
        open ? [open === "display" ? "Display" : "Connections", menus[open], "Text size", "Here"] : ["After the update", menus.after]
      ];
      if (step === "look")
        return {
          menus: shown,
          words: open
            ? "Connections has Wi-Fi and Bluetooth. Text size isn’t here. Looking around changed nothing."
            : "Your phone has an update. You want Text size, and it isn’t where it was.",
          choices: [
            ["display", "Open Display"],
            ...(open ? [] : [["connections", "Open Connections"]]),
            ["search", "Search for “Text size”"]
          ]
        };
      if (step === "found")
        return {
          menus: shown,
          words: "There it is, in Display. It has a new place and the same name.",
          choices: [
            ["larger", "Make the text larger"],
            ["leave", "Leave it as it is"]
          ]
        };
      return {
        menus: shown,
        sample: { size: ending === "larger" ? "large" : "medium", strong: false },
        words:
          ending === "larger" ? "The text is larger. The setting still does the same thing." : "You know where it is now. Nothing changed.",
        choices: []
      };
    },
    (state, id) =>
      id === "connections"
        ? go(state, "look", { open: id })
        : state.step === "look"
          ? go(state, "found", { open: "display" })
          : end(state, id)
  );

  // ---- A yes for one picture (692) ----
  const pictures = [
    ["dog", "🐶", "My dog"],
    ["lake", "🏞️", "The lake"],
    ["cake", "🎂", "A cake"]
  ];
  const oneTime = practice(
    "one-time",
    "An app wants my pictures",
    "Say yes to one, and only one",
    { step: "asks", sees: [] },
    ({ step, sees, ending }) => {
      const base = { pictures, sees };
      if (step === "asks")
        return {
          ...base,
          words: "You want to print the picture of your dog. The Print app asks for your pictures.",
          choices: [
            ["one", "Only the dog"],
            ["all", "All my pictures"],
            ["no", "Not now"]
          ]
        };
      if (step === "all")
        return {
          ...base,
          words: "Now the app can see every picture you have, and every new one.",
          choices: [
            ["one", "Change it to only the dog"],
            ["keep", "Leave it like this"]
          ]
        };
      if (step === "one")
        return {
          ...base,
          words: sees.length > 1 ? "The app sees two pictures. You said yes twice." : "The app sees one picture. It can’t see the others.",
          choices: [["print", "Print"], ...(sees.length > 1 ? [] : [["more", "Print the lake, too"]])]
        };
      if (step === "again")
        return {
          ...base,
          words: "The phone asks again. Your first yes was only for the dog.",
          choices: [
            ["yes", "Yes, the lake too"],
            ["just", "No, only the dog"]
          ]
        };
      return {
        ...base,
        words: {
          print: "It prints. When you close the app, it can’t see your pictures anymore.",
          keep: "The app still sees all of them. You can change that in Settings on any day.",
          no: "The app sees nothing. You can print it another day."
        }[ending],
        choices: []
      };
    },
    (state, id) => {
      if (id === "one" || id === "just") return go(state, "one", { sees: ["dog"] });
      if (id === "all") return go(state, "all", { sees: pictures.map(p => p[0]) });
      if (id === "more") return go(state, "again");
      if (id === "yes") return go(state, "one", { sees: ["dog", "lake"] });
      return end(state, id, id === "print" ? { sees: [], printed: state.sees } : {});
    }
  );

  // ---- A way back in that is gone (693) ----
  const wayBack = practice(
    "way-back",
    "My old phone is gone",
    "Get back in another way, or wait",
    { step: "locked" },
    ({ step, sent, ending }) => {
      if (step === "locked")
        return {
          lock: "closed",
          words: sent
            ? "The code went to a phone that nobody has. Your mail is still locked."
            : "Your practice mail is locked. It wants to send a code to your old phone, and you don’t have that phone anymore.",
          choices: [
            ...(sent ? [] : [["old", "Send it to the old phone"]]),
            ["other", "Use another way"],
            ["leave", "Leave it locked for now"]
          ]
        };
      if (step === "ways")
        return {
          lock: "closed",
          words: "You set up two other ways last year. Which one do you want?",
          choices: [
            ["dana", "Dana says that it’s me"],
            ["paper", "The paper in my drawer"],
            ["leave", "Leave it locked for now"]
          ]
        };
      return {
        lock: ending === "leave" ? "closed" : "open",
        words: {
          dana: "Dana’s phone asks her: “Is this really you?” She calls you first. Then she says yes, and you’re in.",
          paper: "You hold up the paper, and the phone reads it. You didn’t type a code. You’re in.",
          leave: "It stays locked, and nobody else gets in, either. You can try again another day, with someone if you like."
        }[ending],
        choices: []
      };
    },
    (state, id) => (id === "old" ? go(state, "locked", { sent: true }) : id === "other" ? go(state, "ways") : end(state, id))
  );

  // ---- A question that is too old (694) ----
  const rings = { loud: "Loud", soft: "Soft", buzz: "Only buzz" };
  const tooLate = practice(
    "too-late",
    "The question is too old",
    "An old yes can’t change a new setting",
    { step: "pick", value: "loud" },
    ({ step, value, tried, ending }) => {
      const phone = { setting: ["My phone rings", rings[value]] };
      if (step === "pick")
        return {
          ...phone,
          words: "Your phone rings loud. You want it softer.",
          choices: [["soft", "Change it to Soft"]]
        };
      if (step === "sure")
        return {
          ...phone,
          ask: "Change it to Soft?",
          words: "The phone asks if you’re sure. Nothing has changed yet.",
          choices: [
            ["yes", "Yes, change it"],
            ["later", "Later"]
          ]
        };
      if (step === "old")
        return {
          ...phone,
          ask: "Change it to Soft?",
          old: true,
          words: tried
            ? "“This question is too old,” says the phone. It’s still " + rings[value] + "."
            : value === "buzz"
              ? "Now it only buzzes. The old question is still on the screen."
              : "Some time goes by. You didn’t answer, so nothing changed. It still rings loud.",
          choices: [
            ...(tried ? [] : [["press", "Press the old Yes"]]),
            ...(value === "buzz" ? [] : [["buzz", "Change it to Only buzz"]]),
            ["leave", value === "buzz" ? "Done" : "Leave it loud"]
          ]
        };
      return {
        ...phone,
        words:
          ending === "yes"
            ? "It rings softly now. You said yes in time."
            : value === "buzz"
              ? "Your phone only buzzes. That was your last choice, and it counts."
              : "Your phone still rings loud. You can change it any time.",
        choices: []
      };
    },
    (state, id) => {
      if (id === "soft") return go(state, "sure");
      if (id === "later") return go(state, "old");
      if (id === "press") return go(state, "old", { tried: true });
      if (id === "buzz") return go(state, "old", { value: "buzz", tried: undefined });
      return id === "yes" ? end(state, id, { value: "soft" }) : end(state, id);
    }
  );

  // ---- Try a new look before an update (695) ----
  const newLook = practice(
    "new-look",
    "Try a new look first",
    "Go back, and everything is as it was",
    { step: "try", size: "medium", strong: false },
    ({ step, size, strong, ending }) => {
      const sample = { size, strong },
        same = size === "medium" && !strong;
      if (step === "try")
        return {
          sample,
          words: same
            ? "An update wants to change how your phone looks. Try it first. Nothing is kept yet."
            : "This is only a try: " +
              [size === "large" ? "larger text" : "", strong ? "stronger colors" : ""].filter(Boolean).join(" and ") +
              ".",
          choices: [
            ["size", size === "large" ? "Smaller text again" : "Try larger text"],
            ["strong", strong ? "Softer colors again" : "Try stronger colors"],
            ...(same ? [] : [["keep", "Keep this look"]]),
            ["back", same ? "Not now" : "Go back to my look"]
          ]
        };
      return {
        sample,
        words:
          ending === "keep"
            ? "This is your look now. You can change it any day."
            : "Your phone looks the way it did before: the same text and the same colors.",
        choices: []
      };
    },
    (state, id) => {
      if (id === "size") return go(state, "try", { size: state.size === "large" ? "medium" : "large" });
      if (id === "strong") return go(state, "try", { strong: !state.strong });
      return id === "keep" ? end(state, id) : end(state, id, { size: "medium", strong: false });
    }
  );

  const all = Object.freeze([moved, oneTime, tooLate, newLook, wayBack]);
  return { all, settings: all.filter(p => p !== wayBack), wayBack, menus, pictures, rings, find: id => all.find(p => p.id === id) };
})();
if (typeof module === "object" && module.exports) module.exports = phoneChanges;
