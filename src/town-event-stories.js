/** town-event-stories.js — Two short stories for each town event, in the engine's format. town-events.js reads them by event id. */
const townEventStories = (() => {
  "use strict";
  const story = (id, title, setting, cast, text, a, b) => ({
    id,
    title,
    group: "town",
    setting,
    cast,
    card: "",
    start: "start",
    nodes: {
      start: {
        text,
        choices: [
          { label: a[0], next: "a", feedback: a[1] },
          { label: b[0], next: "b", feedback: b[1] }
        ]
      },
      a: { text: a[2], end: true },
      b: { text: b[2], end: true }
    }
  });
  return Object.freeze({
    market: [
      story(
        "ev-market-pay",
        "Paying at a stall",
        "park",
        ["Mei"],
        "Apples are $2 a bag. You have a $5 bill.",
        [
          "Hand over the $5 and wait for change",
          "Mei gives you $3 back and a smile.",
          "You count your change: three dollars. Right amount."
        ],
        ["Ask “How much for two bags?”", "“Four dollars,” Mei says.", "You buy two bags and get $1 back."]
      ),
      story(
        "ev-market-sample",
        "Trying a sample",
        "park",
        ["Kwame"],
        "Kwame offers you a sample of honey on a little stick.",
        [
          "Say “Yes, please” and try it",
          "It's sweet. Kwame tells you it's from a farm nearby.",
          "You liked it. You might buy some next week."
        ],
        ["Say “No, thank you”", "Kwame says, “No problem! Have a good day.”", "Saying no politely is always fine."]
      )
    ],
    talent: [
      story(
        "ev-talent-sign",
        "Signing up",
        "street",
        ["Nia"],
        "Nia is taking names for the talent show. You could sing, or just watch.",
        ["Sign up to sing one song", "Nia writes your name down. You're fourth.", "You sing your song. People clap."],
        [
          "Say you'll watch this time",
          "“Great, save a seat in front,” Nia says.",
          "You cheer for everyone. Maybe next time you'll sign up."
        ]
      ),
      story(
        "ev-talent-cheer",
        "Cheering for a friend",
        "street",
        ["Andre"],
        "Andre is nervous before his juggling act.",
        [
          "Say “You've got this!”",
          "Andre takes a deep breath and smiles.",
          "He drops one ball, picks it up, and finishes. Everyone claps."
        ],
        ["Give him a thumbs-up", "Andre gives you a thumbs-up back.", "His act goes well. He thanks you after."]
      )
    ],
    bowling: [
      story(
        "ev-bowling-shoes",
        "Renting shoes",
        "bowling",
        ["Ray"],
        "You need bowling shoes. Ray is at the counter.",
        ["Tell Ray your shoe size", "Ray hands you a pair. “These should fit.”", "The shoes fit. You're ready to bowl."],
        ["Say you don't know your size", "Ray says, “Try a 9 and we'll swap if needed.”", "You swap once and find the right size."]
      ),
      story(
        "ev-bowling-turn",
        "Taking turns",
        "bowling",
        ["Lena"],
        "Lena bowled a strike and is cheering. It's your turn now.",
        ["Say “Nice one!” and take your turn", "Lena says, “Your turn, go for it!”", "You knock down six pins. Lena high-fives you."],
        ["Wait for Lena to finish cheering", "After a moment Lena says, “Oh, your turn!”", "You bowl and get a spare."]
      )
    ],
    books: [
      story(
        "ev-books-find",
        "Finding a book",
        "library",
        ["Priya"],
        "You want a cookbook but there are hundreds of books.",
        ["Ask Priya where the cookbooks are", "Priya points to a table: “Cooking is over there.”", "You find a pasta cookbook for $1."],
        ["Look through every table", "It takes a while.", "You find a cookbook near the end. Asking might be faster next time."]
      ),
      story(
        "ev-books-card",
        "Getting a library card",
        "library",
        ["Omar"],
        "Omar says you can get a free library card today.",
        [
          "Ask what you need to bring",
          "“An ID and something with your address,” Omar says.",
          "You come back with your ID and a letter. Now you have a card."
        ],
        ["Say you'll come back another day", "Omar gives you a flyer with the hours.", "You put the flyer on your fridge."]
      )
    ],
    garden: [
      story(
        "ev-garden-job",
        "Picking a job",
        "garden",
        ["Sofia"],
        "Sofia asks if you'd like to plant seeds or water the beds.",
        ["Plant seeds", "Sofia shows you how deep to plant them.", "Your row of beans is planted. They'll sprout in a week."],
        ["Water the beds", "You fill the watering can.", "The beds are watered. Sofia says thank you."]
      ),
      story(
        "ev-garden-gloves",
        "Borrowing gloves",
        "garden",
        ["Gus"],
        "The soil is muddy. Gus has extra gloves.",
        ["Ask Gus to borrow a pair", "“Sure, here you go,” Gus says.", "Your hands stay clean. You give them back at the end."],
        ["Get your hands dirty", "The mud is cold.", "You wash your hands at the garden sink after."]
      )
    ],
    fair: [
      story(
        "ev-fair-line",
        "Waiting in line",
        "park",
        ["Andre"],
        "The line for the Ferris wheel is long. Andre is behind you.",
        ["Chat with Andre while you wait", "Andre tells you about his dog.", "The wait goes fast. The view from the top is great."],
        ["Pick a shorter line instead", "You go to the ring toss.", "You win a small prize."]
      ),
      story(
        "ev-fair-hot",
        "A hot day",
        "park",
        ["Mei"],
        "It's very hot and you feel thirsty and tired.",
        ["Get water and sit in the shade", "Mei says there's a bench under the trees.", "You feel better after a rest."],
        ["Keep going", "You start to feel dizzy.", "You stop and drink water. Resting in the heat is important."]
      )
    ],
    snow: [
      story(
        "ev-snow-bus",
        "The bus is late",
        "street",
        ["Kwame"],
        "The bus app says the bus is 25 minutes late because of snow.",
        [
          "Text your supervisor you'll be late",
          "Your supervisor replies: “Thanks for letting me know. Be safe.”",
          "You get to work late, and nobody is upset."
        ],
        ["Walk instead", "The sidewalk is icy.", "You turn back and take the bus. Ice is dangerous."]
      ),
      story(
        "ev-snow-shovel",
        "Shoveling the steps",
        "street",
        ["Lena"],
        "Your neighbor Lena is shoveling the steps.",
        ["Offer to help", "“Thanks! Grab the other shovel,” Lena says.", "The steps are clear in ten minutes."],
        ["Wave and stay inside", "Lena waves back.", "Later you bring her a cup of cocoa."]
      )
    ],
    lights: [
      story(
        "ev-lights-walk",
        "The lights walk",
        "street",
        ["Nia"],
        "Nia invites you to walk and look at the lights tonight.",
        ["Say yes and plan a time", "“Meet at the square at 6,” Nia says.", "You walk together. The lights are beautiful."],
        ["Say you'd rather stay in", "“No problem, maybe next year,” Nia says.", "You watch the lights from your window."]
      ),
      story(
        "ev-lights-gift",
        "A small gift",
        "street",
        ["Gus"],
        "Gus gives you a card that says “Happy holidays.”",
        ["Say “Thank you, that's kind”", "Gus smiles.", "You feel good. You might make him a card too."],
        ["Give him a card back next time", "You make a card at home.", "Gus puts it on his wall."]
      )
    ],
    repair: [
      story(
        "ev-repair-lamp",
        "A broken lamp",
        "library",
        ["Kofi"],
        "Your lamp doesn't turn on. Kofi asks, “What happened to it?”",
        [
          "Say “It stopped last week”",
          "Kofi checks the plug first. “It's just loose!”",
          "The lamp works again. You learned what to check first."
        ],
        ["Ask “Can you show me how to fix it?”", "Kofi hands you the small screwdriver.", "You turn the last screw yourself."]
      ),
      story(
        "ev-repair-wait",
        "A long line",
        "library",
        ["Robin"],
        "There are six people ahead of you.",
        ["Take a number and sit down", "Robin says, “It's about twenty minutes.”", "You read a comic while you wait. Then it's your turn."],
        ["Ask if you can come back later", "“Sure. Come back at three,” Robin says.", "At three, there's no line at all."]
      )
    ],
    movie: [
      story(
        "ev-movie-spot",
        "Finding a spot",
        "park",
        ["Amina"],
        "People are sitting on blankets. You want to see the screen.",
        [
          "Ask Amina if the spot next to her is free",
          "“It's yours!” says Amina.",
          "You can see everything, and you have a neighbor to laugh with."
        ],
        ["Pick a place at the side", "It's quieter here, and easy to leave.", "You see the whole movie with room to stretch."]
      ),
      story(
        "ev-movie-loud",
        "It's too loud",
        "park",
        ["Lee"],
        "The movie is louder than you thought.",
        ["Put on my headphones", "The sound is softer now.", "You stay until the end."],
        ["Move farther back", "Lee moves back with you.", "From here, it's just right."]
      )
    ],
    chili: [
      story(
        "ev-chili-taste",
        "Is it spicy?",
        "centerhall",
        ["Harjit"],
        "Harjit's chili smells good. You don't like very spicy food.",
        ["Ask “How spicy is it?”", "“Very! Rosa's is mild,” says Harjit.", "You try Rosa's. It's just right for you."],
        ["Try a very small taste", "It's hot! Harjit gives you some bread.", "Now you know. Small tastes are smart."]
      ),
      story(
        "ev-chili-vote",
        "Picking a favorite",
        "centerhall",
        ["Rosa"],
        "Rosa asks, “Did you vote for mine?”",
        [
          "Tell the truth in a kind way",
          "You say, “I liked yours, and I voted for the bean one.” Rosa laughs.",
          "You were honest and kind."
        ],
        ["Say “My vote is a secret”", "“Fair enough!” says Rosa.", "You can keep a vote to yourself."]
      )
    ],
    pets: [
      story(
        "ev-pets-touch",
        "Can I pet your dog?",
        "street",
        ["Bea"],
        "A fluffy dog in a hat walks by with Bea.",
        ["Ask Bea first", "“Yes! Let him smell your hand,” says Bea.", "The dog leans on your leg. He likes you."],
        ["Wave at the dog from here", "The dog wags its tail.", "You can enjoy a dog without touching it."]
      ),
      story(
        "ev-pets-scared",
        "A nervous dog",
        "street",
        ["Gus"],
        "A small dog hides behind Gus and shakes.",
        ["Give the dog more space", "You step back. The dog stops shaking.", "Gus says, “Thank you. That helps him.”"],
        ["Ask Gus how to help", "“Just talk softly,” says Gus.", "The dog comes out to look at you."]
      )
    ],
    artwalk: [
      story(
        "ev-art-mine",
        "My picture in the window",
        "street",
        ["Ines"],
        "Ines asks, “Do you want to put up a picture, too?”",
        ["Say yes and pick one", "Ines tapes it up in the café window.", "Two people stop to look at it."],
        ["Say “Not this year”", "“Okay! Come and look with me,” says Ines.", "You walk past ten windows together."]
      ),
      story(
        "ev-art-opinion",
        "What do you think?",
        "street",
        ["Nia"],
        "Nia made a painting of a blue tree. It isn't your style.",
        [
          "Say one thing you like about it",
          "“I like the blue,” you say. Nia smiles.",
          "There is almost always one true, kind thing to say."
        ],
        ["Ask how she made it", "Nia shows you how she used a sponge.", "You learned something new."]
      )
    ],
    foodtruck: [
      story(
        "ev-truck-menu",
        "So many choices",
        "street",
        ["Tomas"],
        "There are six trucks, and the menus are long.",
        ["Ask Tomas what he's having", "“The noodles. They're not too spicy.”", "You get the noodles, too. Good tip!"],
        ["Look at the pictures first", "One truck has pictures of everything.", "You point to the one you want."]
      ),
      story(
        "ev-truck-wrong",
        "This isn't what I ordered",
        "street",
        ["Mei"],
        "You asked for no onions. There are onions in it.",
        ["Say “I asked for no onions, please”", "“Sorry! I'll make a new one,” says Mei.", "Five minutes later, it's right."],
        ["Pick them out", "It takes a while, but you eat it.", "You can also ask for a new one. That's okay."]
      )
    ],
    block: [
      story(
        "ev-block-bring",
        "Bringing something",
        "street",
        ["Ray"],
        "Everyone brings something to share. You aren't sure what to bring.",
        ["Ask Ray what is missing", "“Cups! We always forget the cups.”", "Everyone thanks you for the cups."],
        ["Bring something small", "You bring a bag of chips.", "It's gone in ten minutes."]
      ),
      story(
        "ev-block-dance",
        "Do you want to dance?",
        "street",
        ["Amina"],
        "The music starts. Amina asks, “Do you want to dance?”",
        ["Say “Yes!”", "You both dance to one song.", "You're out of breath, and you're laughing."],
        ["Say “No, thanks. I'll watch”", "“Okay!” Amina says. She waves at you while she dances.", "You clap to the music from your chair."]
      )
    ],
    cleanup: [
      story(
        "ev-clean-glass",
        "Broken glass",
        "park",
        ["Walt"],
        "You see broken glass in the grass.",
        ["Don't touch it, and call Walt", "Walt picks it up with a special tool.", "You kept yourself and others safe."],
        ["Stand next to it so nobody steps on it", "A woman with a stroller goes around you.", "Walt comes with a tool and a thank-you."]
      ),
      story(
        "ev-clean-rest",
        "I need a rest",
        "park",
        ["Kwame"],
        "You have picked up trash for an hour. Your back hurts.",
        ["Tell Kwame you need a break", "“Sit! There's water,” says Kwame.", "You rest, then hand out bags at the table."],
        ["Ask for a job where you can sit", "“Can you count the bags?” asks Kwame.", "You count forty bags. That's a lot of trash!"]
      )
    ]
  });
})();
if (typeof module === "object" && module.exports) module.exports = townEventStories;
else globalThis.townEventStories = townEventStories;
