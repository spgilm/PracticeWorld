/**
 * data.js — Authored DSP scenario graphs and communication vocabulary. Preserve stable identifiers, role perspective and refusal routes.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
// Authored DSP scenarios, communication contexts and vocabulary. Preserve stable IDs and consent-centered feedback.
const scenarios=[
  {
    "id": "choice",
    "title": "A change of plans",
    "tag": "Choice and autonomy",
    "start": "start",
    "nodes": {
      "start": {
        "text": "Jordan declines a planned community outing and points to a quiet space.",
        "choices": [
          {
            "label": "Acknowledge the choice and ask what Jordan prefers.",
            "next": "support",
            "feedback": "The schedule is not consent."
          },
          {
            "label": "Insist that everyone must attend.",
            "next": "repair",
            "feedback": "An optional activity should remain voluntary."
          }
        ]
      },
      "repair": {
        "text": "Jordan repeats: Not today.",
        "choices": [
          {
            "label": "Apologize and ask what support is wanted.",
            "next": "support",
            "feedback": "You can repair a misunderstanding."
          },
          {
            "label": "Ask a coworker to help clarify without overriding Jordan.",
            "next": "support",
            "feedback": "Support should keep Jordan involved."
          }
        ]
      },
      "support": {
        "text": "Jordan chooses quiet music. A coworker asks about the schedule.",
        "choices": [
          {
            "label": "Coordinate the requested support.",
            "next": "record",
            "feedback": "Respect the choice while coordinating the shift."
          },
          {
            "label": "Describe the outing as a failure.",
            "next": "record",
            "feedback": "Avoid framing a voluntary choice as failure."
          }
        ]
      },
      "record": {
        "text": "Prepare a fictional activity note.",
        "choices": [
          {
            "label": "Record the expressed preference and actual support.",
            "next": "done",
            "feedback": "Separate communication from staff actions."
          },
          {
            "label": "Write only 'refused program'.",
            "next": "done",
            "feedback": "A label loses useful context."
          }
        ]
      },
      "done": {
        "text": "Reflect on how choices can remain voluntary.",
        "end": true
      }
    }
  },
  {
    "id": "handoff",
    "title": "The missing note",
    "tag": "Documentation integrity",
    "start": "start",
    "nodes": {
      "start": {
        "text": "A record is missing. You did not observe the activity.",
        "choices": [
          {
            "label": "Find the person who observed the event.",
            "next": "source",
            "feedback": "A missing record is not evidence."
          },
          {
            "label": "Fill in the usual routine.",
            "next": "repair",
            "feedback": "Do not invent an observation."
          }
        ]
      },
      "source": {
        "text": "An observer is available; occurrence and recording times differ.",
        "choices": [
          {
            "label": "Follow the approved late-entry process.",
            "next": "handoff",
            "feedback": "Keep the actual timestamps and attribution."
          },
          {
            "label": "Backdate it to look timely.",
            "next": "repair",
            "feedback": "Do not conceal a recording delay."
          }
        ]
      },
      "repair": {
        "text": "The proposed record has not been finalized.",
        "choices": [
          {
            "label": "Discard the unsupported draft and seek verified information.",
            "next": "handoff",
            "feedback": "Protect the accuracy of the record."
          },
          {
            "label": "Submit it to meet a target.",
            "next": "handoff",
            "feedback": "Completeness does not justify fabrication."
          }
        ]
      },
      "handoff": {
        "text": "The next shift asks whether the issue is resolved.",
        "choices": [
          {
            "label": "Describe the verified status and pending tasks.",
            "next": "done",
            "feedback": "Preserve uncertainty in the handoff."
          },
          {
            "label": "Say everything is complete without checking.",
            "next": "done",
            "feedback": "This can hide unresolved work."
          }
        ]
      },
      "done": {
        "text": "Reflect on accuracy versus completion.",
        "end": true
      }
    }
  },
  {
    "id": "access",
    "title": "The inaccessible screen",
    "tag": "Accessible support",
    "start": "start",
    "nodes": {
      "start": {
        "text": "Sam has difficulty activating small tablet controls.",
        "choices": [
          {
            "label": "Ask Sam what would help.",
            "next": "settings",
            "feedback": "Start with the person's preferences."
          },
          {
            "label": "Choose for Sam.",
            "next": "repair",
            "feedback": "Taking over removes an opportunity to choose."
          }
        ]
      },
      "repair": {
        "text": "Sam indicates a wish to choose independently.",
        "choices": [
          {
            "label": "Return control and ask before assisting.",
            "next": "settings",
            "feedback": "Respect independent participation."
          },
          {
            "label": "Offer a different input method for Sam to consider.",
            "next": "settings",
            "feedback": "Offer, rather than impose, an adjustment."
          }
        ]
      },
      "settings": {
        "text": "Sam asks for larger controls and time.",
        "choices": [
          {
            "label": "Offer the requested change.",
            "next": "verify",
            "feedback": "Adjustments can be tried and reversed."
          },
          {
            "label": "Enable every setting without discussion.",
            "next": "verify",
            "feedback": "More settings are not always better."
          }
        ]
      },
      "verify": {
        "text": "The screen has changed.",
        "choices": [
          {
            "label": "Invite Sam to try it and ask whether it helps.",
            "next": "done",
            "feedback": "Verify the result with the user."
          },
          {
            "label": "Close the issue without checking.",
            "next": "done",
            "feedback": "A change is not proof of accessibility."
          }
        ]
      },
      "done": {
        "text": "Reflect on accessible choice.",
        "end": true
      }
    }
  },
  {
    "id": "support",
    "title": "The missing form",
    "tag": "Technical customer success",
    "start": "start",
    "nodes": {
      "start": {
        "text": "A staff member cannot see a fictional required form.",
        "choices": [
          {
            "label": "Collect role, assignment and sanitized reproduction steps.",
            "next": "scope",
            "feedback": "Gather relevant diagnostic evidence."
          },
          {
            "label": "Ask for passwords and member records.",
            "next": "repair",
            "feedback": "Never request unnecessary sensitive data."
          }
        ]
      },
      "scope": {
        "text": "A fictional test account reproduces the problem.",
        "choices": [
          {
            "label": "Inspect authorized role configuration.",
            "next": "verify",
            "feedback": "Use a controlled test environment."
          },
          {
            "label": "Grant administrator privileges to everyone.",
            "next": "repair",
            "feedback": "Avoid unnecessary privilege expansion."
          }
        ]
      },
      "repair": {
        "text": "The proposed step presents unnecessary risk.",
        "choices": [
          {
            "label": "Use sanitized evidence and authorized escalation.",
            "next": "verify",
            "feedback": "Preserve security while troubleshooting."
          },
          {
            "label": "Share an administrator account.",
            "next": "verify",
            "feedback": "Shared accounts undermine accountability."
          }
        ]
      },
      "verify": {
        "text": "An authorized test configuration restores the form.",
        "choices": [
          {
            "label": "Check intended access and unintended access.",
            "next": "done",
            "feedback": "Validate the fix and permission boundaries."
          },
          {
            "label": "Close the ticket without testing.",
            "next": "done",
            "feedback": "Verify the actual outcome."
          }
        ]
      },
      "done": {
        "text": "Reflect on restoring access without expanding privileges.",
        "end": true
      }
    }
  },
  {
    "id": "partner",
    "title": "Being a communication partner",
    "tag": "AAC partner training",
    "start": "start",
    "nodes": {
      "start": {
        "text": "A coworker is composing a message on an AAC device.",
        "choices": [
          {
            "label": "Wait and speak directly to the coworker.",
            "next": "clarify",
            "feedback": "Give communication time and attention."
          },
          {
            "label": "Guess the message and finish it for them.",
            "next": "repair",
            "feedback": "Avoid assuming someone else's intended message."
          }
        ]
      },
      "repair": {
        "text": "The coworker indicates that you misunderstood.",
        "choices": [
          {
            "label": "Acknowledge the mistake and offer time to clarify.",
            "next": "clarify",
            "feedback": "The communication partner shares responsibility for repair."
          },
          {
            "label": "Ask whether a different communication method is preferred.",
            "next": "clarify",
            "feedback": "Offer alternatives without taking control."
          }
        ]
      },
      "clarify": {
        "text": "The coworker communicates 'not now'.",
        "choices": [
          {
            "label": "Acknowledge the request and stop asking questions.",
            "next": "done",
            "feedback": "Respect refusal and allow space."
          },
          {
            "label": "Repeat the question until you get a different answer.",
            "next": "done",
            "feedback": "Do not pressure someone to change a refusal."
          }
        ]
      },
      "done": {
        "text": "Reflect on your role as a communication partner.",
        "end": true
      }
    }
  }
];
const contexts=[
  {
    "id": "grocery",
    "title": "Grocery store",
    "speaker": "Alex, supervisor",
    "prompt": "Would you like to continue stocking shelves, or do you need something?"
  },
  {
    "id": "cafe",
    "title": "Café",
    "speaker": "Morgan, coworker",
    "prompt": "Would you like to try preparing the next order, or would you like help?"
  },
  {
    "id": "library",
    "title": "Library",
    "speaker": "Robin, supervisor",
    "prompt": "Would you like to sort the books now, or take a break first?"
  },
  {
    "id": "shop",
    "title": "Retail shop",
    "speaker": "Casey, customer",
    "prompt": "Could you show me where the notebooks are?"
  }
];
const words=["Hello","I","want","need","help","a break","more time","please","yes","no","not now","stop","show me","again","finished","thank you","water","somewhere quiet","alone","with someone","I don't understand","something else"];
globalThis.practiceWords=words;
if(typeof module!=='undefined')module.exports={scenarios,contexts,words};
