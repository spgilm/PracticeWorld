/** daily-surprise.js — One small thing for each day (roadmap item 179): a joke, a picture riddle, a question to ask someone,
 * something small to do, a clapping pattern or a fact. Missing a day loses nothing, and the last week can be opened. */
const dailySurprise = (() => {
  "use strict";
  const J = (ask, answer) => ({ kind: "joke", ask, answer }),
    R = (pics, ask, answer) => ({ kind: "riddle", pics, ask, answer }),
    Q = ask => ({ kind: "ask", ask }),
    D = (pic, ask) => ({ kind: "do", pics: pic, ask }),
    C = (beat, ask) => ({ kind: "clap", beat, ask }),
    F = (pic, ask) => ({ kind: "fact", pics: pic, ask });
  const names = Object.freeze({
    joke: "A joke for today",
    riddle: "What is it?",
    ask: "A question to ask someone",
    do: "A small thing to try",
    clap: "Clap along",
    fact: "Did you know?"
  });
  const jokes = [
    ["What do you call a bear with no teeth?", "A gummy bear!"],
    ["Why did the bike fall over?", "It was two tired!"],
    ["What do you call cheese that isn’t yours?", "Nacho cheese!"],
    ["Why did the cookie go to the doctor?", "It felt crumby!"],
    ["What has ears but can’t hear?", "A field of corn!"],
    ["Why can’t a leopard hide?", "It’s always spotted!"],
    ["What do you get when you cross a snowman and a dog?", "Frostbite!"],
    ["Why did the banana go to the doctor?", "It wasn’t peeling well!"],
    ["What kind of shoes do frogs wear?", "Open toad sandals!"],
    ["What do clouds wear under their coats?", "Thunderwear!"],
    ["Why was the math book sad?", "It had too many problems!"],
    ["How does the ocean say hello?", "It waves!"],
    ["What did one wall say to the other wall?", "I’ll meet you at the corner!"],
    ["Why do bees have sticky hair?", "They use honeycombs!"],
    ["What do you call a sleeping dinosaur?", "A dino-snore!"],
    ["Why did the tomato turn red?", "It saw the salad dressing!"],
    ["What is a cat’s favorite color?", "Purr-ple!"],
    ["How do you make an octopus laugh?", "With ten-tickles!"],
    ["What did the zero say to the eight?", "Nice belt!"],
    ["Why did the chicken sit on the clock?", "It wanted to be on time!"],
    ["What do you call a fish with no eyes?", "A fsh!"],
    ["Why are ghosts bad at lying?", "You can see right through them!"],
    ["What kind of tree fits in your hand?", "A palm tree!"],
    ["Where do cows go on Friday night?", "To the moo-vies!"],
    ["What did the left eye say to the right eye?", "Something between us smells!"]
  ].map(x => J(...x));
  const riddles = [
    ["☂️", "It opens when it rains. You hold it over your head.", "An umbrella"],
    ["🕰️", "It has two hands and a face, but no arms.", "A clock"],
    ["🧦", "It comes in twos. One of them always gets lost.", "A sock"],
    ["🌙", "It comes out at night and changes its shape.", "The moon"],
    ["🚌", "It has many seats and stops at every corner.", "A bus"],
    ["🔑", "It’s small, and it opens your door.", "A key"],
    ["🧊", "It’s cold and hard. In the sun, it’s gone.", "Ice"],
    ["📬", "It eats letters, but it’s never full.", "A mailbox"],
    ["🍞", "It’s soft inside, and it pops up brown.", "Toast"],
    ["🪥", "You use it every morning, but never on your hair.", "A toothbrush"],
    ["🐌", "It’s slow, and it carries its house.", "A snail"],
    ["🎈", "It flies away if you let go.", "A balloon"],
    ["🧅", "It can make you cry, and it isn’t sad.", "An onion"],
    ["🪞", "It looks just like you when you look at it.", "A mirror"],
    ["🥁", "You hit it, and people dance.", "A drum"],
    ["🌈", "It has seven colors and comes after rain.", "A rainbow"],
    ["🧲", "It holds pictures on the refrigerator.", "A magnet"],
    ["🍿", "It jumps in the pot, and you eat it at the movies.", "Popcorn"],
    ["🛗", "It goes up and down all day and never gets tired.", "An elevator"],
    ["🕯️", "It’s tall when it’s new and short when it’s old.", "A candle"]
  ].map(x => R(...x));
  const asks = [
    "What is the best thing you ate this week?",
    "What song do you know by heart?",
    "What was your favorite game when you were little?",
    "If you could go anywhere tomorrow, where would you go?",
    "What is something you’re good at that people don’t know?",
    "What animal makes you smile?",
    "What is the kindest thing someone did for you?",
    "What was your first pet’s name, or what would you name one?",
    "What do you like about today?",
    "What smell makes you think of home?",
    "What would you like to learn this year?",
    "Who makes you laugh the most?",
    "What is your favorite time of day?",
    "What is something small that you look forward to?",
    "What do you like on your pizza?",
    "What is the best place to sit and watch people?",
    "What was the last thing that surprised you?",
    "What helps you fall asleep?",
    "What is one thing you’d tell your younger self?",
    "If today had a color, what would it be?"
  ].map(Q);
  const tries = [
    ["👋", "Say hello to someone you don’t know well."],
    ["🪟", "Look out of a window for one minute. What moves?"],
    ["💌", "Send someone a nice message."],
    ["🎵", "Play one song and just listen."],
    ["🥤", "Drink a glass of water slowly."],
    ["🧹", "Tidy one small spot, like a drawer."],
    ["🌱", "Touch a leaf. Is it smooth or rough?"],
    ["🧦", "Wear your favorite socks today."],
    ["📸", "Look at a photo that makes you happy."],
    ["🙏", "Tell someone “thank you” and say why."],
    ["🎨", "Draw something with only one color."],
    ["🚶", "Take a different way to a place you know."],
    ["🍎", "Try a fruit you don’t eat often."],
    ["😌", "Take five slow breaths."],
    ["🪑", "Sit somewhere new for a few minutes."],
    ["📖", "Read one page of anything."],
    ["🤸", "Stretch your arms up high."],
    ["📞", "Call someone just to say hi."],
    ["🧩", "Do a puzzle, or start one."],
    ["⭐", "Say one good thing about yourself out loud."]
  ].map(x => D(...x));
  const claps = [
    ["1 1 2", "Clap, clap, stomp."],
    ["1 0 1 1", "Clap, wait, clap, clap."],
    ["2 1 2 1", "Stomp, clap, stomp, clap."],
    ["1 1 1 2", "Three claps and a stomp."],
    ["2 2 1", "Stomp, stomp, clap."],
    ["1 2 0 1", "Clap, stomp, wait, clap."],
    ["1 1 0 1 1", "Two claps, wait, two claps."],
    ["2 0 2 1 1", "Stomp, wait, stomp, clap, clap."],
    ["1 1 1 0 2", "Three claps, wait, stomp."],
    ["2 1 1 2 1 1", "Stomp, clap, clap, two times."]
  ].map(x => C(...x));
  const facts = [
    ["🐙", "An octopus has three hearts."],
    ["🍯", "Honey can stay good for a very long time."],
    ["🦒", "A giraffe has a dark tongue."],
    ["🌻", "Young sunflowers turn to face the sun."],
    ["🐧", "Some penguins give a stone to the one they like."],
    ["🍌", "A banana is a berry. A strawberry isn’t."],
    ["🦋", "Butterflies taste with their feet."],
    ["🐘", "Elephants can feel sounds with their feet."],
    ["⚡", "Lightning is hotter than the outside of the sun."],
    ["🐄", "Cows have best friends."],
    ["🌊", "A lot of the oxygen we breathe comes from tiny plants in the sea."],
    ["🦈", "Sharks have been around longer than trees."],
    ["🐝", "Bees dance to show where flowers are."],
    ["🧠", "Your brain is busy even when you sleep."],
    ["🦉", "An owl can turn its head almost all the way around."],
    ["🥕", "Carrots used to come in purple, white and yellow."],
    ["🐢", "A turtle’s shell is part of its skeleton."],
    ["🌙", "There is no wind on the moon."],
    ["🐌", "A snail can sleep for a very long time."],
    ["🦩", "Flamingos are pink because of what they eat."],
    ["🍫", "Chocolate comes from the seeds of a tree."],
    ["🐬", "Dolphins have their own whistles, a bit like names."],
    ["❄️", "Snow looks white, but each flake is clear."],
    ["🐜", "An ant can carry something much bigger than itself."],
    ["🌳", "Trees can be older than any person who ever lived."]
  ].map(x => F(...x));
  // One of each kind in turn, so two days in a row are never the same kind of thing.
  const items = (() => {
    const lists = [jokes, asks, riddles, facts, tries, jokes.splice(13), facts.splice(13), claps].map(l => [...l]),
      out = [];
    // Take one item from each list in turn until all lists are empty, so the same kind never comes twice in a row.
    while (lists.some(l => l.length)) for (const l of lists) if (l.length) out.push(l.shift());
    return Object.freeze(out.map((x, i) => Object.freeze({ ...x, id: i })));
  })();
  const dayNumber = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const on = date => items[((dayNumber(date) % items.length) + items.length) % items.length];
  /** Today and the six days before it, newest first. */
  const week = date =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - i);
      return { date: d, item: on(d) };
    });
  return { items, names, on, week, dayNumber };
})();
if (typeof module === "object" && module.exports) module.exports = dailySurprise;
