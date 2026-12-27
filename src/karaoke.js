/** karaoke.js — A night at the café, on stage, at the table or in the quieter hall. The songs and their words are made up. */
const karaokeTrip = (() => {
  "use strict";
  const rounds = ["At the café", "My choice", "Kwame’s turn"];
  /** Each song has a name and the two lines that show on the screen. */
  const songs = {
    slow: { title: "Slow Bus Home", lines: ["Slow bus, take me home", "the long, long way."] },
    fast: { title: "Turn It Up, Tuesday", lines: ["It’s Tuesday night!", "Turn it up, up, up!"] },
    funny: { title: "My Cat Is the Boss", lines: ["My cat is the boss.", "I only pay the rent."] }
  };

  /** A direct visit has its own starting point. Only a name still on the list gets a call from Lena. */
  function start(round = 0, song = "funny", place = "list", band = false) {
    const second = { list: "call", table: "audience", hall: "company" }[place];
    const third = place === "hall" || place === "together" ? "quiet" : "kwame";
    return { round, step: ["welcome", second, third][round], song, place, band };
  }

  /** Keep the player's place across Next. Again starts a new night. */
  function carries({ round, song, ending, how }) {
    if (round === 2) return [];
    if (round === 0 && (ending === "watch" || ending === "drink")) return [song, "list", how === "shake"];
    if (ending === "hall" || ending === "together") return [song, ending];
    return [song, "table"];
  }

  const hall = ["hall", "The hall", "Go to the quieter hall"];
  const seat = ["seat", "My seat", "Stay in my seat and watch"];
  const door = ["door", "The hall", "Listen from the hall"];
  const quieter = "I’d like to be somewhere quieter.";

  /** The invitation, the list and the last song all leave room to sit out. */
  function view({ step, song, how, ending, place, band }) {
    switch (step) {
      case "welcome":
        return {
          words: "It’s karaoke night at the café with Nia, Omar and Kwame. Want to pick a song, just watch or go to the quieter hall?",
          choices: [["songs", "Songs", "Pick a song"], ["skip", "Just watch", "Watch without signing up"], hall],
          message: "I’d like to watch tonight."
        };
      case "book":
        return {
          words: "Which song would you like?",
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
            }[how] + "Three people go first. You can watch, get a drink or take your name off the list.",
          choices: [
            ["watch", "Watch", "Watch the others"],
            ["drink", "A drink", "Get something to drink"],
            ["off", "Not tonight", "Take my name off the list"]
          ],
          message: "Please take my name off the list."
        };
      case "audience":
        return {
          words: "Omar has fries for the table. The music is softer in the hall. Where would you like to be?",
          choices: [["table", "My table", "Stay at the table with my friends"], hall],
          message: quieter
        };
      case "company":
        return {
          words: "Nia looks out into the hall. Would you like her to join you or would you like time on your own?",
          choices: [
            ["together", "With Nia", "Invite Nia into the hall"],
            ["hall", "On my own", "Stay in the hall on my own"]
          ],
          message: "I’d like some time on my own."
        };
      case "call":
        return {
          words: "“You’re next!” says Lena. The light is bright. Are you ready, do you want a minute or would you like to skip your turn?",
          choices: [
            ["ready", "Ready", "Choose who goes on stage"],
            ["minute", "Wait", "Ask for a few more minutes"],
            ["pass", "Not tonight", "Skip my turn tonight"]
          ],
          message: "I’d like to skip my turn."
        };
      case "ready":
      case "minute":
        return {
          words:
            (step === "minute" ? "“Sure!” says Lena. Someone else goes first. " : "") +
            (band
              ? "Play the tambourine with Omar, sing with Nia or sit this one out?"
              : "Go up the ramp on your own, go with Nia or sit this one out?"),
          choices: [
            band ? ["band", "Omar", "Play the tambourine while Omar sings"] : ["sing", "Myself", "Go up the ramp to the stage on my own"],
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
              dance: "You move to the music. You don’t need any words. ",
              band: "Omar sings. You play the tambourine. "
            }[how] + "People start to clap along. What now?",
          choices: [
            ["end", "Go on", "Keep going to the end"],
            ...(how === "band" ? [] : [["mic", "Mic out", "Hold the microphone out to the room"]]),
            ["stop", "Stop", "Stop here and go back to my table"]
          ],
          message: "I’m done. I’m going back to my table."
        };
      case "kwame":
        return {
          words: "It’s Kwame’s turn. He likes to sing loud. Want to join in, just watch or go to the quieter hall?",
          choices: [["cheer", "Join in", "Choose how to join in"], ["listen", "Just watch", "Watch quietly at my table"], hall],
          message: quieter
        };
      case "cheer":
        return {
          words: "Kwame sings loud, and not one note is right. He’s having a great time!",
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
            { clap: "You clap along. ", hands: "Kwame sees your hands and waves back. ", join: "You sing along from your seat. " }[how] +
            "He comes back to the table. “So, how was I?” he asks.",
          choices: [
            ["fun", "So fun", "Say it was so much fun"],
            ["notes", "Wrong notes", "Say the notes were wrong and I loved it"],
            ["loud", "Too loud", "Say it was too loud for me"]
          ],
          message: "Every note was wrong, and I loved it."
        };
      case "last":
        return {
          words:
            {
              listen: "You watch quietly. Kwame takes a bow. ",
              fun: "“I know!” says Kwame. ",
              notes: "Kwame laughs. “All of them?” he asks. ",
              loud: "“It’s quieter in the hall,” says Kwame. "
            }[how] + "The last song will be loud. Where do you want to be?",
          choices: how === "listen" ? [seat, door] : [["stage", "On stage", "Go up with everyone"], seat, door],
          message: "It’s too loud for me here. I’ll be in the hall."
        };
      case "quiet":
        return {
          words:
            (place === "together" ? "You and Nia are in the hall. " : "It’s softer in the hall. ") +
            "Kwame waves through the glass. You can wave back or just watch the last song.",
          choices: [
            ["stay", "Stay here", "Stay in the hall and watch"],
            ["wave", "Wave back", "Wave back from the hall"]
          ],
          message: "I’m staying in the hall for the last song."
        };
      case "done":
        return {
          words: {
            skip: "You join your friends at the table. Your name stays off the list.",
            hall: "You have a quiet spot in the hall. You can see your friends through the glass.",
            together: "Nia comes out to the hall. The two of you watch through the glass.",
            watch: "The first singer forgets half the words. He makes up the rest.",
            drink: "You get a ginger ale. Omar has fries for the table. Your turn comes soon.",
            off: "Lena crosses your name off the list. “No problem,” she says.",
            table: "You stay at the table with your friends. Omar slides the fries your way.",
            end: "You finish the song. Your friends wave from the crowd.",
            mic: "You hold out the microphone, and the whole room sings the last line for you.",
            stop: "You stop and go back to your table. Omar makes room for you.",
            stage: "Everybody is up there, with two microphones. Nobody knows all the words.",
            seat: "You watch the last song from your seat, with your drink in your hand.",
            door: "It’s softer in the hall. Nia waves to you from inside.",
            stay: "You stay in the hall. Through the glass, you see your friends finish the last song together.",
            wave: "You wave back from the hall. Kwame grins all the way through the last song."
          }[ending]
        };
    }
  }

  /** Only a deliberate choice to join in opens the performance or the conversation about it. */
  function choose(state, id) {
    const { step, round } = state,
      go = (next, extra) => ({ state: { ...state, step: next, ...extra } });
    if (step === "done" && id === "next") return { state: start((round + 1) % rounds.length, ...carries(state)) };
    const v = view(state);
    if (!v.choices?.some(([key]) => key === id)) return { state, note: v.words };
    switch (step) {
      case "welcome":
        if (id === "songs") return go("book");
        break;
      case "book":
        return go("way", { song: id });
      case "way":
        return go("list", { how: id });
      case "call":
        return go(id === "pass" ? "audience" : id);
      case "ready":
      case "minute":
        if (id === "band") return go("middle", { how: id });
        if (id !== "table") return go("sing", { how: id, with: id === "duet" });
        break;
      case "sing":
        return go("middle", { how: id });
      case "kwame":
        if (id === "hall") return go("quiet", { place: "hall" });
        if (id === "cheer") return go("cheer");
        return go("last", { how: id });
      case "cheer":
        return go("ask", { how: id });
      case "ask":
        return go("last", { how: id });
    }
    return go("done", { ending: id });
  }
  return { rounds, songs, start, view, choose, carries };
})();
if (typeof module === "object" && module.exports) module.exports = karaokeTrip;
