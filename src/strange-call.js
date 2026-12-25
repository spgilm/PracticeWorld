/** strange-call.js — A pretend caller, a prize text and getting help if a card number was shared. No calls, inputs or transactions. */
const strangeCallTrip = (() => {
  "use strict";
  const rounds = ["“It’s your bank”", "You won!", "I already told them"];
  const start = (round = 0) => ({ round, step: ["ring", "prize", "shared"][round] });
  /** The caller’s claims are quoted. A message to show someone never repeats a request for a secret. */
  function view({ round, step, asked, deleted, ending }) {
    const words = {
      ring: "This is practice. The phone rings. You don’t know the number.",
      pin: "The caller says, “This is your bank. Tell me your PIN.”",
      verify:
        (asked ? "You hang up and ask for help. " : "You hang up without saying a word. ") + "You can stop here or check with your bank.",
      prize: "Practice text. “You won $500! Buy a gift card first.”",
      repeat: (deleted ? "You delete it. " : "You show someone you trust. ") + "The same text comes again. You can block the number.",
      shared: "This is practice. You gave a caller your card number. Tell your bank right away.",
      bank: "Someone you trust can help. Call your bank now using the number on your card.",
      trust: "Your bank stops the card. You can tell someone you trust if you want.",
      mail: "The old card is stopped. A new card comes in the mail. Put it in your wallet.",
      done: {
        silent: "The call is over. You kept your PIN private.",
        message: "The caller leaves a message asking for your PIN. You keep it private and don’t call back.",
        checked: "You call the number on your card. Your bank says the call was a trick.",
        blocked: "You block that number. You didn’t have to pay anything.",
        helped: "Someone helps you block that number. You kept your money.",
        safe: "This happens to a lot of people. You did the right thing by telling your bank."
      }[ending]
    }[step];
    const message = {
      ring: "Can you help me check who called?",
      pin: "This caller wants private information. Can you help?",
      verify: "Can you help me reach my bank?",
      prize: "Can we check this text together?",
      repeat: "Can you show me how to block this number?",
      shared: "I shared my card number. Can you help me call my bank now?",
      bank: "I gave my card number to a caller. Can you stop the card?",
      trust: "I told my bank what happened. Can you sit with me?",
      mail: "Can we check my account together?",
      done:
        ending === "message"
          ? "Can we check this message together?"
          : ending === "safe"
            ? "Can we look for charges I don’t know?"
            : undefined
    }[step];
    return { words, message, last: round === rounds.length - 1 };
  }
  /** No answer sends anything. A trusted person can help with the call or join after it, and then stays (`together`). */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note }),
      done = ending => go("done", { ending });
    switch (state.step) {
      case "ring":
        if (id === "answer") return go("pin");
        if (id === "let") return done("message");
        break;
      case "pin":
        if (id === "tell") return stay("Keep your PIN private. You can hang up.");
        if (id === "hang" || id === "ask") return go("verify", { asked: id === "ask", together: id === "ask" });
        break;
      case "verify":
        if (id === "stop") return done("silent");
        if (id === "back") return stay("The caller’s number could be fake. Use the number on your card.");
        if (id === "card") return done("checked");
        break;
      case "prize":
        if (id === "buy") return stay("A real prize costs nothing. Don’t buy a gift card to get it.");
        if (id === "delete" || id === "show") return go("repeat", { deleted: id === "delete", together: id === "show" });
        break;
      case "repeat":
        if (id === "block") return done("blocked");
        if (id === "help") return go("done", { ending: "helped", together: true });
        break;
      case "shared":
        if (id === "trust") return go("bank", { together: true });
        if (id === "bank") return go("trust");
        break;
      case "bank":
        if (id === "bank") return go("mail");
        break;
      case "trust":
        if (id === "trust" || id === "later") return go("mail", { together: id === "trust" });
        break;
      case "mail":
        if (id === "wallet") return done("safe");
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = strangeCallTrip;
