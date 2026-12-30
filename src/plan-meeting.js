/** plan-meeting.js — Someone's own plan meeting: being talked about, hard words, a page to sign, whose item comes first, and checking what was written. */
const planMeetingTrip = (() => {
  "use strict";
  const rounds = ["They talk about me", "Hard words", "Sign here", "My item first", "Is that what I said?"];
  const start = (round = 0) => ({ round, step: ["about", "hard", "sign", "agenda", "check"][round] });
  /** What the person wants more of, in their own words. It is also what gets written on the plan. */
  const wishes = { films: "More movies", friends: "See my friends more", same: "Keep it like it is" };

  /** Two people can see something in two ways. The page says so, and it isn't a yes from either of them. */
  const differs = note => (note === "leave" ? "" : " You and Drew see the cooking in two ways. The page says that, too.");
  /** Jamie runs the meeting and Drew helps at home. Neither of them is mean. They forgot who the meeting is for. */
  function view({ step, ending, how, signed, note }) {
    switch (step) {
      case "about":
        return {
          words: "It’s your meeting. “The bus is too loud, so no bus,” Drew tells Jamie. Nobody asks you.",
          choices: [
            ["ask", "Ask me", "Say, please ask me"],
            ["card", "My card", "Show my card"],
            ["listen", "Listen", "Listen first"]
          ],
          message: "Please ask me. I’m right here."
        };
      case "listen":
        return {
          words: "You listen. Jamie starts to write, “No bus.”",
          choices: [
            ["ask", "Ask me", "Say, please ask me"],
            ["card", "My card", "Show my card"],
            ["after", "Later", "Tell Jamie after the meeting"]
          ],
          message: "Please ask me before you write it down."
        };
      case "turned":
        return {
          words: "“I’m sorry. This is your meeting,” says Jamie. She moves her chair next to you. “How is the bus for you?”",
          choices: [
            ["like", "I like it", "Say that I like the bus"],
            ["loud", "It’s loud", "Say that it’s loud and I still want to go"],
            ["unsure", "Not sure", "Say that I’m not sure yet"]
          ],
          message: "It’s loud. I still want to take the bus."
        };
      case "hard":
        return {
          words: "“We’ll do a functional assessment for your community outcomes,” says Jamie. What does that mean?",
          choices: [
            ["mean", "What?", "Ask what it means"],
            ["easy", "Easy words", "Ask for easy words"],
            ["draw", "Draw it", "Ask Jamie to draw it"]
          ],
          message: "I don’t know those words. Can you say it in an easy way?"
        };
      case "still":
        return {
          words: "“It’s when we assess your function,” says Drew. That didn’t help. You can ask again.",
          choices: [
            ["easy", "Easy words", "Ask for easy words"],
            ["draw", "Draw it", "Ask Jamie to draw it"]
          ],
          message: "I still don’t understand. Please use easy words."
        };
      case "plain":
        return {
          words:
            (how === "draw" ? "Jamie draws you, your street and your town." : "“Right. Easy words,” says Jamie.") +
            " “What do you want to do more often?”",
          choices: [
            ["films", "Movies", "See more movies"],
            ["friends", "Friends", "See my friends more"],
            ["same", "No change", "Keep things like they are"]
          ],
          message: "I want to see my friends more."
        };
      case "sign":
        return {
          words:
            "“Your plan is ready. Can you sign here?” asks Jamie. You haven’t read the nine pages yet. Signing means you agree to the plan.",
          choices: [
            ["read", "Read it", "Read it together first"],
            ["home", "Take it home", "Take it home first"],
            ["now", "Sign", "Sign it now"]
          ],
          message: "I want to know what it says before I sign."
        };
      case "found":
        return {
          words: "You read it together. Page four says, “Bowling every Tuesday.” You don’t like bowling.",
          choices: [
            ["change", "Change it", "Ask Jamie to change it"],
            ["notyet", "Not yet", "Say that I won’t sign yet"]
          ],
          message: "I don’t want this. Please change it."
        };
      case "athome":
        return {
          words:
            (signed ? "You sign. At home, you look at page four." : "At home, you look at page four.") +
            " “Bowling every Tuesday.” You don’t like bowling.",
          choices: [
            ["call", "Call Jamie", "Call Jamie and ask for a change"],
            ["write", "Write on it", "Write on the page"],
            ["friend", "A friend", "Read it with a friend"]
          ],
          message: "I read my plan. I want to change page four."
        };
      // ── My item first ──
      case "agenda":
        return {
          words: "Jamie’s list has three things: the van, money and your friends. Yours is last. Last time, there was no time left for it.",
          choices: [
            ["first", "Mine first", "Ask to talk about mine first"],
            ["time", "Save time", "Ask to save ten minutes for mine"],
            ["order", "Keep it", "Keep the list as it is"]
          ],
          message: "Can we talk about mine first?"
        };
      case "topic":
        return {
          words:
            {
              first: "Jamie moves “Friends” to the top. “Then we start with you.",
              time: "Jamie saves ten minutes for you, and keeps her word. “Now it’s your part.",
              order: "You talk about the van and money. This time, there’s time left. “Now your friends."
            }[how] + " What do you want to say?” she asks.",
          choices: [
            ["say", "Say it", "Say, I want more time with my friends"],
            ["card", "My card", "Show it on my card"]
          ],
          message: "I want more time with my friends."
        };
      case "alike":
        return {
          words: "You want more time with your friends. Jamie writes, “More group events.” Is that the same?",
          choices: [
            ["mine", "My words", "Keep more time with my friends"],
            ["group", "Group events", "Choose more group events"],
            ["ask", "Ask", "Ask what is different"]
          ],
          message: "That isn’t what I said. Please write my words."
        };
      case "explain":
        return {
          words: "“At a group event, many people come,” says Jamie. “With your friends, you pick who comes.” Which one do you want?",
          choices: [
            ["mine", "My words", "Keep more time with my friends"],
            ["group", "Group events", "Choose more group events"]
          ],
          message: "I want to pick who comes."
        };
      // ── Is that what I said? ──
      case "check":
        return {
          words: "You say, “I want to see movies on Saturday.” Jamie writes it down. You can check what she wrote.",
          choices: [
            ["read", "Read it", "Ask Jamie to read it to me"],
            ["look", "Let me see", "Look at the page"]
          ],
          message: "Please read it back to me."
        };
      case "heard":
        return {
          words: (how === "read" ? "“Movies on Sunday,” reads Jamie." : "The page says, “Movies on Sunday.”") + " You said Saturday.",
          choices: [
            ["again", "Saturday", "Say Saturday again"],
            ["point", "Point", "Point to the day"]
          ],
          message: "I said Saturday, not Sunday."
        };
      case "note":
        return {
          words:
            "Jamie crosses out Sunday and writes Saturday. Everyone can see what changed. Drew wrote, “Needs help to cook.” You cook on your own.",
          choices: [
            ["differ", "Disagree", "Write that I don’t agree"],
            ["own", "My words", "Write that I cook on my own"],
            ["leave", "Leave it", "Leave the note for now"]
          ],
          message: "I see that in another way. Please write down what I say, too."
        };
      case "who":
        return {
          words:
            (note === "leave"
              ? "Drew’s note stays for now. That doesn’t mean you agree."
              : "Now the page has both: what Drew says and what you say.") + " Who will ask about the movie times?",
          choices: [
            ["jamie", "Jamie", "Ask Jamie to do it"],
            ["me", "I will", "Do it myself"],
            ["nobody", "Nobody yet", "Leave it open"]
          ],
          message: "Who will do this? Please write down the name."
        };
      case "done":
        return {
          words: {
            mine: "The plan says, “More time with my friends.” Group events aren’t in it.",
            group: "The plan says, “More group events.” You can still change it later.",
            jamie: "The page says, “Movies on Saturday. Jamie asks about the times.”" + differs(note),
            me: "The page says, “Movies on Saturday. I ask about the times.”" + differs(note),
            nobody:
              "The page says, “Movies on Saturday. Who asks about the times?” That stays open until someone says yes." + differs(note),
            like: "“So Drew thinks it’s too loud, and you like it,” says Jamie. She writes down what you said.",
            loud: "“Would headphones help?” asks Drew. This time he asks you.",
            unsure: "“That’s fine,” says Jamie. She leaves that line empty.",
            after: "“Thank you for telling me,” says Jamie. You change the line together. You can decide about the bus later.",
            films: "“More movies,” writes Jamie. Those are your words.",
            friends: "“See my friends more,” writes Jamie. Those are your words.",
            same: "“Keep it like it is,” writes Jamie. That’s a plan, too.",
            change: "Jamie takes it out. “What would you like on Tuesdays?” You can sign when it’s right.",
            notyet: "“Then we aren’t finished,” says Jamie. “How about Friday?”",
            call: signed
              ? "“Let’s look at page four together,” says Jamie on the phone. “We can still change it.”"
              : "“I’m glad you read it,” says Jamie on the phone. She takes bowling out.",
            write: "You write a big “No” next to bowling. You’ll show it to Jamie.",
            friend: "Nia reads it with you. She finds a good page, too: “Loves to cook.” Tomorrow you’ll call Jamie."
          }[ending]
        };
    }
  }
  /** Listening first keeps every way to speak up. A signed plan can change too, so signing early is no dead end. */
  function choose(state, id) {
    const go = (step, extra) => ({ state: { ...state, step, ...extra } });
    if (state.step === "done" && id === "next") return { state: start((state.round + 1) % rounds.length) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    if (state.step === "about" && id === "listen") return go("listen");
    if (["about", "listen"].includes(state.step) && id !== "after") return go("turned", { how: id });
    if (state.step === "hard" && id === "mean") return go("still");
    if (["hard", "still"].includes(state.step)) return go("plain", { how: id });
    if (state.step === "sign") return id === "read" ? go("found") : go("athome", { signed: id === "now" });
    if (state.step === "agenda") return go("topic", { how: id });
    if (state.step === "topic") return go("alike");
    if (state.step === "alike" && id === "ask") return go("explain");
    if (state.step === "check") return go("heard", { how: id });
    if (state.step === "heard") return go("note");
    if (state.step === "note") return go("who", { note: id });
    return go("done", { ending: id });
  }
  return { rounds, wishes, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = planMeetingTrip;
