/**
 * posters.js — Which activities have a poster of their own, and the color of the bar with its name. The picture is
 * src/posters/<name>.svg: one clear thing in a few bold colors, so someone who doesn't read can tell what it is. A page of the menu
 * is "page-" and its id. How to draw one: docs/STYLE_GUIDE.md#posters. To see them all on one sheet: node scripts/posters.js
 */
const posters = (() => {
  "use strict";
  /** Each color of a bar, and the posters that have it. */
  const colors = {
    "#0b5049":
      "benefits dog-walk explore-town health-visits job-shadow lost-keys lost-phone make-story meeting movement my-home page-people place-sounds situations talk-board words work-supports",
    "#1d5a34":
      "adventure-picnic album calm-plan careers find golf join-in let-me-try letters my-garden page-pets recipes stories-money texting town-map travel-training work-hands-on",
    "#4a1f7a":
      "adventure-concert celebrate chores elevator feelings grocery-game haircut interview loud-work meds money2 music page-play stickers stories-phone stories-staff",
    "#123f73":
      "body-map conversations daily-laundry downtown memory money-practice my-choice page-practice paint pet-room practice-phone ride-bus stories-helpers stories-job workday",
    "#5c3a05":
      "adventure-market comic daily-tidy decide health-cards lemonade order-counter out-in-town page-at-work people-feelings pet-school phone-safety skills-tried stories-help stories-work",
    "#6b1a12":
      "application broken-talker cafe-snack chapters cook-along laundromat my-people page-rights pay-checkout photo recreation-center stories-health stories-rights video work-week",
    "#7a2a07":
      "advocacy bowling find-group food-labels garden-beds jigsaw job-tasks my-apartment my-ride page-getting-help pay-basics phone resume stories-home tone",
    "#1f2a75":
      "adventure-library call-work cross-street interview-day music-maker my-door other-helper page-phone route should-answer street-walk washer wind-down",
    "#7a1f3d":
      "event first-shift home-choice interview-ride karaoke pet-play pick-for-me scene-maker social stories-emergency stories-people time together",
    "#0c4a63":
      "ai-partner check-in daily-routine fair-day fishing grocery-trip job-site main-street page-out plan-meeting small-business stories-out",
    "#0e1a45": "art-studio camping power-out share-screen smoke-alarm stories-safe strange-call voting",
    "#3b2166": "page-make staff-lessons",
    "#ffd361": "gallery lend-money",
    "#075763": "pool-day",
    "#0a4742": "page-games",
    "#0e2f52": "page-tales",
    "#0e4470": "fly-kite",
    "#123f2c": "page-money",
    "#14305c": "academy",
    "#38205f": "sort",
    "#4d2a06": "page-find-job",
    "#5a1c3c": "page-hobbies",
    "#5e1f10": "staff-practice",
    "#6b1f3a": "supporter-corner",
    "#6b1f4a": "page-town",
    "#8c1c2b": "page-health",
    "#8f2c17": "page-at-home"
  };
  /** The same the other way round: a poster's name, and the color of its bar. */
  const bars = Object.freeze(
    Object.fromEntries(Object.entries(colors).flatMap(([color, names]) => names.split(" ").map(name => [name, color])))
  );
  /**
   * The same activity under another name: places in Start playing and Explore, the older names in someone's list of recent things,
   * and the title of a window that isn't the name of its tile.
   */
  const also = Object.freeze({
    "A shared comic": "comic",
    "A shared story": "make-story",
    "Another situation": "situations",
    "Ask about this step": "daily-routine",
    "Book a practice ride": "my-ride",
    "Do a part again": "daily-routine",
    "For supporters": "supporter-corner",
    "How do they feel?": "feelings",
    "Interview studio": "interview",
    "Job application (pretend)": "application",
    "Just for today": "daily-routine",
    "Maps (pretend)": "town-map",
    "Money practice": "money-practice",
    "My meeting": "meeting",
    "My own words for this step": "daily-routine",
    "Practice my break signal": "calm-plan",
    "Staff practice": "staff-practice",
    "Supporter view": "supporter-corner",
    "Travel training": "travel-training",
    "Vet visit": "pet-room",
    "Welcome to PracticeWorld": "page-town",
    "What should I bring?": "street-walk",
    "Which part do you want to practice?": "ride-bus",
    "Work and community practice": "stories-work",
    apartment: "my-apartment",
    cafe: "cafe-snack",
    center: "recreation-center",
    day: "daily-routine",
    festival: "event",
    friend: "conversations",
    garden: "garden-beds",
    lane: "bowling",
    lessons: "situations",
    openFeelingsPractice: "feelings",
    openInterviewStudio: "interview",
    openMoneyPractice: "money-practice",
    openMyDay: "daily-routine",
    openMyMeeting: "meeting",
    openSupporterCorner: "supporter-corner",
    openTravelTraining: "travel-training",
    pet: "pet-play",
    pets: "pet-room",
    picnic: "adventure-picnic",
    play: "page-play",
    practice: "page-practice",
    shop: "grocery-game",
    skills: "stories-work",
    snack: "cafe-snack",
    studio: "art-studio",
    surprise: "pick-for-me",
    town: "page-town"
  });
  /** How bright a color is, from 0 to 1, the way WCAG counts it. */
  const light = hex => {
    const [r, g, b] = [1, 3, 5].map(at => {
      const v = parseInt(hex.slice(at, at + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  /** The poster for this name, or null when nobody has drawn one. */
  const find = name => (Object.hasOwn(bars, name) ? name : Object.hasOwn(also, name) ? also[name] : null);
  const has = name => !!find(name);
  /** The bar's color, and white or dark words, whichever is easier to read on it. */
  const bar = name => ({ color: bars[name], words: light(bars[name]) > 0.18 ? "#1b2150" : "#ffffff" });
  return { bars, also, find, has, bar, file: name => "src/posters/" + name + ".svg" };
})();
if (typeof module === "object" && module.exports) module.exports = posters;
