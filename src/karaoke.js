/** karaoke.js — A song to pick, a turn on the stage, and a friend who sings every note wrong. The songs and their words are made up. No choice is wrong. */
const karaokeTrip = (() => {
  "use strict";
  const rounds = ["Pick a song", "My turn", "Kwame’s turn"];
  /** Each song has a name and the two lines that show on the screen. */
  const songs = {
    slow: { title: "Slow Bus Home", lines: ["Slow bus, take me home", "the long, long way."] },
    fast: { title: "Turn It Up, Tuesday", lines: ["It’s Tuesday night!", "Turn it up, up, up!"] },
    funny: { title: "My Cat Is the Boss", lines: ["My cat is the boss.", "I only pay the rent."] }
  };
  /** The song from round 1 is the one on the screen in round 2. */
  const start = (round = 0, song = "funny") => ({ round, step: ["book", "call", "kwame"][round], song });

  function view({ step, song, how, ending }) {
    switch (step) {
      case "book":
        return {
          words: "It’s karaoke night at the café, with Omar, Nia and Kwame. Which song would you like?",
          choices: [
            ["slow", "Slow", "Slow Bus Home"],
            ["fast", "Fast", "Turn It Up, Tuesday"],
            ["funny", "Funny", "My Cat Is the Boss"]
          ],
          message: "Which song are you going to sing?"
        };
      case "way":
        return {
          words: "“" + songs[song].title + ".” Good one! How would you like to do it?",
          choices: [
            ["alone", "Myself", "Sing by myself"],
            ["nia", "Nia, too", "Sing it with Nia"],
            ["shake", "Tambourine", "Play the tambourine while Omar sings"]
          ],
          message: "Will you sing it with me?"
        };
      case "list":
        return {
          words:
            {
              alone: "You put your name on the list. ",
              nia: "“Yes!” says Nia. You put both names on the list. ",
              shake: "“We’re a band!” says Omar. You put both names on the list. "
            }[how] + "Three people go first. What do you do until then?",
          choices: [
            ["watch", "Watch", "Watch the others"],
            ["drink", "A drink", "Get something to drink"],
            ["off", "Not tonight", "Take my name off the list"]
          ],
          message: "When is it my turn?"
        };
      case "call":
        return {
          words: "“You’re next!” says Lena. She has the microphone. The light is bright, and your heart beats fast.",
          choices: [
            ["sing", "Go up", "Go up the ramp to the stage"],
            ["duet", "With Nia", "Ask Nia to come up with me"],
            ["minute", "Wait", "Ask for a few more minutes"]
          ],
          message: "Can someone else go first? I need a minute."
        };
      case "minute":
        return {
          words: "“Sure!” says Lena, and someone else goes first. You drink some water and breathe out slowly.",
          choices: [
            ["sing", "Go up", "Go up the ramp to the stage"],
            ["duet", "With Nia", "Ask Nia to come up with me"],
            ["table", "Not tonight", "Stay at my table tonight"]
          ],
          message: "I’d like to stay at our table tonight."
        };
      case "sing":
        return {
          words:
            (how === "duet" ? "You and Nia go up. " : "You go up. ") +
            "The music starts. The words are on the screen, and they go by so fast!",
          choices: [
            ["la", "La la la", "Sing la la la"],
            ["hey", "Only “Hey!”", "Wait for the “Hey!” and say it, sign it or press it"],
            ["dance", "Dance", "Dance to the music"]
          ],
          message: "Hey!"
        };
      case "middle":
        return {
          words:
            {
              la: "“La la la!” It fits just fine. ",
              hey: "You wait for it. “Hey!” Right on time! ",
              dance: "You move to the music. You don’t need any words. "
            }[how] + "People start to clap along. What now?",
          choices: [
            ["end", "Go on", "Keep going to the end"],
            ["mic", "Mic out", "Hold the microphone out to the room"],
            ["stop", "Stop", "Stop here and wave"]
          ],
          message: "Everybody, sing!"
        };
      case "kwame":
        return {
          words: "Now it’s Kwame’s turn. He sings loud, and not one note is right. He’s having a great time!",
          choices: [
            ["clap", "Clap", "Clap along"],
            ["hands", "Both hands", "Wave both hands in the air"],
            ["join", "Sing, too", "Sing along from my seat"]
          ],
          message: "Go, Kwame!"
        };
      case "ask":
        return {
          words:
            { clap: "You clap along. ", hands: "Kwame sees your hands and waves back. ", join: "Now there are two of you! " }[how] +
            "He comes back to the table. “So, how was I?” he asks.",
          choices: [
            ["fun", "So fun", "Say it was so much fun"],
            ["notes", "Wrong notes", "Say the notes were wrong and I loved it"],
            ["loud", "Loud!", "Say it was loud"]
          ],
          message: "Every note was wrong, and I loved it."
        };
      case "last":
        return {
          words:
            {
              fun: "“I know!” says Kwame. ",
              notes: "Kwame laughs. “All of them?” he asks. ",
              loud: "“Thank you!” says Kwame. "
            }[how] + "The last song is for everyone, and it will be loud. Where do you want to be?",
          choices: [
            ["stage", "On stage", "Go up with everyone"],
            ["seat", "My seat", "Stay in my seat"],
            ["door", "The hall", "Listen from the hall"]
          ],
          message: "It’s too loud for me here. I’ll be in the hall."
        };
      case "done":
        return {
          words: {
            watch: "The first singer forgets half the words. Everyone claps for him, and so do you.",
            drink: "You get a ginger ale. Omar has fries for the table. Your turn comes soon.",
            off: "“No problem,” says Lena. “The list is open all night.” You get to hear everyone else.",
            table: "You stay with your friends and sing along a little. It’s a good night from here, too.",
            end: "The song is over. You did it! Someone at the back shouts, “One more!”",
            mic: "You hold out the microphone, and the whole room sings the last line for you.",
            stop: "You wave and go back to your table. Everyone claps. Half a song counts, too.",
            stage: "Everybody is up there, with two microphones. Nobody knows all the words.",
            seat: "You sing along from your seat, with your drink in your hand.",
            door: "It’s softer in the hall, and you still know the song. Nia waves to you from inside."
          }[ending]
        };
    }
  }

  /** Every choice leads on. The song goes along to the next round. */
  function choose(state, id) {
    const { step, round, song } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length, song) };
    if (!view(state).choices?.some(([key]) => key === id)) return { state, note: view(state).words };
    switch (step) {
      case "book":
        return go("way", { song: id });
      case "way":
        return go("list", { how: id });
      case "call":
      case "minute":
        if (id === "minute") return go("minute");
        if (id !== "table") return go("sing", { how: id, with: id === "duet" });
        break;
      case "sing":
        return go("middle", { how: id });
      case "kwame":
        return go("ask", { how: id });
      case "ask":
        return go("last", { how: id });
    }
    return go("done", { ending: id });
  }
  /** What goes along to the next round. */
  const carries = ({ song }) => [song];
  return { rounds, songs, start, view, choose, carries };
})();
if (typeof module === "object" && module.exports) module.exports = karaokeTrip;
