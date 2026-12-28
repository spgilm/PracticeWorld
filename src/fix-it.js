/** fix-it.js — Common phone problems, one step at a time, and settings that make a phone easier (roadmap item 134). */
const fixIt = (() => {
  "use strict";
  const problems = Object.freeze([
    {
      id: "wifi",
      title: "No Wi-Fi",
      pic: "📶",
      steps: [
        ["Look at the top of the screen for the Wi-Fi picture.", "👀"],
        ["Open Settings, then Wi-Fi. Reconnect only if your communication access is safe.", "🔄"],
        ["Move closer to the Wi-Fi box.", "🚶"],
        ["Restart the phone only when your work and access to communication are safe.", "⏻"],
        ["See if other people have Wi-Fi.", "🙋"]
      ]
    },
    {
      id: "battery",
      title: "A flat battery",
      pic: "🔋",
      steps: [
        ["Use a suitable charger that is not damaged.", "🔌"],
        ["Check that both ends are connected, if the cord is safe.", "👀"],
        ["If it is safe, ask for help trying another outlet.", "🔌"],
        ["Wait ten minutes.", "⏳"]
      ]
    },
    {
      id: "sound",
      title: "No sound",
      pic: "🔇",
      steps: [
        ["Press the “louder” button on the side.", "🔊"],
        ["Check for a silent switch.", "🔕"],
        ["Check which device should play sound. Keep access and communication devices connected as needed.", "🎧"],
        ["Restart the phone only when your work and access to communication are safe.", "⏻"]
      ]
    },
    {
      id: "frozen",
      title: "A frozen app",
      pic: "🧊",
      steps: [
        ["Wait for one minute.", "⏳"],
        ["Save your work if you can. Close and reopen the app only when ready.", "❎"],
        ["Restart the phone only when your work and access to communication are safe.", "⏻"],
        ["See if the app needs an update.", "⬆️"]
      ]
    },
    {
      id: "update",
      title: "It wants an update",
      pic: "⬆️",
      steps: [
        ["Check that it’s in Settings, not a pop-up on a website.", "👀"],
        ["Use a suitable charger that is not damaged.", "🔌"],
        ["Connect to a familiar, authorized Wi-Fi network.", "📶"],
        ["Choose a genuine update only when you have time, power, and a way to communicate.", "🌙"]
      ]
    },
    {
      id: "full",
      title: "The phone is full",
      pic: "📦",
      steps: [
        ["Open Settings and look for “Storage.”", "👀"],
        ["Review apps you do not use; keep anything you need or are unsure about.", "🗑️"],
        ["Check which pictures you want to keep before choosing to remove anything.", "🖼️"],
        ["Ask someone before you delete things you’re not sure of.", "🙋"]
      ]
    }
  ]);
  const help = "Ask for help. Show someone the phone and say what you tried.";
  /** What happens after "Did that fix it?". Every path ends in fixed or ask for help. */
  function answer(problem, step, fixed) {
    return fixed
      ? { end: "fixed", text: "You fixed it!" }
      : step + 1 < problem.steps.length
        ? { step: step + 1 }
        : { end: "help", text: help };
  }
  /**
   * Alternatives begin with something the learner notices, not a random result.
   * Every route offers a practical next action, a result to check, and a distinct open outcome.
   * These are fictional observations. The lesson never changes any real phone setting.
   */
  const alternatives = {
    wifi: [
      {
        at: 0,
        id: "network",
        pic: "📶",
        noticed: "Other devices cannot connect either",
        prompt: "A friend’s phone also has no Wi-Fi. The problem may be with the network rather than your phone.",
        action: "Ask the person who looks after the network",
        check: "The network contact says they have checked the Wi-Fi. Try the familiar network again if you want to.",
        success: ["My phone connects now", "The network is working again, and your phone connects to the familiar Wi-Fi."],
        pending: [
          "It still does not connect",
          "The network problem is still open. The network contact can follow up; you can use another trusted connection later."
        ]
      },
      {
        at: 1,
        id: "wrong-network",
        pic: "📱",
        noticed: "I see two similar network names",
        prompt: "The names look almost the same. One belongs to the place you know, and one is unfamiliar.",
        action: "Ask which network name belongs to this place",
        check: "You have the correct network name. Choose it yourself if you have permission, without sharing a password here.",
        success: ["The familiar network connects", "You are connected to the intended network without guessing or sharing a password."],
        pending: [
          "The correct network still asks for help",
          "The right network or its access is not confirmed. Ask its authorized contact before trying again."
        ]
      }
    ],
    battery: [
      {
        at: 0,
        id: "cord",
        pic: "🔌",
        noticed: "The charger looks damaged",
        prompt: "The charger cord looks worn. Leave damaged equipment alone and ask someone you trust about a safe replacement.",
        action: "Ask for an intact compatible charger",
        check:
          "A trusted person checks that the replacement is suitable and undamaged. In this pretend example, you can wait and see whether it charges.",
        success: ["The phone starts charging", "The suitable replacement charges the phone. The damaged charger is not used again."],
        pending: [
          "No suitable charger works or is available",
          "The phone remains uncharged. Leave the damaged equipment alone and ask the device support contact for help."
        ]
      },
      {
        at: 1,
        id: "intermittent",
        pic: "🔋",
        noticed: "It starts charging, then stops again",
        prompt: "The charging symbol appeared but disappeared. Do not force a connector or keep trying damaged equipment.",
        action: "Tell a trusted helper what happened",
        check: "The helper checks the equipment and asks whether the charging symbol stays on with a suitable charger.",
        success: [
          "The charging symbol stays on",
          "Charging appears to be stable with the checked equipment. You can stop troubleshooting and wait."
        ],
        pending: [
          "Charging still stops",
          "The problem is intermittent. It is not fixed yet; ask device support to check it rather than repeatedly plugging it in."
        ]
      }
    ],
    sound: [
      {
        at: 0,
        id: "app",
        pic: "🔊",
        noticed: "Sound works in another app",
        prompt: "A video in a different app has sound. The quiet app may have its own volume or mute control.",
        action: "Look for the quiet app’s own sound setting",
        check: "You recognize the app’s sound control. You can change it if you want, without changing the sound settings for other apps.",
        success: ["The app has sound now", "The app’s sound works. Other audio and communication settings were left as you wanted them."],
        pending: [
          "This app is still silent",
          "Other apps work, but this one is still quiet. You can use captions or ask the app’s support for help."
        ]
      },
      {
        at: 1,
        id: "output",
        pic: "🎧",
        noticed: "Sound may be going to another device",
        prompt: "The phone shows a connected speaker or headphones. It might also be a device you rely on for access.",
        action: "Check the sound output without disconnecting anything",
        check: "You know which output you want. Change only that choice if it is safe for your access needs, or ask for help.",
        success: [
          "Sound comes from the chosen output",
          "Sound is coming from the output you chose. Your communication and access devices remain available."
        ],
        pending: [
          "I cannot change it safely",
          "The audio output is still unresolved. Leave the devices connected as needed and ask a trusted helper."
        ]
      }
    ],
    frozen: [
      {
        at: 0,
        id: "draft",
        pic: "📝",
        noticed: "I have an unsaved message open",
        prompt: "The app froze while you were writing. Closing it or clearing its data could lose the message.",
        action: "Wait and try to save the draft if the app responds",
        check: "After a while, check whether the app responds and whether your draft can be saved. You do not have to force it closed.",
        success: [
          "The app responds and my draft is saved",
          "The app responds again and the draft is saved. You can decide whether to continue."
        ],
        pending: [
          "It is still frozen or the draft is not saved",
          "The draft is still at risk. Ask the app’s support or someone you trust before clearing data or closing it."
        ]
      },
      {
        at: 1,
        id: "repeat",
        pic: "🔁",
        noticed: "The same app freezes every time",
        prompt: "The rest of the phone works, but this app keeps freezing. You can use another activity while the problem is open.",
        action: "Note what happened and ask the app’s official support",
        check: "A support contact offers a safe suggested next step. You can check whether the app now runs without losing your work.",
        success: [
          "The app opens and stays responsive",
          "The app is working for now. Your work is available and you can keep the support note if you need it."
        ],
        pending: [
          "The app freezes again",
          "The repeated freeze is unresolved. Use an alternative if you want and let the official support contact follow up."
        ]
      }
    ],
    update: [
      {
        at: 0,
        id: "popup",
        pic: "⚠️",
        noticed: "The message is on a website, not in Settings",
        prompt: "A website claims that your phone needs an update. Do not use its download or enter personal information.",
        action: "Leave the website and check the phone’s own Settings",
        check: "You are looking at the phone’s own update page. You can compare what it says without returning to the website prompt.",
        success: [
          "Settings says no update is needed",
          "You avoided the website prompt and checked the official update page. No update is needed in this example."
        ],
        pending: [
          "Settings is unclear or shows a real update",
          "Do not use the website prompt. Check an unclear or genuine update with a trusted helper before choosing a suitable time."
        ]
      },
      {
        at: 1,
        id: "access",
        pic: "📅",
        noticed: "I need my phone or communication app soon",
        prompt: "A genuine update may require the phone to restart. You need access to your phone and communication tools.",
        action: "Choose a later time and plan how to stay connected",
        check:
          "You have a suitable time, power, and a way to communicate if the phone restarts. Check the official update status when ready.",
        success: [
          "The official update finishes and my apps work",
          "The official update is complete and the apps you rely on work again. You can stop."
        ],
        pending: [
          "I still need my phone or the update is not complete",
          "The update remains pending. Keep your access to communication and arrange another time or ask for help."
        ]
      }
    ],
    full: [
      {
        at: 0,
        id: "photos",
        pic: "🖼️",
        noticed: "Photos and videos take up most of the space",
        prompt: "There are pictures you want to keep. Do not delete anything just to finish this practice.",
        action: "Review what I want to keep and check backup with permission",
        check: "You have checked which files are safe to remove, if any, and which are kept elsewhere. You choose whether to make space.",
        success: [
          "I chose unwanted files and have enough space",
          "You made enough space using only files you chose to remove after checking what you wanted to keep."
        ],
        pending: [
          "I am not sure which files are safe to remove",
          "Your pictures and videos remain untouched. The storage problem stays open while you ask for help or review backups."
        ]
      },
      {
        at: 1,
        id: "apps",
        pic: "📦",
        noticed: "An app uses lots of space but I rely on it",
        prompt: "An important app takes up space, perhaps because of saved downloads. Deleting the whole app might remove things you need.",
        action: "Look for optional downloads I no longer need",
        check:
          "You checked with a trusted helper if needed. You can review selected, nonessential downloads without deleting the app or its important data.",
        success: [
          "There is enough space and the app still works",
          "You freed space you chose to free, and the app you rely on still works."
        ],
        pending: [
          "There is not enough space or I cannot tell what is safe",
          "The important app and its data stay in place. Ask for help with storage options rather than deleting needed information."
        ]
      }
    ]
  };

  /** The exact decision graph used by the player and scenario inventory. Original yes/no routes remain available. */
  function graph(problem) {
    const nodes = {
      fixed: { text: "You fixed it!", end: true, heading: "Fixed!" },
      help: { text: help, end: true, heading: "Ask for help" },
      deferred: {
        text: "You can leave this problem for later. It is okay that it is not resolved yet.",
        end: true,
        heading: "Not now"
      }
    };
    const choice = (label, feedback, next) => ({ label, feedback, next });
    const stop = () => choice("Not now", "You can decide when to try again.", "deferred");
    const ask = () => choice("Ask for help now", "You do not have to try every step before asking for help.", "help");
    const routes = alternatives[problem.id] || [];
    // Make a step of the story for each thing to try.
    for (const [index, [text, pic]] of problem.steps.entries()) {
      /** The two answers for a step: it worked, or it didn't. */
      const choices = [true, false].map(fixed => {
        const result = answer(problem, index, fixed);
        return choice(
          fixed ? "Yes, it works" : "No, what’s next?",
          result.text || "That step did not solve it. You can try another step or stop.",
          result.end || "step-" + result.step
        );
      });
      // Add the other ways to approach the problem that can be noticed at this step.
      for (const route of routes.filter(r => r.at === index))
        choices.push(choice(route.noticed, "What you noticed gives you another way to approach the problem.", route.id));
      choices.push(ask(), stop());
      nodes["step-" + index] = { text, pic, step: index, choices };
    }
    // Each other way gets its own steps: try it, check it, and whether it worked or is still open.
    for (const route of routes) {
      const { id, pic, prompt, action, check, success, pending } = route;
      const resolved = id + "-resolved",
        unresolved = id + "-open",
        confirm = id + "-check";
      nodes[id] = {
        text: prompt,
        pic,
        heading: "A different situation",
        choices: [
          choice(action, "You chose a next step based on what you noticed.", confirm),
          choice("Leave this for a trusted helper", "You can leave the problem open and get support.", unresolved),
          stop()
        ]
      };
      nodes[confirm] = {
        text: check,
        pic,
        heading: "Check what happened",
        choices: [
          choice(success[0], "You checked what happened before calling it resolved.", resolved),
          choice(pending[0], "The problem is still open. You do not have to keep trying.", unresolved),
          stop()
        ]
      };
      nodes[resolved] = { text: success[1], heading: "Resolved", end: true };
      nodes[unresolved] = { text: pending[1], heading: "Still open", end: true };
    }
    return { id: "fix-" + problem.id, title: problem.title, start: "step-0", nodes };
  }
  // My day has a 40-character label limit. Author short instructions instead of cutting off important qualifications.
  const shortSteps = {
    wifi: [
      "Check the Wi-Fi icon",
      "Reconnect Wi-Fi if access is safe",
      "Move closer to Wi-Fi",
      "Restart when access is safe",
      "Ask if others have Wi-Fi"
    ],
    battery: ["Use a safe compatible charger", "Check intact cord connections", "Ask about another safe outlet", "Wait and check charging"],
    sound: ["Check chosen volume", "Check silent switch", "Keep access devices connected", "Restart when access is safe"],
    frozen: ["Wait briefly", "Save work before reopening app", "Restart when work and access are safe", "Check the official app update"],
    update: [
      "Check updates in Settings",
      "Use a safe compatible charger",
      "Use familiar authorized Wi-Fi",
      "Update when access needs are met"
    ],
    full: ["Review storage", "Review unused apps; keep needed ones", "Check backups before removal", "Ask if unsure before deleting"]
  };
  /** The steps to fix a problem as a My day checklist, with their pictures. */
  function checklist(problem) {
    return problem.steps.map(([, emoji], i) => ({ label: shortSteps[problem.id][i], emoji }));
  }
  const easier = Object.freeze([
    ["Bigger words", "🔠", "Settings, then Display, then Text size."],
    ["Captions", "💬", "Settings, then Accessibility, then Captions. Words show up for videos and calls."],
    ["A phone that reads to you", "🔊", "Settings, then Accessibility. Look for VoiceOver or TalkBack."],
    ["Talk to your phone", "🎙️", "Settings, then Accessibility, then Voice Control or Voice Access."],
    ["Fewer things on the screen", "🧹", "Move the apps you use to the first page. Hide the rest."],
    ["Quiet times", "🌙", "Look for “Do Not Disturb.” Only people you pick can ring."]
  ]);
  const find = id => problems.find(p => p.id === id);
  return { problems, help, answer, graph, checklist, easier, find };
})();
if (typeof module === "object" && module.exports) module.exports = fixIt;
