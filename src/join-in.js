/** join-in.js — Meeting a card group, responding to a full table and choosing personal boundaries. */
const joinInTrip = (() => {
  "use strict";
  const rounds = ["Can I join?", "Not right now", "My space"];
  const start = (round = 0) => ({ round, step: ["watch", "busy", "hug"][round] });
  /** Keep words to show separate from choices. Looking at a card never answers for the player. */
  function view({ round, step, watching, greeting, asked, choice, ending }) {
    const reply = { hi: "You say hi.", wave: "You wave.", card: "You show your card." }[greeting];
    const response = { hug: "You share a hug.", wave: "You wave instead.", no: "He gives you space." }[choice];
    const words = {
      watch: watching ? "You watch them play. Go over when you’re ready." : "Three people are playing cards. Watch first or go over?",
      table: "You’re at the table. Say hi, wave or show a card to ask to join.",
      invite: reply + " Ines says, “Sure! Next round.” Wait here or get a drink?",
      drink: "You have a drink. Go back to the table when you’re ready.",
      deal: "They deal you in. Do you want to play or just watch?",
      busy: "You ask to join. Ines says, “We’re in the middle of this one.”",
      plans: (asked ? "“In about ten minutes,” says Ines. " : "") + "This round is full. You’re still welcome here.",
      hug: "You just met Kofi. He asks, “Can I give you a hug?” It’s your choice.",
      reply: "Kofi says, “Sure.” " + response,
      address: "Kofi asks where you live. You can keep that private or talk about the game.",
      done: {
        play: "You play your first card. It’s Ines’s turn.",
        watch: "You choose to watch. Ines deals the cards to the others.",
        later: "You come back later. Ines makes room for you in the next game.",
        else: "You choose a book to read by the window.",
        home: "You head home. You can come back another day.",
        private: "“No problem,” says Kofi. He leaves it there.",
        game: "“No problem,” says Kofi. You talk about the card game."
      }[ending]
    }[step];
    const message = {
      watch: "Can I watch for a bit?",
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
        break;
      case "busy":
        if (id === "ok" || id === "when") return go("plans", { asked: id === "when" });
        break;
      case "plans":
        if (["later", "else", "home"].includes(id)) return finish();
        break;
      case "hug":
        if (["hug", "wave", "no"].includes(id)) return go("reply", { choice: id });
        break;
      case "reply":
        if (id === "next") return go("address");
        break;
      case "address":
        if (id === "address") return stay("You just met. Keep your address private for now.");
        if (id === "private" || id === "game") return finish();
        break;
      case "done":
        if (id === "next") return { state: start((state.round + 1) % rounds.length) };
    }
    return stay(view(state).words);
  }
  return { rounds, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = joinInTrip;
