/**
 * town-events.js — A different town event each week, chosen by the ISO week number. Seasonal events
 * only appear in season (holiday lights in December, snow days in winter, the summer fair in
 * summer). Each event has a scene, two or three short stories in the engine's format and a sticker. `hour` is
 * for an event whose words say when it is. Some have two ways to go (town-event-ways.js).
 */
const townEvents = (() => {
  /** The stories of each event load with the story screens (town-event-stories.js), so Home stays small. */
  const told = () =>
    typeof module === "object" && module.exports ? require("./town-event-stories.js") : globalThis.townEventStories || {};
  const events = Object.freeze(
    [
      {
        id: "market",
        title: "Farmers market",
        months: [4, 5, 6, 7, 8, 9, 10, 11],
        hour: "day",
        setting: "marketbusy",
        cast: ["Mei", "Kwame"],
        blurb: "Stalls of fruit, bread and flowers fill the park on Saturday morning."
      },
      {
        id: "talent",
        title: "Talent show",
        months: "all",
        hour: "evening",
        setting: "street",
        cast: ["Nia", "Andre"],
        blurb: "Neighbors sing, juggle and tell jokes on the little stage in the square."
      },
      {
        id: "bowling",
        title: "Bowling night",
        months: "all",
        hour: "evening",
        setting: "bowling",
        cast: ["Ray", "Lena"],
        blurb: "Lanes are half price and the snack bar has nachos."
      },
      {
        id: "books",
        title: "Library book sale",
        months: "all",
        setting: "library",
        cast: ["Priya", "Omar"],
        blurb: "Every book is $1 this week, and the library has a reading corner."
      },
      {
        id: "garden",
        title: "Community garden day",
        months: [4, 5, 6, 7, 8, 9, 10],
        setting: "garden",
        cast: ["Sofia", "Gus"],
        blurb: "Neighbors plant, weed and water the garden beds together."
      },
      {
        id: "fair",
        title: "Summer fair",
        months: [6, 7, 8],
        setting: "park",
        cast: ["Andre", "Mei"],
        blurb: "Rides, games and lemonade in the park all weekend."
      },
      {
        id: "snow",
        title: "Snow day",
        months: [1, 2, 12],
        setting: "street",
        cast: ["Kwame", "Lena"],
        blurb: "Snow covers the town. Some places are closed and the bus is slow."
      },
      {
        id: "lights",
        title: "Holiday lights",
        months: [12],
        hour: "evening",
        setting: "street",
        cast: ["Nia", "Gus"],
        blurb: "Lights are up all over town and there's music in the square."
      },
      {
        id: "repair",
        title: "Repair fair",
        months: "all",
        setting: "library",
        cast: ["Kofi", "Robin"],
        blurb: "Bring something broken. Neighbors help you fix it for free."
      },
      {
        id: "movie",
        title: "Movie in the park",
        months: [6, 7, 8, 9],
        hour: "evening",
        setting: "park",
        cast: ["Amina", "Lee"],
        blurb: "A big screen, blankets and popcorn when the sun goes down."
      },
      {
        id: "chili",
        title: "Chili cook-off",
        months: [10, 11],
        setting: "centerhall",
        cast: ["Harjit", "Rosa"],
        blurb: "Ten pots of chili, and everyone gets a vote."
      },
      {
        id: "pets",
        title: "Pet parade",
        months: [4, 5, 9, 10],
        setting: "street",
        cast: ["Bea", "Gus"],
        blurb: "Dogs in hats, a cat in a wagon and one very slow turtle."
      },
      {
        id: "artwalk",
        title: "Art walk",
        months: "all",
        setting: "street",
        cast: ["Ines", "Nia"],
        blurb: "Every shop window has a picture made by someone in town."
      },
      {
        id: "foodtruck",
        title: "Food truck night",
        months: [3, 4, 5, 6, 7, 8, 9, 10, 11],
        setting: "street",
        cast: ["Tomas", "Mei"],
        blurb: "Tacos, noodles and ice cream, all in one parking lot."
      },
      {
        id: "block",
        title: "Block party",
        months: [5, 6, 7, 8, 9],
        setting: "blockparty",
        cast: ["Ray", "Amina"],
        blurb: "The street is closed to cars. There are long tables and music."
      },
      {
        id: "cleanup",
        title: "Town clean-up day",
        months: [3, 4, 5, 10],
        setting: "park",
        cast: ["Walt", "Kwame"],
        blurb: "Gloves, bags and a pizza lunch for everyone who helps."
      }
    ].map(e =>
      Object.freeze({
        ...e,
        /** The stories told at this event so far, from the town's memory. */
        get stories() {
          return told()[e.id] || [];
        }
      })
    )
  );
  /** ISO 8601 week number. */
  function isoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  }
  const inSeason = (event, month) => event.months === "all" || event.months.includes(month);
  /** The event for the week that contains `date`. Seasonal events take turns with the rest. */
  function eventFor(date) {
    const month = date.getMonth() + 1,
      week = isoWeek(date);
    const seasonal = events.filter(e => e.months !== "all" && e.months.length <= 3 && inSeason(e, month));
    if (seasonal.length && week % 2 === 0) return seasonal[(week / 2) % seasonal.length];
    // Events with only some months come first, and the month shifts the turn, so each event comes up every year.
    const pool = events
      .filter(e => inSeason(e, month) && !seasonal.includes(e))
      .sort((a, b) => (a.months === "all") - (b.months === "all"));
    return pool[(week + month) % pool.length];
  }
  /** This week's event and the ones before it, newest first, without repeats. */
  function recent(date, weeks = 8) {
    const out = [];
    // Go back one week at a time, keeping each event once.
    for (let i = 0; i < weeks; i++) {
      const e = eventFor(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 7 * i));
      if (!out.some(x => x.event.id === e.id)) out.push({ event: e, weeksAgo: i });
    }
    return out;
  }
  const find = id => events.find(e => e.id === id) || null;
  return { events, isoWeek, inSeason, eventFor, recent, find };
})();
if (typeof module === "object" && module.exports) module.exports = townEvents;
else globalThis.townEvents = townEvents;
