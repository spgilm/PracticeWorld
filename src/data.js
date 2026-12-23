/**
 * data.js — Authored DSP scenario graphs and communication vocabulary. Preserve stable identifiers, role perspective and refusal routes.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
// Authored DSP scenarios, communication contexts and vocabulary. Preserve stable IDs and consent-centered feedback.
const scenarios = [
  {
    id: "choice",
    title: "A change of plans",
    tag: "Choice and autonomy",
    start: "start",
    nodes: {
      start: {
        text: "Jordan declines a planned community outing and points to a quiet space.",
        choices: [
          {
            label: "Acknowledge the choice and ask what Jordan prefers.",
            next: "support",
            feedback: "The schedule is not consent.",
            or: [{ next: "alternate", feedback: "A coworker says the outing has already been booked." }]
          },
          {
            label: "Insist that everyone must attend.",
            next: "repair",
            feedback: "An optional activity should remain voluntary."
          }
        ]
      },
      repair: {
        text: "Jordan repeats: Not today.",
        choices: [
          {
            label: "Apologize and ask what support is wanted.",
            next: "support",
            feedback: "You can repair a misunderstanding."
          },
          {
            label: "Ask a coworker to help clarify without overriding Jordan.",
            next: "support",
            feedback: "Support should keep Jordan involved."
          }
        ]
      },
      support: {
        text: "Jordan chooses quiet music. A coworker asks about the schedule.",
        choices: [
          {
            label: "Coordinate the requested support.",
            next: "record",
            feedback: "Respect the choice while coordinating the shift."
          },
          {
            label: "Describe the outing as a failure.",
            next: "record",
            feedback: "Avoid framing a voluntary choice as failure."
          }
        ]
      },
      record: {
        text: "Prepare a fictional activity note.",
        choices: [
          {
            label: "Record the expressed preference and actual support.",
            next: "done",
            feedback: "Separate communication from staff actions."
          },
          {
            label: "Write only 'refused program'.",
            next: "done",
            feedback: "A label loses useful context."
          }
        ]
      },
      done: {
        text: "Reflect on how choices can remain voluntary.",
        end: true
      },
      alternate: {
        text: "Jordan still wants quiet time; the transport has already arrived.",
        choices: [
          {
            label: "Tell the team Jordan is staying, and arrange the requested support.",
            next: "follow",
            feedback: "The transport plan can change without changing Jordan's choice."
          },
          {
            label: "Ask Jordan if they want to discuss another outing later.",
            next: "deferred",
            feedback: "A future invitation is optional, not a promise."
          }
        ]
      },
      follow: {
        text: "The coworker agrees but asks you to explain the change in the shift note.",
        choices: [
          {
            label: "Record Jordan's preference and the support actually provided.",
            next: "confirmed",
            feedback: "The note describes the choice without judging it."
          },
          {
            label: "Record the remaining transport task separately.",
            next: "unresolved",
            feedback: "The next shift can follow up without treating attendance as required."
          }
        ]
      },
      confirmed: { text: "Jordan has quiet time and the team has an accurate note.", end: true },
      unresolved: { text: "Jordan's choice stands; the transport coordination is still open.", end: true },
      deferred: { text: "Jordan can decide later whether another outing is wanted.", end: true }
    }
  },
  {
    id: "handoff",
    title: "The missing note",
    tag: "Documentation integrity",
    start: "start",
    nodes: {
      start: {
        text: "A record is missing. You did not observe the activity.",
        choices: [
          {
            label: "Find the person who observed the event.",
            next: "source",
            feedback: "A missing record is not evidence.",
            or: [{ next: "alternate", feedback: "The only observer is unavailable until the next shift." }]
          },
          {
            label: "Fill in the usual routine.",
            next: "repair",
            feedback: "Do not invent an observation."
          }
        ]
      },
      source: {
        text: "An observer is available; occurrence and recording times differ.",
        choices: [
          {
            label: "Follow the approved late-entry process.",
            next: "handoff",
            feedback: "Keep the actual timestamps and attribution."
          },
          {
            label: "Backdate it to look timely.",
            next: "repair",
            feedback: "Do not conceal a recording delay."
          }
        ]
      },
      repair: {
        text: "The proposed record has not been finalized.",
        choices: [
          {
            label: "Discard the unsupported draft and seek verified information.",
            next: "handoff",
            feedback: "Protect the accuracy of the record."
          },
          {
            label: "Submit it to meet a target.",
            next: "handoff",
            feedback: "Completeness does not justify fabrication."
          }
        ]
      },
      handoff: {
        text: "The next shift asks whether the issue is resolved.",
        choices: [
          {
            label: "Describe the verified status and pending tasks.",
            next: "done",
            feedback: "Preserve uncertainty in the handoff."
          },
          {
            label: "Say everything is complete without checking.",
            next: "done",
            feedback: "This can hide unresolved work."
          }
        ]
      },
      done: {
        text: "Reflect on accuracy versus completion.",
        end: true
      },
      alternate: {
        text: "A coworker remembers the usual routine but cannot confirm this event.",
        choices: [
          {
            label: "Mark the observation as unverified and contact the authorized lead.",
            next: "follow",
            feedback: "The gap is visible without inventing a record."
          },
          {
            label: "Keep the record marked missing and arrange a specific follow-up.",
            next: "deferred",
            feedback: "A pending task needs a clear owner and status."
          }
        ]
      },
      follow: {
        text: "The lead asks whether the observer can provide a late entry when available.",
        choices: [
          {
            label: "Arrange an approved late entry with the actual times.",
            next: "confirmed",
            feedback: "The observer can document only what was actually observed."
          },
          {
            label: "Keep the unresolved gap in the handoff if the observer cannot confirm it.",
            next: "unresolved",
            feedback: "An unresolved gap is more accurate than a guessed event."
          }
        ]
      },
      confirmed: { text: "The late entry is arranged, with attribution and actual timestamps preserved.", end: true },
      unresolved: { text: "The gap remains explicitly unverified for the next shift.", end: true },
      deferred: { text: "The follow-up has an owner; no observation has been invented.", end: true }
    }
  },
  {
    id: "access",
    title: "The inaccessible screen",
    tag: "Accessible support",
    start: "start",
    nodes: {
      start: {
        text: "Sam has difficulty activating small tablet controls.",
        choices: [
          {
            label: "Ask Sam what would help.",
            next: "settings",
            feedback: "Start with the person's preferences.",
            or: [{ next: "alternate", feedback: "Sam asks for larger controls, but the app cannot enlarge them." }]
          },
          {
            label: "Choose for Sam.",
            next: "repair",
            feedback: "Taking over removes an opportunity to choose."
          }
        ]
      },
      repair: {
        text: "Sam indicates a wish to choose independently.",
        choices: [
          {
            label: "Return control and ask before assisting.",
            next: "settings",
            feedback: "Respect independent participation."
          },
          {
            label: "Offer a different input method for Sam to consider.",
            next: "settings",
            feedback: "Offer, rather than impose, an adjustment."
          }
        ]
      },
      settings: {
        text: "Sam asks for larger controls and time.",
        choices: [
          {
            label: "Offer the requested change.",
            next: "verify",
            feedback: "Adjustments can be tried and reversed."
          },
          {
            label: "Enable every setting without discussion.",
            next: "verify",
            feedback: "More settings are not always better."
          }
        ]
      },
      verify: {
        text: "The screen has changed.",
        choices: [
          {
            label: "Invite Sam to try it and ask whether it helps.",
            next: "done",
            feedback: "Verify the result with the user."
          },
          {
            label: "Close the issue without checking.",
            next: "done",
            feedback: "A change is not proof of accessibility."
          }
        ]
      },
      done: {
        text: "Reflect on accessible choice.",
        end: true
      },
      alternate: {
        text: "Sam wants to make the choice, and a coworker offers to tap for Sam.",
        choices: [
          {
            label: "Ask Sam whether another input method would help.",
            next: "follow",
            feedback: "The alternative is offered, not imposed."
          },
          {
            label: "Offer to pause and return when an accessible option is available.",
            next: "deferred",
            feedback: "Sam does not have to complete the activity now."
          }
        ]
      },
      follow: {
        text: "Sam tries another input method but says it is still difficult.",
        choices: [
          {
            label: "Ask what would help, then test a different option with Sam's agreement.",
            next: "confirmed",
            feedback: "Sam confirms this change works."
          },
          {
            label: "Report the barrier and leave the activity open for later.",
            next: "unresolved",
            feedback: "A failed adjustment needs follow-up, not a false completion."
          }
        ]
      },
      confirmed: { text: "Sam can make the choice with an agreed accessible option.", end: true },
      unresolved: { text: "The barrier is reported; Sam keeps control of when to return.", end: true },
      deferred: { text: "The activity is paused without taking over Sam's choice.", end: true }
    }
  },
  {
    id: "support",
    title: "The missing form",
    tag: "Technical customer success",
    start: "start",
    nodes: {
      start: {
        text: "A staff member cannot see a fictional required form.",
        choices: [
          {
            label: "Collect role, assignment and sanitized reproduction steps.",
            next: "scope",
            feedback: "Gather relevant diagnostic evidence.",
            or: [{ next: "alternate", feedback: "The approved role is correct, but the form is still missing." }]
          },
          {
            label: "Ask for passwords and member records.",
            next: "repair",
            feedback: "Never request unnecessary sensitive data."
          }
        ]
      },
      scope: {
        text: "A fictional test account reproduces the problem.",
        choices: [
          {
            label: "Inspect authorized role configuration.",
            next: "verify",
            feedback: "Use a controlled test environment."
          },
          {
            label: "Grant administrator privileges to everyone.",
            next: "repair",
            feedback: "Avoid unnecessary privilege expansion."
          }
        ]
      },
      repair: {
        text: "The proposed step presents unnecessary risk.",
        choices: [
          {
            label: "Use sanitized evidence and authorized escalation.",
            next: "verify",
            feedback: "Preserve security while troubleshooting."
          },
          {
            label: "Share an administrator account.",
            next: "verify",
            feedback: "Shared accounts undermine accountability."
          }
        ]
      },
      verify: {
        text: "An authorized test configuration restores the form.",
        choices: [
          {
            label: "Check intended access and unintended access.",
            next: "done",
            feedback: "Validate the fix and permission boundaries."
          },
          {
            label: "Close the ticket without testing.",
            next: "done",
            feedback: "Verify the actual outcome."
          }
        ]
      },
      done: {
        text: "Reflect on restoring access without expanding privileges.",
        end: true
      },
      alternate: {
        text: "The staff member needs the form this shift and asks for administrator access.",
        choices: [
          {
            label: "Reproduce the issue with fictional data and escalate the defect.",
            next: "follow",
            feedback: "The escalation keeps the existing permission boundaries."
          },
          {
            label: "Ask the authorized lead about an approved temporary workflow.",
            next: "deferred",
            feedback: "A temporary process must not bypass access controls."
          }
        ]
      },
      follow: {
        text: "A test fix is ready, but another role might now see the form.",
        choices: [
          {
            label: "Test both authorized and unauthorized roles before release.",
            next: "confirmed",
            feedback: "Both role checks pass; only intended access is restored."
          },
          {
            label: "Hold the fix if permission boundaries are not confirmed.",
            next: "unresolved",
            feedback: "An unverified fix stays out of production."
          }
        ]
      },
      confirmed: { text: "Access is restored only after the intended boundaries are verified.", end: true },
      unresolved: { text: "The ticket remains open pending permission verification.", end: true },
      deferred: { text: "The temporary process is referred for approval; privileges are unchanged.", end: true }
    }
  },
  {
    id: "partner",
    title: "Being a communication partner",
    tag: "AAC partner training",
    start: "start",
    nodes: {
      start: {
        text: "A coworker is composing a message on an AAC device.",
        choices: [
          {
            label: "Wait and speak directly to the coworker.",
            next: "clarify",
            feedback: "Give communication time and attention.",
            or: [{ next: "alternate", feedback: "The AAC device loses power before the message is finished." }]
          },
          {
            label: "Guess the message and finish it for them.",
            next: "repair",
            feedback: "Avoid assuming someone else's intended message."
          }
        ]
      },
      repair: {
        text: "The coworker indicates that you misunderstood.",
        choices: [
          {
            label: "Acknowledge the mistake and offer time to clarify.",
            next: "clarify",
            feedback: "The communication partner shares responsibility for repair."
          },
          {
            label: "Ask whether a different communication method is preferred.",
            next: "clarify",
            feedback: "Offer alternatives without taking control."
          }
        ]
      },
      clarify: {
        text: "The coworker communicates 'not now'.",
        choices: [
          {
            label: "Acknowledge the request and stop asking questions.",
            next: "done",
            feedback: "Respect refusal and allow space."
          },
          {
            label: "Repeat the question until you get a different answer.",
            next: "done",
            feedback: "Do not pressure someone to change a refusal."
          }
        ]
      },
      done: {
        text: "Reflect on your role as a communication partner.",
        end: true
      },
      alternate: {
        text: "The coworker points to a paper board but looks away when you offer it.",
        choices: [
          {
            label: "Ask whether they want the board, a charger, or more time.",
            next: "follow",
            feedback: "The coworker decides how to continue."
          },
          {
            label: "Offer to stop and make the device available again later.",
            next: "deferred",
            feedback: "Communication can wait without being treated as a failed task."
          }
        ]
      },
      follow: {
        text: "The coworker chooses the board and begins a new message.",
        choices: [
          {
            label: "Wait for the full message and confirm only what was communicated.",
            next: "confirmed",
            feedback: "The message belongs to the person communicating."
          },
          {
            label: "Respect a signal to stop, even if the message is incomplete.",
            next: "unresolved",
            feedback: "An unfinished message does not create permission to guess."
          }
        ]
      },
      confirmed: { text: "The coworker's message is understood using their chosen method.", end: true },
      unresolved: { text: "The message stays unfinished by choice, without guessing.", end: true },
      deferred: { text: "The conversation is paused; the device can be offered again later.", end: true }
    }
  },
  {
    id: "partner-repair",
    title: "When communication is misunderstood",
    tag: "Communication partner practice",
    start: "start",
    nodes: {
      start: {
        text: "A coworker using AAC selects a phrase. You are unsure whether you understood.",
        choices: [
          {
            label: "Acknowledge uncertainty and give time.",
            next: "repair",
            feedback: "Communication repair is shared.",
            or: [{ next: "alternate", feedback: "Your coworker indicates the meaning is still wrong after a clarification." }]
          },
          { label: "Assume the intended message.", next: "repair", feedback: "Guessing can erase the intended meaning." }
        ]
      },
      repair: {
        text: "The coworker indicates that your interpretation was wrong.",
        choices: [
          { label: "Invite clarification without demanding a response.", next: "boundary", feedback: "Offer a chance to repair." },
          {
            label: "Ask whether they prefer another communication method.",
            next: "boundary",
            feedback: "Offer alternatives without replacing their device."
          }
        ]
      },
      boundary: {
        text: "The coworker selects 'not now'.",
        choices: [
          { label: "Respect the request and stop asking.", next: "end", feedback: "A refusal is valid communication." },
          { label: "Continue prompting.", next: "end", feedback: "Repeated prompting may undermine autonomy." }
        ]
      },
      end: { text: "Optional reflection: How can you share responsibility for communication without taking control?", end: true },
      alternate: {
        text: "Another coworker offers to interpret the message without being asked.",
        choices: [
          {
            label: "Ask the person whether they want that help or a different method.",
            next: "follow",
            feedback: "Only the communicator decides whether interpretation is wanted."
          },
          {
            label: "Offer a pause without requiring the person to explain.",
            next: "deferred",
            feedback: "The person can stop a conversation without justifying it."
          }
        ]
      },
      follow: {
        text: "The person chooses to try writing, then indicates they need more time.",
        choices: [
          {
            label: "Wait quietly and confirm the meaning only when invited.",
            next: "confirmed",
            feedback: "The person sets the pace of the repair."
          },
          {
            label: "Acknowledge that the meaning remains unclear and stop.",
            next: "unresolved",
            feedback: "Uncertainty can remain without putting pressure on the person."
          }
        ]
      },
      confirmed: { text: "The person confirms the meaning in their own time.", end: true },
      unresolved: { text: "The conversation ends with its meaning still open, without assumptions.", end: true },
      deferred: { text: "The conversation is paused at the person's request.", end: true }
    }
  }
];
const contexts = [
  {
    id: "grocery",
    title: "Grocery store",
    speaker: "Alex, supervisor",
    prompt: "Would you like to continue stocking shelves, or do you need something?"
  },
  {
    id: "cafe",
    title: "Café",
    speaker: "Morgan, coworker",
    prompt: "Would you like to try preparing the next order, or would you like help?"
  },
  {
    id: "library",
    title: "Library",
    speaker: "Robin, supervisor",
    prompt: "Would you like to sort the books now, or take a break first?"
  },
  {
    id: "shop",
    title: "Retail shop",
    speaker: "Casey, customer",
    prompt: "Could you show me where the notebooks are?"
  }
];
const words = [
  "Hello",
  "I",
  "want",
  "need",
  "help",
  "a break",
  "more time",
  "please",
  "yes",
  "no",
  "not now",
  "stop",
  "show me",
  "again",
  "finished",
  "thank you",
  "water",
  "somewhere quiet",
  "alone",
  "with someone",
  "I don't understand",
  "something else"
];
globalThis.practiceWords = words;
if (typeof module !== "undefined") module.exports = { scenarios, contexts, words };
