/**
 * town-memory.js — People in town remember a story someone finished (roadmap item 350). It reads the endings that are already
 * kept for "Endings I found" and saves nothing of its own. Only made-up stories are used, never My day, health or notes.
 */
const townMemory = (() => {
  "use strict";
  const FLAG = "practiceworld.town-memory.v1";
  /** place -> story -> ending -> [who, what they say]. "*" is for any other ending. */
  const lines = Object.freeze({
    pharmacy: {
      "rx-not-ready": { "*": ["Kwame", "Your order is ready on time today. I checked twice."] },
      "um-direct": { "*": ["Priya", "Hello! I’m asking you this time. What can I do for you?"] }
    },
    salon: {
      "salon-dislike": {
        used: ["Andre", "You got used to it! Same again, or something new?"],
        "*": ["Andre", "Tell me when to stop. I’ll hold up the mirror more often."]
      }
    },
    gym: {
      "gym-share": { "*": ["Omar", "Treadmill two is free, and there’s a sign-up sheet now."] },
      "out-try": {
        wet: ["Lena", "The pool is warm today, too."],
        "*": ["Lena", "Casey told me you’re trying new things. Come and watch any time."]
      }
    },
    postoffice: {
      "post-package": {
        broke: ["Nia", "We have extra soft paper now. It’s free."],
        "*": ["Ray", "Did your package get there? I hope they liked it."]
      },
      "out-three": { "*": ["Nia", "After one o’clock it’s quiet here. You picked a good time."] }
    },
    restaurant: {
      "old-words": {
        newpair: ["Sofia", "New glasses! Can you read today’s soup from there?"],
        "*": ["Sofia", "We have a menu with big letters now. Do you want one?"]
      },
      "hl-dinner": {
        togo: ["Sofia", "Eating here today, or to go again?"],
        "*": ["Sofia", "The table by the window is free. It’s the quiet one."]
      },
      "rest-order": { "*": ["Sofia", "I wrote your allergy down. I’ll still ask you every time."] }
    },
    theater: { "movie-loud": { "*": ["Kwame", "The Tuesday show is the quiet one. I saved you a paper with the times."] } },
    communitycenter: {
      "old-stop": { last: ["Gus", "The garden club can’t wait to have you on Mondays."] },
      "hp-lost": { "*": ["Priya", "Someone told me you know every street here. Is that true?"] },
      "out-try": {
        drum: ["Gus", "The drums start at two. I can hear you from my desk!"],
        yoga: ["Gus", "Chair yoga has a new teacher. She’s even quieter."],
        "*": ["Gus", "Here’s the new list. There’s no hurry."]
      },
      "out-volunteer": { "*": ["Priya", "Sam says the bags you packed all went out. Thank you."] },
      "cc-club": { "*": ["Gus", "The club asked about you. They meet on Thursday."] },
      "out-meeting": {
        said: ["Priya", "I heard you at the town meeting. I’m glad you said it."],
        "*": ["Priya", "The next town meeting is in a month. You can listen or talk."]
      }
    },
    apartmentoffice: {
      "hl-leak": { "*": ["Ray", "How’s the sink? I put the dates in your file."] },
      "apt-repair": { "*": ["Nia", "Is the light still working? Tell us if it isn’t."] }
    },
    idoffice: { "id-missing": { "*": ["Omar", "Good to see you. Here’s the checklist, just in case."] } },
    urgentcare: { "uc-wait": { "*": ["Nia", "It’s not busy right now. We can text you, too, when it’s your turn."] } },
    bankbranch: {
      "bank-fee": { "*": ["Omar", "Your message is set. It tells you before you run low."] },
      "hl-notice": { "*": ["Lena", "Good that you checked that letter. I tell everyone about it now."] }
    },
    thrift: {
      "thrift-damage": { "*": ["Rosa", "We test the lamps now. You gave us the idea."] },
      "hl-washer": { "*": ["Andre", "We have plain work shirts today. Wash them cold!"] }
    },
    station: {
      "out-platform": {
        back: ["Nia", "The wrong train goes both ways. Platform 5 today, by the way."],
        "*": ["Kwame", "Look at the big sign first. It changed again this morning."]
      },
      "train-loud": { "*": ["Nia", "The quiet room is open. The lights are low."] }
    },
    rides: { "out-pickup": { "*": ["Pat", "It says “Side door, ramp” in your booking now. Every time."] } }
  });
  /**
   * What someone in a place remembers: the newest finished story that belongs there.
   * @param {string} place A town place.
   * @param {Object<string,string[]>} found Endings by story id, oldest first (storyEndings.load()).
   * @returns {{who:string,text:string,story:string}|null}
   */
  function says(place, found) {
    const here = lines[place] || {};
    // Look through the stories finished, newest first, for one that this place has a line about.
    for (const [id, ends] of Object.entries(found || {}).reverse()) {
      const set = here[id.replace(/^skill-/, "")];
      if (!set || !Array.isArray(ends) || !ends.length) continue;
      const [who, text] = set[ends.at(-1)] || set["*"] || [];
      if (text) return { who, text, story: id };
    }
    return null;
  }
  return { FLAG, lines, says };
})();
if (typeof module === "object" && module.exports) module.exports = townMemory;
