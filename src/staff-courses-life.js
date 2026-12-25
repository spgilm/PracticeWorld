/** staff-courses-life.js — Four staff courses about everyday life: money, changing staff, couples who live together, and help after a scam.
 * staff-academy.js calls add() with its own helpers. Sources read December 23, 2026, and the two from the FTC on December 24.
 * Training practice only; not a certification, and not financial or legal advice. */
const staffCoursesLife = (() => {
  "use strict";
  const sources = {
    ssaPayee: ["Social Security · A guide for representative payees", "https://www.ssa.gov/pubs/EN-05-10076.pdf"],
    cfpbPayee: [
      "CFPB · The role of a representative payee",
      "https://files.consumerfinance.gov/f/documents/cfpb_ymyg_disabilities_payee-representative_role_handout.pdf"
    ],
    nciWorkforce: [
      "National Core Indicators · State of the workforce 2024",
      "https://idd.nationalcoreindicators.org/wp-content/uploads/2025/12/SotW-IDD-2024-At-a-Glance-ACCESSIBLE.pdf"
    ],
    aclContinuity: [
      "NCAPPS · Why the same staff matters",
      "https://ncapps.acl.gov/docs/Resources/DSP%20Promising%20Recruitment%20and%20Retention%20Strategies.pdf"
    ],
    ssaMarriage: ["Social Security · Changes to report when you get SSI", "https://www.ssa.gov/blog/en/posts/2026-10-01.html"],
    ftcScammed: ["FTC · What to do if you were scammed", "https://consumer.ftc.gov/articles/what-do-if-you-were-scammed"],
    ftcAvoid: ["FTC · How to avoid a scam", "https://consumer.ftc.gov/articles/how-avoid-scam"]
  };
  function add({ course, q, end, mix }) {
    course(
      "money-help",
      "Helping with someone’s money",
      "checkout",
      ["Alex"],
      "It’s their money, even when you hold the wallet. Clear habits protect the person, and they protect you.",
      [
        "The person decides how to spend their own money. Explain, show and count together. Don’t decide for them.",
        "Get a receipt every time. Write the amount down the same day, and count the cash together.",
        "Never borrow, lend or take gifts of money. Never use your own card or your own rewards account for their shopping.",
        "PINs and passwords stay private. If someone needs help with a card, the written plan says how.",
        "Some people have a representative payee for Social Security or SSI. That money can’t be mixed with anyone else’s.",
        "If money is missing, report it the same day. Don’t fill the gap with your own."
      ],
      null,
      {
        start: q(
          "You’re at the store with Alex. The total is $23.40. He hands you his wallet and says, “You do it.”",
          ["Count it out together, and let him pay", "count", "Alex hands over the bills. He waits for his change."],
          ["Take the money out and pay for him", "fix", "It’s quick. Later, Alex asks, “How much did I spend?” You aren’t sure."]
        ),
        count: q(
          "Alex has his change and the receipt.",
          ["Write it down together before you leave", "plan", "Alex writes the number himself. You both sign the log."],
          ["Ask Alex where he wants to keep the receipt", "choice", "“In my blue envelope,” he says. He puts it there himself."]
        ),
        fix: q(
          "The log says $25. The receipt is gone.",
          ["Tell your supervisor today, and write what you know", "report", "She asks you both what happened and adds it to the file."],
          [
            "Go back with Alex and ask the store for a copy",
            "report",
            "The store prints one. It says $23.40. You write down what happened."
          ]
        ),
        plan: end("The money, the receipt and the log match. Alex did it himself."),
        choice: end("He knows where his money went. That’s what the receipt is for."),
        report: end("Saying it the same day protects Alex, and it protects you.")
      },
      mix([
        [
          "Alex wants to lend you ten dollars. What do you do?",
          ["Say no, thank him, and tell your supervisor", "Take it and pay it back on Friday", "Take it only if he insists"],
          0,
          "Staff never borrow from people they support. The rule protects you both."
        ],
        [
          "What do you do with a receipt?",
          ["Keep it, and write the amount down the same day", "Throw it away if it’s small", "Write it all down at the end of the month"],
          0,
          "Small amounts add up. People can trust a record from the same day."
        ],
        [
          "Five dollars are missing from the envelope. What’s next?",
          ["Report it the same day", "Put in five dollars of your own", "Wait and see if it turns up"],
          0,
          "Your own money would hide the problem. A report lets someone find out."
        ]
      ]),
      ["ssaPayee", "cfpbPayee"]
    );

    course(
      "staff-changes",
      "When staff change",
      "home",
      ["Rosa"],
      "People who get support lose staff often. A planned goodbye and a slow hello make it easier for everyone.",
      [
        "Tell the person early, in person and in plain words. They shouldn’t find out from an empty schedule.",
        "Say that it isn’t their fault. Let them be sad, angry or quiet.",
        "Ask how they want to say goodbye. Some people want a party. Some want nothing.",
        "Write down what works, in the person’s own words. The next worker reads it before the first day.",
        "Don’t promise to visit or call. Ask your agency what contact is allowed, and tell the person the truth."
      ],
      null,
      {
        start: q(
          "You found a new job. Friday is your last day. Rosa is planning a trip with you for next month.",
          ["Tell Rosa today, just the two of you", "told", "Rosa is quiet. “Was it me?” she asks."],
          [
            "Wait until Friday, so she isn’t sad all week",
            "fix",
            "On Thursday, another worker says, “Too bad you’re leaving!” Rosa hears it."
          ]
        ),
        told: q(
          "“No. It wasn’t you,” you say.",
          [
            "Ask how she wants to spend the last week",
            "plan",
            "“At our café,” she says. “And I want to write the list for the new person.”"
          ],
          ["Give her time, and come back to it tomorrow", "choice", "The next day, she has a card for you and three questions."]
        ),
        fix: q(
          "Rosa won’t look at you.",
          ["Say you’re sorry, and tell her the truth now", "repair", "“You should have told me,” she says. You talk for an hour."],
          ["Ask her who she would like to talk to", "repair", "She calls her sister. Later, she comes to you."]
        ),
        plan: end("Rosa met the new worker with you there. Her list was on top."),
        choice: end("She said goodbye her way. The trip is still on, with someone she picked."),
        repair: end("It was late, and it was honest. Next time, the person hears it first.")
      },
      mix([
        [
          "When do you tell the person that you’re leaving?",
          ["As early as you can, and yourself", "On your last day", "Only if they ask"],
          0,
          "People need time to ask, to be sad and to plan."
        ],
        [
          "What helps the next worker most?",
          [
            "A page about what works, in the person’s own words",
            "A list of everything that went wrong",
            "Nothing. They should find out alone"
          ],
          0,
          "Then the person doesn’t have to explain everything again."
        ],
        [
          "“Will you still visit me?” You don’t know yet. What do you say?",
          ["“I don’t know yet. I’ll find out and tell you”", "“Of course I will!”", "Change the subject"],
          0,
          "A promise you can’t keep hurts more than the truth."
        ]
      ]),
      ["nciWorkforce", "aclContinuity"]
    );

    course(
      "couples",
      "Supporting two people who live together",
      "kitchen",
      ["Nia", "Omar"],
      "Two people, one home, and maybe two support plans. You support each person, and you respect the couple.",
      [
        "Adults may date, live with and marry who they want. Start with what both of them say they want.",
        "Each person has their own plan, money, mail and health information. Don’t share it with the partner without a yes.",
        "Knock and wait, every time. A closed bedroom door stays closed until someone opens it.",
        "Don’t take sides in an argument. Help each person say what they want, or offer a break.",
        "If someone is afraid or being hurt, follow your reporting rules right away.",
        "Moving in together or getting married can change benefits such as SSI. Suggest a benefits planner early."
      ],
      null,
      {
        start: q(
          "Nia and Omar share an apartment. You’re there to support Nia. Omar asks, “Did her doctor say it’s serious?”",
          ["Say that Nia can tell him if she wants to", "asked", "“Fair enough,” says Omar. He goes to find her."],
          ["Tell him, since they live together", "fix", "Omar worries out loud. Nia hears it through the wall."]
        ),
        asked: q(
          "Nia comes in. “What did he want to know?” she asks.",
          ["Tell her, and ask what she would like to share", "plan", "“I’ll tell him myself,” she says. They sit down together."],
          ["Offer to be there when she tells him", "choice", "“No, thanks. That’s between us,” says Nia."]
        ),
        fix: q(
          "“That was mine to tell!” says Nia.",
          [
            "Say you’re sorry, and report it to your supervisor",
            "repair",
            "“Thank you for saying it,” says Nia. Your supervisor writes it down."
          ],
          ["Ask Nia what would make it right", "repair", "“Never again,” she says. You tell your supervisor the same day."]
        ),
        plan: end("Nia decided what to share. Omar heard it from her."),
        choice: end("Some things don’t need staff. You did the dishes with the radio on."),
        repair: end("Sharing health facts without a yes is a privacy problem, even between partners. It gets reported and fixed.")
      },
      mix([
        [
          "Nia’s bedroom door is closed. What do you do?",
          ["Knock and wait", "Knock and go in", "Open it a little"],
          0,
          "It’s their home. Nobody comes in without a yes."
        ],
        [
          "The couple argues about money. What’s your job?",
          ["Help each person say what they want", "Say who is right", "Tell them to break up"],
          0,
          "You support each person. The couple decides."
        ],
        [
          "They both get SSI, and they want to get married. What do you suggest?",
          ["Talk with a benefits planner before they set a date", "Not to get married", "Not to tell anyone"],
          0,
          "Marriage can change SSI. They decide, and they decide with the facts."
        ]
      ]),
      ["arcSex", "ssaMarriage"]
    );

    course(
      "scams",
      "Helping someone after a scam",
      "home",
      ["Casey"],
      "Anyone can be tricked. A kind first response can make it easier to ask for help again.",
      [
        "Thank the person for telling you. Don’t ask, “Why did you do that?”",
        "Many scams start with a problem or a prize. Then there is a hurry, and one special way to pay, such as a gift card.",
        "The caller’s number can be fake. Call the bank now using the number on the card. Ask for a refund for any charges the scammer made.",
        "For a gift card, call the company on the card now. Keep the card and receipt if you have them. Ask for the money back.",
        "If they gave away a password, offer help changing it everywhere they used it. Keep new passwords private.",
        "For a Social Security number, visit IdentityTheft.gov together. The steps depend on whether it was used.",
        "Ask what help the person wants. They can call, use their bank’s app or ask you to stay with them.",
        "If you suspect exploitation, follow the reporting rules for your job. Telling a supervisor may be only one step."
      ],
      null,
      {
        start: q(
          "“A man called from my bank,” Casey says quietly. “I told him my card number.”",
          ["“Thank you for telling me. Do you want to call your bank together?”", "told", "Casey breathes out. She gets her card."],
          ["“Casey! Why would you do that?”", "fix", "Casey looks at the floor. “Never mind,” she says."]
        ),
        told: q(
          "Her phone rings again. It’s the same number.",
          [
            "Ask if she wants to let it ring, and call the number on her card",
            "bank",
            "Casey lets it ring and calls her bank. The bank stops her card and sends a new one."
          ],
          [
            "Offer to sit with her while she calls the bank, then help block the caller if she wants",
            "block",
            "Casey calls the number on her card. Then she decides to block the caller."
          ]
        ),
        fix: q(
          "It’s quiet. The card still works, and the caller has the number.",
          ["Say you’re sorry, and that it happens to a lot of people", "told", "Casey looks up. “Can you sit with me while I call?”"],
          ["Take her phone, so that it can’t happen again", "lost", "Now Casey can’t call her bank, her sister or you."]
        ),
        lost: q(
          "“That’s my phone!” says Casey.",
          ["Give it back, say sorry and ask what would help", "told", "“Help me call the bank,” she says."],
          ["Call your supervisor and ask what to do", "repair", "“Give it back now,” your supervisor says. “Then call the bank with her.”"]
        ),
        bank: end("Casey made the call. “I’m glad I told you,” she says."),
        block: end("Casey told the bank right away. She also chose to block the caller."),
        repair: end("Casey has her phone back, and her bank knows. The phone was never the problem.")
      },
      mix([
        [
          "Someone read a gift card number to a caller. What helps most?",
          ["Call the gift card company now. Keep the card and the receipt", "Wait a few days", "Buy another card to get the money back"],
          0,
          "Tell the company it was a scam, and ask for the money back. The sooner, the better."
        ],
        [
          "“Don’t hang up, and don’t tell anyone,” says a caller. What does that tell you?",
          ["It’s a sign of a scam", "The call is private", "The bank is in a hurry"],
          0,
          "Scammers rush people so that they don’t ask anyone. You can always hang up."
        ],
        [
          "After a scam, a coworker wants to take the person’s phone away. What do you say?",
          ["“It’s their phone. Let’s ask what would help.”", "“Good idea. That’s safer.”", "“Only for a month.”"],
          0,
          "They may need their phone to reach the bank or someone they trust. Ask before helping."
        ]
      ]),
      ["ftcScammed", "ftcAvoid"]
    );
  }
  return { sources, add };
})();
if (typeof module === "object" && module.exports) module.exports = staffCoursesLife;
