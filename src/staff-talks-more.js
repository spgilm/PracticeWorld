/** staff-talks-more.js — Seven more staff talks (roadmap items 428, 431, 433, 434, 435, 438 and 451): a no in the middle of care,
 * a guess about a talk board, a family call, too much help, a break, a person's own agenda, and coaching a new coworker.
 * Same shape as staff-talks.js, which adds the harder reply. Translations: staff-lang-support.js. */
const staffTalksMore = (() => {
  "use strict";
  /** One talk: the first step, the step after a good start, the step after a poor one, and three endings. */
  const talk = (id, title, setting, person, other, start, inside, out, good, okay, left) => {
    const c = ([label, feedback], next, felt, brings) => ({ label, next, feedback, felt, ...(brings ? { brings } : {}) }),
      end = ([text, said]) => ({ text, end: true, said });
    return {
      id,
      title,
      setting,
      person,
      other,
      start: "start",
      nodes: {
        start: { text: start[0], choices: [c(start[1], "in", 2, true), c(start[2], "out", -1)] },
        in: { text: inside[0], choices: [c(inside[1], "good", 2, true), c(inside[2], "good", 1, true)] },
        out: { text: out[0], choices: [c(out[1], "okay", 2, true), c(out[2], "left", -1)] },
        good: end(good),
        okay: end(okay),
        left: end(left)
      }
    };
  };
  const first = [
    talk(
      "shower",
      "A shower, and a no",
      "home",
      "Rosa",
      "Dana",
      [
        "“It’s shower time,” says Dana. “We’re behind.” Rosa said yes this morning. Now she holds her robe closed.",
        ["“Rosa, do you still want a shower now?”", "Rosa shakes her head. “Not now. Tonight.”"],
        ["“You said yes this morning. Come on.”", "Rosa steps into the tub and starts to cry."]
      ],
      [
        "“Tonight” is an answer. Dana says, “And if she changes her mind again?”",
        ["“Then she changes her mind. Rosa, what time tonight?”", "“After my show,” says Rosa."],
        ["Ask Rosa if she would like to wash at the sink for now", "“My face. I can do it,” says Rosa."]
      ],
      [
        "Rosa is wet and shaking. Dana says, “Almost done.”",
        ["Stop the water, hand Rosa her towel and say, “We stop when you say stop.”", "Rosa wraps up in the towel. “No more,” she says."],
        ["Finish fast, so it’s over", "It takes four more minutes. Rosa doesn’t speak at dinner."]
      ],
      ["Rosa takes her shower at nine, because she wants to. A yes in the morning isn’t a yes all day.", "“I said when.”"],
      [
        "You stopped late, but you stopped. Tell your supervisor what happened, and ask Rosa how she wants it next time.",
        "“You should have asked me first.”"
      ],
      ["She was clean, and she was scared. Care that goes on after a no has to be reported.", "“I said no with my whole body.”"]
    ),
    talk(
      "means-yes",
      "“She means yes”",
      "cafe",
      "Lena",
      "Casey",
      [
        "At the counter, Lena taps “drink” and “no” on her board. Casey laughs. “She means yes. She always gets a soda.”",
        ["“Lena, I see ‘drink’ and ‘no.’ Do you want something else?”", "Lena taps “hot.”"],
        ["Order the soda", "Lena pushes the cup away. It spills."]
      ],
      [
        "Casey says, “So… tea? Coffee? I’m lost.”",
        ["Hold the menu up and let Lena point", "She points to the hot chocolate and smiles."],
        ["Say what I know: “Hot, and not soda. Is that right?”", "Lena taps “yes.”"]
      ],
      [
        "The floor is wet. “See? She’s in a mood,” says Casey.",
        ["“I ordered the wrong thing. Lena, show me again?”", "Lena finds her board. “Drink.” “Hot.”"],
        ["Agree, and ask for the check", "You leave. Lena keeps tapping “drink.”"]
      ],
      ["Lena got what she asked for. You said what you saw, and she told you what it meant.", "“Hot chocolate. Yes.”"],
      ["You fixed it. The spill may have been a message, too. Only Lena can say.", "“Not soda.”"],
      ["You guessed at the drink, and then at her mood. Nobody asked Lena.", "“Drink. Drink. Drink.”"]
    ),
    talk(
      "aunt-calls",
      "His aunt wants to know",
      "home",
      "Jordan",
      "Ines",
      [
        "Ines calls. “What did the doctor tell Jordan? I’m his aunt. You can tell me.” Jordan is at the kitchen table.",
        ["“Jordan is here. I’ll ask him what he wants to share.”", "“Tell her I’m fine,” says Jordan. “Not the rest.”"],
        ["“It’s just his blood pressure. Don’t worry.”", "Jordan puts his fork down. “That’s private!”"]
      ],
      [
        "“The rest of what?” says Ines. “Is it bad?”",
        ["Hold out the phone: “Jordan, do you want to talk to her?”", "He takes it. “Auntie, I’m okay. I’ll tell you on Sunday.”"],
        ["“He says he’s fine. Anything else has to come from him.”", "Ines sighs. “Okay. Tell him I love him.”"]
      ],
      [
        "Jordan is upset, and Ines is still on the phone.",
        ["“I shouldn’t have said that. Jordan, what do you want to do now?”", "“I’ll tell her myself,” he says."],
        ["Tell her about the new medicine, too, so that she stops asking", "Ines calls three cousins."]
      ],
      ["Ines knows he’s okay, and Jordan chose what she knows. His plan says who else may get information.", "“It’s my news.”"],
      ["You said too much, and you told him so. Report it the way your agency’s rules say.", "“Ask me first. Always.”"],
      ["Health information went out without his okay. That has to be reported.", "“Now everybody knows.”"]
    ),
    talk(
      "too-much-help",
      "Too much help",
      "warehouse",
      "Andre",
      "Pat",
      [
        "Andre is taping a box. “Fold it. Now tape. No, left!” says Pat. Andre puts the tape down.",
        ["“Andre, do you want help right now?”", "“Too many words,” says Andre."],
        ["Take his hand and show him", "He pulls his hand away."]
      ],
      [
        "“So what do I do?” Pat asks. “Just stand here?”",
        ["“Andre, what would help?”", "“Show me one time. Then go over there.”"],
        ["Put a picture of the steps on the table and move back", "Andre looks at the picture and picks up the tape."]
      ],
      [
        "Andre’s arms are crossed. The box is half done.",
        ["“Sorry. I should have asked. What works better for you?”", "“Let me look first,” he says."],
        ["Finish the box for him", "The box is done. Andre goes on break and stays there."]
      ],
      ["Nine boxes, and one question. Less help worked, because Andre picked it.", "“I did it.”"],
      ["You asked late, and it still helped. Write down what works for Andre, in his words.", "“Show me. Don’t tell me.”"],
      ["The box was done, and Andre learned nothing new.", "“It was my job.”"]
    ),
    talk(
      "wants-break",
      "He asked for a break",
      "music",
      "Alex",
      "Nia",
      [
        "The drums are loud. Alex signs “break” and walks to the door. Nia leads the group. “We’re almost done!” she says.",
        ["“Alex asked for a break. Alex, where do you want to go?”", "He points to the hall."],
        ["“Two more minutes, Alex.”", "He hits the light switch. The room goes dark."]
      ],
      [
        "It’s quiet in the hall. After five minutes, Nia looks out. “Is he coming back?”",
        ["“Alex, you can go back, stay here or go home.”", "He picks the seat by the window."],
        ["“Alex will decide. He can take his time.”", "Alex keeps humming. Nobody asks again."]
      ],
      [
        "Everyone looks at Alex. He breathes fast.",
        ["Open the door and say, “Go ahead, Alex. I’ll stay close.”", "He walks out and sits on the floor."],
        ["“Say sorry to the group first.”", "He screams."]
      ],
      ["The break worked because nobody put a clock on it. He can go back, or not.", "“Quiet. Good.”"],
      ["The break came late, but it came. Next time, the first sign is enough.", "“I said break.”"],
      ["He asked in a calm way, and nobody listened. Write down what happened first, not only the scream.", "“Too loud. Too loud.”"]
    ),
    talk(
      "own-list",
      "Walt’s own list",
      "office",
      "Walt",
      "Morgan",
      [
        "It’s Walt’s yearly meeting. Morgan has nine things to go over. Walt has one card in his hand.",
        ["“Walt, what’s on your card? Let’s start there.”", "He holds it up: “Fishing.”"],
        ["“Let’s get through Morgan’s list first.”", "An hour later, Walt is asleep."]
      ],
      [
        "“Fishing isn’t on the agenda,” says Morgan.",
        ["“It’s his meeting. Walt, tell us about it.”", "“Every Sunday,” he says. “With my cousin.”"],
        ["Write “Fishing” at the top of the page, with a picture", "Walt taps it. “That one.”"]
      ],
      [
        "Walt wakes up. “Is it over?” There are four things left.",
        ["“Walt, do you want to stop, or do yours now?”", "“Mine,” he says. “Then lunch.”"],
        ["“Almost. Just sign here.”", "He signs. He doesn’t ask what it is."]
      ],
      ["Fishing is in the plan, with a day and a ride. The rest can wait for another meeting.", "“Sunday. I’m bringing worms.”"],
      ["His part came last, but it was his. Next time, ask Walt for his list a week before.", "“We did mine.”"],
      ["The plan has nine goals, and none of them is Walt’s.", "“What did I sign?”"]
    ),
    talk(
      "new-coworker",
      "A talk with a new coworker",
      "office",
      "Kofi",
      "Rosa",
      [
        "You lead the team. Rosa told you, “Kofi talks over me.” Now Kofi, who is new, sits down in your office.",
        ["“Kofi, thanks for coming. How is it going with Rosa?”", "“I’m nervous,” says Kofi. “When I’m nervous, I talk.”"],
        ["“You talk too much. Read the manual again.”", "He writes that down. His hand shakes."]
      ],
      [
        "“What do I do when she needs a long time to answer?” Kofi asks.",
        ["“What have you tried so far?”", "“Nothing yet,” he says. “I could count to ten.”"],
        ["“Want to practice? I’ll be slow, and you wait.”", "The first wait feels long. The second one is easier."]
      ],
      [
        "“Yes, boss,” says Kofi, and stands up.",
        ["“Wait. I started this badly. Kofi, what is hard about it?”", "He sits down again. “The quiet,” he says."],
        ["“I’ll be watching you.”", "He nods and leaves. After that, he tells you less."]
      ],
      ["You both agreed on one thing to try and a day to talk again. Ask Rosa how it’s going, too.", "“I know what I’ll do on Monday.”"],
      [
        "A bad start can be fixed with a question. Write down what you both agreed, and give Kofi a copy.",
        "“I thought you were going to fire me.”"
      ],
      ["Kofi learned to hide mistakes. That is less safe for Rosa.", "“I won’t ask you next time.”"]
    )
  ];
  /** The harder reply to the best first answer. */
  const another = {
    shower: {
      says: "Rosa says nothing. She looks at the door.",
      asked: true,
      text: "Dana says, “No answer means yes. Let’s go.”",
      stay: ["“No answer is not a yes. Rosa, you can point: now, later or no.”", "in", "Rosa points to “later.”"],
      leave: ["Guide her by the elbow", "Rosa pulls her arm away and sits down on the floor."],
      end: ["Quiet isn’t a yes. When you aren’t sure, stop and ask in a way the person can answer.", "“I didn’t say yes.”"]
    },
    "means-yes": {
      says: "Lena taps “drink” and “no” again, harder.",
      asked: true,
      text: "“She’s just tapping,” says Casey. “Pick something for her.”",
      stay: ["Give Lena time, and put two pictures side by side", "in", "Lena looks at both. She taps “hot.”"],
      leave: ["Pick a juice, to keep the line moving", "Lena doesn’t touch it."],
      end: ["The line moved, and Lena had nothing she wanted. Asking again takes ten seconds.", "“I told you two times.”"]
    },
    "aunt-calls": {
      says: "Jordan shrugs and keeps eating.",
      asked: true,
      text: "“He never minds,” says Ines. “Just tell me.”",
      stay: ["“I need to hear it from him. Jordan: yes, no or later?”", "in", "“Later,” says Jordan."],
      leave: ["Take the shrug as a yes", "You tell her. Jordan leaves the table."],
      end: ["A shrug isn’t permission. If you don’t know, say nothing yet.", "“I didn’t say you could.”"]
    },
    "too-much-help": {
      says: "Andre looks at the tape and doesn’t answer.",
      asked: true,
      text: "“He’s stuck,” says Pat. “Somebody do something.”",
      stay: ["Wait ten seconds, then ask again with fewer words", "in", "“Wait,” says Andre. Then he turns the box around."],
      leave: ["Say the steps again, louder", "He covers his ears."],
      end: ["More words made it harder. Waiting is help, too.", "“I was thinking.”"]
    },
    "wants-break": {
      says: "Alex covers his ears and stands still.",
      asked: true,
      text: "“He looks fine now,” says Nia. “Let’s keep going.”",
      stay: ["Ask Nia to stop the drums, and show Alex the break card", "in", "He takes the card and goes to the hall."],
      leave: ["Let the song go on, and watch him", "He runs out to the parking lot."],
      end: ["Standing still isn’t the same as being okay. He had asked already.", "“I asked you.”"]
    },
    "own-list": {
      says: "Walt puts the card in his pocket. “It’s nothing.”",
      asked: true,
      text: "Morgan looks at the clock. “Okay, then. Number one: weight.”",
      stay: ["“One minute. Walt, you can say it, show it or save it for later.”", "in", "He takes the card out again. “Fishing.”"],
      leave: ["Go on with number one", "Walt looks out of the window until it’s over."],
      end: ["He said “It’s nothing” after a room full of people looked at the clock. Ask again, another way.", "“I had a card.”"]
    },
    "new-coworker": {
      says: "Kofi looks at the door. “Am I in trouble?”",
      asked: true,
      text: "It’s quiet. He waits for your answer.",
      stay: [
        "“No. I want to help. Kofi, tell me about a morning with Rosa.”",
        "in",
        "He takes a breath. “She looks up, and I jump in,” he says."
      ],
      leave: ["“That depends on you.”", "“I understand,” he says. He doesn’t."],
      end: ["A threat ends the talk before it starts. Say what you heard, then ask.", "“I still don’t know what I did.”"]
    }
  };
  return { first, another };
})();
if (typeof module === "object" && module.exports) module.exports = staffTalksMore;
