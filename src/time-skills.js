/** time-skills.js — Clock and calendar helpers: hand angles, times in words, and when to leave. */
const timeSkills = (() => {
  /** Hand angles in degrees, clockwise from 12. The hour hand moves between numbers. */
  function clockAngles(h, m) {
    const hh = ((h % 12) + 12) % 12;
    return { hour: hh * 30 + m * 0.5, minute: m * 6 };
  }
  const numberWords = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  /** "quarter to four", "half past two", "ten past three", "five o'clock" */
  function toWords(h, m) {
    const hour = x => numberWords[((x % 12) + 12) % 12 || 12];
    if (m === 0) return hour(h) + " o'clock";
    if (m === 15) return "quarter past " + hour(h);
    if (m === 30) return "half past " + hour(h);
    if (m === 45) return "quarter to " + hour(h + 1);
    const small = n => ({ 5: "five", 10: "ten", 20: "twenty", 25: "twenty-five" })[n] || String(n);
    return m < 30 ? small(m) + " past " + hour(h) : small(60 - m) + " to " + hour(h + 1);
  }
  /** A time as a digital clock shows it, such as 9:05. */
  const digital = (h, m) => {
    const hh = ((h % 12) + 12) % 12 || 12;
    return hh + ":" + String(m).padStart(2, "0") + (h < 12 ? " am" : " pm");
  };
  /** When to leave: start time minus travel minutes minus a buffer. Works across noon and midnight. */
  function leaveBy(startH, startM, travel, buffer = 10) {
    let total = startH * 60 + startM - travel - buffer;
    total = ((total % 1440) + 1440) % 1440;
    return { h: Math.floor(total / 60), m: total % 60 };
  }
  return { clockAngles, toWords, digital, leaveBy };
})();
if (typeof module === "object" && module.exports) module.exports = timeSkills;
else globalThis.timeSkills = timeSkills;
