/** join-in.js — Meeting a card group, responding to a full table and choosing personal boundaries. */
const joinInTrip = (() => {
  "use strict";
  const rounds = ["Can I join?", "Not right now", "My space"];
  const start = (round = 0) => ({ round, step: ["watch", "busy", "hug"][round] });
  /** Keep words to show separate from choices. Looking at a card never answers for the player. */
  function view({ round, step, watching, greeting, asked, choice, ending, distance, guest }) {
    const reply = { hi: "You say hi.", wave: "You wave.", card: "You show your card." }[greeting];
    const response = { hug: "You share a hug.", wave: "You wave instead.", no: "He gives you space." }[choice];
    const words = {
      watch: watching
        ? "Stay to watch the whole game, or go over when you’re ready."
        : "Three people are playing cards. Watch first or go over?",
      goodbye: "You watched the whole game. It’s over. How would you like to leave?",
      returnDeck: "“Just one deal? Sure,” says Ines. You deal the cards once. Ines holds out a hand for the deck.",
      pair: "It’s loud here. Show someone a card asking for a quiet chat by the window, or take a break.",
      declined: "Ines says, “I’d like to stay here.” You can take a break on your own.",
      spots: (distance === "near" ? "You’re closer." : "You’re farther away.") + " Kofi stays on his spot. Which spot feels right for you?",
      newcomer: guest + " joins you. “Whose turn is it?” You can point to Ines or tell " + guest + ".",
      table: "You’re at the table. Say hi, wave or show a card to ask to join.",
      invite: reply + " Ines says, “Sure! Next round.” Wait here or get a drink?",
      drink: "You have a drink. Go back to the table when you’re ready.",
      deal: "It’s a new round. Play, watch or offer to deal just once?",
      busy: "You ask to join. Ines says, “We’re in the middle of this one.”",
      plans: (asked ? "“In about ten minutes,” says Ines. " : "") + "This round is full. You’re still welcome here.",
      hug: "You just met Kofi. He asks, “Can I give you a hug?” It’s your choice.",
      reply: "Kofi says, “Sure.” " + response,
      address: "Kofi asks where you live. You can keep that private or talk about the game.",
      done: {
        play: "You play your first card. It’s Ines’s turn. You can welcome a new person.",
        bye: "You wave goodbye. Ines waves back.",
        leave: "You leave quietly after the game.",
        handBack: "Ines takes back the deck. Your part is over.",
        kwame: "Kwame says yes. The two of you talk by the window.",
        break: "You take a quiet break by yourself. The game goes on.",
        welcome:
          (choice === "point" ? "You point to Ines. " : "You say it’s Ines’s turn. ") +
          (guest === "Nia" ? "Nia says, “I’ll watch.”" : "Sam says, “I’ll wait for the next game.”"),
        watch: "You choose to watch. Ines deals the cards to the others.",
        later: "You come back later. Ines makes room for you in the next game.",
        else: "You choose a book to read by the window.",
        home: "You head home. You can come back another day.",
        private: "“No problem,” says Kofi. He leaves it there.",
        game: "“No problem,” says Kofi. You talk about the card game."
      }[ending]
    }[step];
    const message = {
      watch: watching ? "I’d like to watch the whole game." : "Can I watch for a bit?",
      goodbye: "Goodbye.",
      returnDeck: "That’s my one deal. I’m done.",
      pair: "Would you like to talk somewhere quieter?",
      declined: "Okay. I’ll take a break.",
      spots: "I like this much space.",
      newcomer: "It’s Ines’s turn. You can watch or wait for the next game.",
      table: "Can I join?",
      invite: "Can you save me a spot for the next round?",
      drink: "I’m ready to come back.",
      deal: "I’d like to watch this round.",
      busy: "When can I join?",
      plans: "OK, maybe another time.",
      hug: "No, thanks. I don’t hug.",
      reply: choice === "no" ? "Thanks for giving me space." : "It’s nice to meet you.",
      address: "I don’t share that yet.",
      done: ending === "game" ? "What game are you playing?" : ending === "private" ? "Thanks for understanding." : undefined
    }[step];
    return { words, message, last: round === rounds.length - 1 };
  }
  /** The game can wait. Every greeting and every way of leaving has its own response. */
  function choose(state, id) {
    const go = (step, changes) => ({ state: { ...state, step, ...changes } }),
      stay = note => ({ state, note }),
      finish = () => go("done", { ending: id });
    switch (state.step) {
      case "watch":
        if (id === "watch" && !state.watching) return go("watch", { watching: true });
        if (id === "over") return go("table");
        if (id === "stay" && state.watching) return go("goodbye");
        break;
      case "goodbye":
        if (id === "bye" || id === "leave") return finish();
        break;
      case "table":
        if (id === "take") return stay("They’re still playing. Ask first.");
        if (["hi", "wave", "card"].includes(id)) return go("invite", { greeting: id });
        break;
      case "invite":
        if (id === "wait") return go("deal");
        if (id === "drink") return go("drink");
        break;
      case "drink":
        if (id === "back") return go("deal");
        break;
      case "deal":
        if (id === "watch" || id === "play") return finish();
        if (id === "once") return go("returnDeck");
        break;
      case "returnDeck":
        if (id === "handBack") return finish();
        break;
      case "newcomer":
        if (id === "point" || id === "tell") return go("done", { ending: "welcome", choice: id });
        break;
      case "pair":
        if (id === "ines") return go("declined");
        if (id === "kwame" || id === "break") return finish();
        break;
      case "declined":
        if (id === "break") return finish();
        if (id === "ok") return go("plans");
        break;
      case "busy":
        if (id === "quiet") return go("pair");
        if (id === "ok" || id === "when") return go("plans", { asked: id === "when" });
        break;
      case "plans":
        if (["later", "else", "home"].includes(id)) return finish();
        break;
      case "hug":
        if (["hug", "wave", "no"].includes(id)) return go("reply", { choice: id });
        break;
      case "reply":
        if (id === "space") return go("spots", { distance: "far" });
        if (id === "next") return go("address");
        break;
      case "spots":
        if (id === "near" || id === "far") return go("spots", { distance: id });
        if (id === "next") return go("address");
        break;
      case "address":
        if (id === "address") return stay("You just met. Keep your address private for now.");
        if (id === "private" || id === "game") return finish();
        break;
      case "done":
        if (state.ending === "play" && (id === "nia" || id === "sam"))
          return go("newcomer", { guest: id === "nia" ? "Nia" : "Sam", ending: undefined });
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = joinInTrip;
