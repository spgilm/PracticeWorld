/**
 * town-event-ways.js — Two ways to go to some town events (roadmap items 757 and 760): the farmers market at a busy or a
 * quiet hour, and the movie in the park on a dry night or in the rain. Loads with the event's own page.
 */
const townEventWays = (() => {
  "use strict";
  /**
   * For each event: the question, and the ways to go. A way has its own picture (`setting`, `cast`, `hour`, `sky`) and
   * words, and `stories` when only some of the event's stories fit it.
   */
  const ways = Object.freeze({
    market: {
      name: "When do you go?",
      list: [
        {
          id: "busy",
          name: "Busy hour",
          setting: "marketbusy",
          cast: ["Mei", "Kwame", "Rosa"],
          blurb: "At 11 there are four stalls, music and a lot of people. Fruit, bread, honey and flowers are for sale."
        },
        {
          id: "quiet",
          name: "Quiet hour",
          setting: "marketquiet",
          cast: ["Mei", "Kwame"],
          blurb: "At 8 there are only two stalls, for fruit and honey. It’s calm, and there’s room to move."
        }
      ]
    },
    movie: {
      name: "What’s the weather like?",
      list: [
        {
          id: "dry",
          name: "A dry night",
          setting: "park",
          cast: ["Amina", "Lee"],
          blurb: "A big screen, blankets and popcorn when the sun goes down.",
          stories: ["ev-movie-spot", "ev-movie-loud"]
        },
        {
          id: "rain",
          name: "Rain",
          setting: "centerhall",
          sky: "rain",
          cast: ["Amina", "Lee"],
          blurb: "It’s raining, so the movie is inside, at the community center. You can go there, or not go today.",
          stories: ["ev-movie-rain"]
        }
      ]
    }
  });
  /**
   * An event the way someone picked to go: its picture, people, words and stories. A story that happens at the event
   * itself takes place where the picture is. Without two ways, it is the event as it is on Home.
   * @param {object} event One of townEvents.events.
   * @param {string} [wayId] The way picked. Without it, the first one.
   */
  function goingTo(event, wayId) {
    const list = ways[event.id]?.list || [],
      way = list.find(w => w.id === wayId) || list[0];
    if (!way) return { ...event, way: "", sky: "" };
    const stories = event.stories
      .filter(s => !way.stories || way.stories.includes(s.id))
      .map(s => (s.setting === event.setting && s.setting !== way.setting ? { ...s, setting: way.setting } : s));
    return { hour: event.hour, sky: "", ...way, way: way.id, stories };
  }
  return { ways, goingTo };
})();
if (typeof module === "object" && module.exports) module.exports = townEventWays;
