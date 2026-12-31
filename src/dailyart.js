/**
 * dailyart.js — Original scene illustrations for daily living activities. Rendering is a projection of the domain state, not an alternate simulation.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Original SVG illustrations for daily-life activities; decorative artwork must not replace accessible control names.
  const ns = "http://www.w3.org/2000/svg";
  const drawings = {
    shirt:
      '<path d="M35 22L49 14H71L85 22 105 39 89 57 80 48V103H40V48L31 57 15 39Z" fill="#3b7fa8" stroke="#394176" stroke-width="3"/><path d="M49 14Q60 38 71 14" fill="none" stroke="#cef4ff" stroke-width="5"/>',
    socks:
      '<path d="M25 19H50V66L67 83Q69 101 45 103L18 84Q12 78 25 64Z" fill="#f6b718" stroke="#906308" stroke-width="3"/><path d="M63 15H88V61L105 78Q107 96 83 98L56 79Q50 73 63 59Z" fill="#92cec2" stroke="#3c7d70" stroke-width="3"/>',
    book: '<rect x="22" y="16" width="77" height="91" rx="5" fill="#9d526a" stroke="#6b3a49" stroke-width="3"/><rect x="28" y="20" width="8" height="83" fill="#f9bbae"/><path d="M43 39H86M43 52H78" stroke="#fff0da" stroke-width="5"/>',
    cup: '<path d="M28 34H84L78 100H39Z" fill="#4fcbd6" stroke="#0b7280" stroke-width="4"/><path d="M85 43Q110 40 107 65T82 81" fill="none" stroke="#0b7280" stroke-width="8"/><ellipse cx="56" cy="34" rx="28" ry="8" fill="#c1f2ef"/>',
    apple:
      '<path d="M60 40Q25 12 18 58Q15 105 53 104L60 99 67 104Q105 105 102 58Q95 12 60 40" fill="#dd3c2e" stroke="#9c1513" stroke-width="3"/><path d="M60 42L65 18" stroke="#694a30" stroke-width="6"/><path d="M64 27Q75 9 92 17Q81 36 64 27" fill="#408c4d"/>',
    bread:
      '<path d="M27 49Q5 20 30 13Q60 -1 90 13Q115 20 93 49V103H27Z" fill="#cc7e05" stroke="#915303" stroke-width="3"/><path d="M34 48Q17 26 36 21Q60 10 84 21Q103 26 86 48V95H34Z" fill="#fedc94"/>',
    milk: '<path d="M29 42L45 17H80L96 42V105H29Z" fill="#fcf6cc" stroke="#2b88bd" stroke-width="3"/><path d="M29 42H96L80 17H45Z" fill="#7ec9f9"/><rect x="29" y="65" width="67" height="27" fill="#397ebf"/><path d="M60 72Q41 89 60 91Q79 89 60 72" fill="white"/>',
    town: '<rect x="14" y="48" width="42" height="56" fill="#d9a76c"/><rect x="64" y="37" width="43" height="67" fill="#5bbdde"/><path d="M8 49L35 23 62 49M59 38L86 13 113 38" fill="#a35b52"/><path d="M30 104V81H43V104M80 104V74H95V104" fill="#805631"/>',
    library:
      '<path d="M12 39L60 12 108 39Z" fill="#70a18e"/><rect x="20" y="40" width="80" height="61" fill="#f0dcaa"/><path d="M31 44V96M49 44V96M71 44V96M89 44V96" stroke="#779c84" stroke-width="8"/><rect x="12" y="101" width="96" height="8" fill="#70a18e"/>',
    house:
      '<path d="M12 54L60 12 108 54" fill="#bb5541"/><rect x="23" y="51" width="74" height="55" fill="#f0d2a2"/><rect x="48" y="68" width="25" height="38" fill="#9a6634"/><rect x="29" y="61" width="15" height="17" fill="#4cbfd6"/>',
    brush:
      '<path d="M23 94L79 38" stroke="#169b8e" stroke-width="14" stroke-linecap="round"/><rect x="68" y="18" width="34" height="24" rx="8" fill="#169b8e"/><path d="M73 19V9M82 19V9M91 19V9M99 19V9" stroke="#83def2" stroke-width="5"/>',
    bag: '<path d="M42 30V19Q60 5 78 19V30" fill="none" stroke="#306aa5" stroke-width="7"/><rect x="22" y="29" width="76" height="79" rx="18" fill="#548fc3" stroke="#0a5998" stroke-width="3"/><rect x="35" y="66" width="50" height="30" rx="9" fill="#83c4f0"/><path d="M39 72H81" stroke="#0a5998" stroke-width="3"/>',
    washer:
      '<rect x="15" y="12" width="90" height="99" rx="8" fill="#e0e9e8" stroke="#519192" stroke-width="3"/><rect x="18" y="16" width="84" height="22" fill="#93c5c0"/><circle cx="87" cy="27" r="5" fill="#2e726a"/><circle cx="60" cy="72" r="29" fill="#1ba6c1" stroke="#007386" stroke-width="6"/><path d="M39 76Q52 63 82 76" stroke="#90eefb" stroke-width="7" fill="none"/>',
    shelf:
      '<rect x="19" y="13" width="82" height="98" rx="3" fill="#bd956e" stroke="#7f5831" stroke-width="4"/><path d="M21 47H99M21 79H99" stroke="#7f5831" stroke-width="6"/><rect x="31" y="22" width="12" height="23" fill="#ab5974"/><rect x="46" y="19" width="12" height="26" fill="#15a1b9"/>',
    basket:
      '<path d="M16 47H104L92 104H28Z" fill="#dd9720" stroke="#8b5816" stroke-width="4"/><path d="M40 48V32Q60 11 80 32V48M35 58L43 95M52 58L55 95M68 58L65 95M85 58L77 95" fill="none" stroke="#8b5816" stroke-width="4"/>',
    bus: '<rect x="10" y="25" width="100" height="68" rx="12" fill="#deb012" stroke="#92720d" stroke-width="3"/><rect x="18" y="34" width="84" height="27" rx="3" fill="#71d9f6"/><path d="M43 34V61M70 34V61" stroke="#02829d" stroke-width="4"/><circle cx="32" cy="94" r="11" fill="#304850"/><circle cx="90" cy="94" r="11" fill="#304850"/>',
    sink: '<rect x="12" y="49" width="96" height="43" rx="12" fill="#8fd9e1" stroke="#1d9baf" stroke-width="4"/><ellipse cx="60" cy="63" rx="30" ry="11" fill="#2fa8be"/><path d="M60 49V25Q60 12 77 12H84V36" fill="none" stroke="#1d9baf" stroke-width="8"/><path d="M84 42V54" stroke="#22bcf0" stroke-width="5"/>',
    cheese:
      '<path d="M15 70L85 21 109 48V101H15Z" fill="#f0ba1f" stroke="#ae7d03" stroke-width="3"/><circle cx="48" cy="82" r="7" fill="#c19102"/><circle cx="86" cy="66" r="8" fill="#c19102"/>',
    lettuce:
      '<path d="M60 105Q12 96 19 61Q-1 35 34 30Q41 2 67 22Q101 9 100 43Q123 61 98 82Q89 105 60 105" fill="#70b43d" stroke="#398030" stroke-width="3"/><path d="M60 102V36M60 71L35 52M60 80L87 57" stroke="#398030" stroke-width="4"/>',
    banana: '<path d="M20 24Q17 80 86 73L100 57Q105 94 68 105Q12 111 11 46Z" fill="#f2c409" stroke="#9e7a11" stroke-width="4"/>',
    berries:
      '<g fill="#5f75b7" stroke="#415590" stroke-width="3"><circle cx="39" cy="45" r="21"/><circle cx="81" cy="43" r="21"/><circle cx="60" cy="79" r="25"/></g>',
    plate:
      '<ellipse cx="60" cy="65" rx="52" ry="39" fill="#fff" stroke="#7aaca0" stroke-width="4"/><ellipse cx="60" cy="65" rx="38" ry="25" fill="#e8f0ed"/>',
    sandwich:
      '<ellipse cx="60" cy="88" rx="54" ry="20" fill="#fff" stroke="#7aaca0" stroke-width="4"/><ellipse cx="60" cy="86" rx="38" ry="11" fill="#e8f0ed"/><path d="M24 78Q24 70 32 70H88Q96 70 96 78Z" fill="#fac060" stroke="#b66f04" stroke-width="3"/><rect x="24" y="62" width="72" height="8" rx="3" fill="#e7453a"/><path d="M20 62H100L92 54H28Z" fill="#f0ba1f"/><path d="M20 54Q28 46 36 54Q44 46 52 54Q60 46 68 54Q76 46 84 54Q92 46 100 54" fill="none" stroke="#3da215" stroke-width="6" stroke-linecap="round"/><path d="M24 50Q24 20 60 20Q96 20 96 50Z" fill="#fac060" stroke="#b66f04" stroke-width="3"/><path d="M40 32Q46 28 50 33M66 30Q72 27 76 32" stroke="#b66f04" stroke-width="3" fill="none" stroke-linecap="round"/>',
    fruitbowl:
      '<path d="M10 58H110Q106 104 60 106Q14 104 10 58Z" fill="#2e92c8" stroke="#1f6b96" stroke-width="4"/><ellipse cx="60" cy="58" rx="50" ry="10" fill="#1f6b96"/><path d="M22 52Q30 22 62 30" fill="none" stroke="#f2c409" stroke-width="12" stroke-linecap="round"/><circle cx="78" cy="38" r="13" fill="#dd3c2e" stroke="#9c1513" stroke-width="3"/><circle cx="46" cy="46" r="8" fill="#5f75b7"/><circle cx="60" cy="48" r="8" fill="#5f75b7"/><circle cx="96" cy="48" r="7" fill="#5f75b7"/><path d="M84 24L88 14" stroke="#408c4d" stroke-width="4" stroke-linecap="round"/>',
    cerealbowl:
      '<path d="M10 58H110Q106 104 60 106Q14 104 10 58Z" fill="#2e92c8" stroke="#1f6b96" stroke-width="4"/><ellipse cx="60" cy="58" rx="50" ry="10" fill="#1f6b96"/><ellipse cx="60" cy="56" rx="46" ry="8" fill="#fcf6cc"/><g fill="none" stroke="#df9717" stroke-width="5"><circle cx="34" cy="52" r="5"/><circle cx="52" cy="48" r="5"/><circle cx="70" cy="52" r="5"/><circle cx="86" cy="49" r="5"/><circle cx="60" cy="56" r="5"/><circle cx="42" cy="58" r="4"/></g><path d="M84 44L108 12" stroke="#84aac0" stroke-width="7" stroke-linecap="round"/><ellipse cx="82" cy="48" rx="9" ry="6" fill="#84aac0"/>'
  };
  /** The drawing for an activity as an SVG. Unknown drawings throw. */
  function art(id) {
    if (!Object.hasOwn(drawings, id)) throw Error("Unknown artwork");
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("daily-art");
    svg.innerHTML = drawings[id];
    return svg;
  }
  const api = { art, ids: Object.keys(drawings) };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.dailyArt = api;
})();
