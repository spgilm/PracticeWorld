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
      '<path d="M35 22L49 14H71L85 22 105 39 89 57 80 48V103H40V48L31 57 15 39Z" fill="#527d99" stroke="#284b60" stroke-width="3"/><path d="M49 14Q60 38 71 14" fill="none" stroke="#e4eff2" stroke-width="5"/>',
    socks:
      '<path d="M25 19H50V66L67 83Q69 101 45 103L18 84Q12 78 25 64Z" fill="#e4bd71" stroke="#876735" stroke-width="3"/><path d="M63 15H88V61L105 78Q107 96 83 98L56 79Q50 73 63 59Z" fill="#a8c8c1" stroke="#507970" stroke-width="3"/>',
    book: '<rect x="22" y="16" width="77" height="91" rx="5" fill="#905c6b" stroke="#62404a" stroke-width="3"/><rect x="28" y="20" width="8" height="83" fill="#e7c3bb"/><path d="M43 39H86M43 52H78" stroke="#fff0d9" stroke-width="5"/>',
    cup: '<path d="M28 34H84L78 100H39Z" fill="#94c0c4" stroke="#426d75" stroke-width="4"/><path d="M85 43Q110 40 107 65T82 81" fill="none" stroke="#426d75" stroke-width="8"/><ellipse cx="56" cy="34" rx="28" ry="8" fill="#d4edeb"/>',
    apple:
      '<path d="M60 40Q25 12 18 58Q15 105 53 104L60 99 67 104Q105 105 102 58Q95 12 60 40" fill="#c75749" stroke="#89352d" stroke-width="3"/><path d="M60 42L65 18" stroke="#694a30" stroke-width="6"/><path d="M64 27Q75 9 92 17Q81 36 64 27" fill="#56875c"/>',
    bread:
      '<path d="M27 49Q5 20 30 13Q60 -1 90 13Q115 20 93 49V103H27Z" fill="#bd8547" stroke="#85592f" stroke-width="3"/><path d="M34 48Q17 26 36 21Q60 10 84 21Q103 26 86 48V95H34Z" fill="#f4deb0"/>',
    milk: '<path d="M29 42L45 17H80L96 42V105H29Z" fill="#f8f5df" stroke="#63849b" stroke-width="3"/><path d="M29 42H96L80 17H45Z" fill="#9bc6e3"/><rect x="29" y="65" width="67" height="27" fill="#527eaa"/><path d="M60 72Q41 89 60 91Q79 89 60 72" fill="white"/>',
    town: '<rect x="14" y="48" width="42" height="56" fill="#d9a76c"/><rect x="64" y="37" width="43" height="67" fill="#91b5c3"/><path d="M8 49L35 23 62 49M59 38L86 13 113 38" fill="#95635c"/><path d="M30 104V81H43V104M80 104V74H95V104" fill="#775a42"/>',
    library:
      '<path d="M12 39L60 12 108 39Z" fill="#829c91"/><rect x="20" y="40" width="80" height="61" fill="#e8ddc1"/><path d="M31 44V96M49 44V96M71 44V96M89 44V96" stroke="#84978a" stroke-width="8"/><rect x="12" y="101" width="96" height="8" fill="#829c91"/>',
    house:
      '<path d="M12 54L60 12 108 54" fill="#a96354"/><rect x="23" y="51" width="74" height="55" fill="#f0d2a2"/><rect x="48" y="68" width="25" height="38" fill="#8f6b4b"/><rect x="29" y="61" width="15" height="17" fill="#8db6bf"/>',
    brush:
      '<path d="M23 94L79 38" stroke="#57948b" stroke-width="14" stroke-linecap="round"/><rect x="68" y="18" width="34" height="24" rx="8" fill="#57948b"/><path d="M73 19V9M82 19V9M91 19V9M99 19V9" stroke="#b3d5dd" stroke-width="5"/>',
    bag: '<path d="M42 30V19Q60 5 78 19V30" fill="none" stroke="#536a83" stroke-width="7"/><rect x="22" y="29" width="76" height="79" rx="18" fill="#6c8ead" stroke="#3f5974" stroke-width="3"/><rect x="35" y="66" width="50" height="30" rx="9" fill="#a6bfd1"/><path d="M39 72H81" stroke="#3f5974" stroke-width="3"/>',
    washer:
      '<rect x="15" y="12" width="90" height="99" rx="8" fill="#e0e9e8" stroke="#6b8c8c" stroke-width="3"/><rect x="18" y="16" width="84" height="22" fill="#a6c0bd"/><circle cx="87" cy="27" r="5" fill="#446e68"/><circle cx="60" cy="72" r="29" fill="#729da8" stroke="#4b6d75" stroke-width="6"/><path d="M39 76Q52 63 82 76" stroke="#c1e4e9" stroke-width="7" fill="none"/>',
    shelf:
      '<rect x="19" y="13" width="82" height="98" rx="3" fill="#bd956e" stroke="#765b42" stroke-width="4"/><path d="M21 47H99M21 79H99" stroke="#765b42" stroke-width="6"/><rect x="31" y="22" width="12" height="23" fill="#9d6475"/><rect x="46" y="19" width="12" height="26" fill="#6e98a2"/>',
    basket:
      '<path d="M16 47H104L92 104H28Z" fill="#ca9e63" stroke="#805d37" stroke-width="4"/><path d="M40 48V32Q60 11 80 32V48M35 58L43 95M52 58L55 95M68 58L65 95M85 58L77 95" fill="none" stroke="#805d37" stroke-width="4"/>',
    bus: '<rect x="10" y="25" width="100" height="68" rx="12" fill="#d5b356" stroke="#8a743b" stroke-width="3"/><rect x="18" y="34" width="84" height="27" rx="3" fill="#a9d0dc"/><path d="M43 34V61M70 34V61" stroke="#557c88" stroke-width="4"/><circle cx="32" cy="94" r="11" fill="#37474c"/><circle cx="90" cy="94" r="11" fill="#37474c"/>',
    sink: '<rect x="12" y="49" width="96" height="43" rx="12" fill="#b6d0d3" stroke="#6b929a" stroke-width="4"/><ellipse cx="60" cy="63" rx="30" ry="11" fill="#779fa8"/><path d="M60 49V25Q60 12 77 12H84V36" fill="none" stroke="#6b929a" stroke-width="8"/><path d="M84 42V54" stroke="#6db7d7" stroke-width="5"/>',
    cheese:
      '<path d="M15 70L85 21 109 48V101H15Z" fill="#e7bd58" stroke="#a78034" stroke-width="3"/><circle cx="48" cy="82" r="7" fill="#b99441"/><circle cx="86" cy="66" r="8" fill="#b99441"/>',
    lettuce:
      '<path d="M60 105Q12 96 19 61Q-1 35 34 30Q41 2 67 22Q101 9 100 43Q123 61 98 82Q89 105 60 105" fill="#82ad68" stroke="#4d7b47" stroke-width="3"/><path d="M60 102V36M60 71L35 52M60 80L87 57" stroke="#4d7b47" stroke-width="4"/>',
    banana: '<path d="M20 24Q17 80 86 73L100 57Q105 94 68 105Q12 111 11 46Z" fill="#e9c65b" stroke="#987c35" stroke-width="4"/>',
    berries:
      '<g fill="#6777a4" stroke="#48577f" stroke-width="3"><circle cx="39" cy="45" r="21"/><circle cx="81" cy="43" r="21"/><circle cx="60" cy="79" r="25"/></g>',
    plate:
      '<ellipse cx="60" cy="65" rx="52" ry="39" fill="#fff" stroke="#8da7a0" stroke-width="4"/><ellipse cx="60" cy="65" rx="38" ry="25" fill="#e8f0ed"/>',
    sandwich:
      '<ellipse cx="60" cy="88" rx="54" ry="20" fill="#fff" stroke="#8da7a0" stroke-width="4"/><ellipse cx="60" cy="86" rx="38" ry="11" fill="#e8f0ed"/><path d="M24 78Q24 70 32 70H88Q96 70 96 78Z" fill="#e9c58e" stroke="#a8763f" stroke-width="3"/><rect x="24" y="62" width="72" height="8" rx="3" fill="#d9574a"/><path d="M20 62H100L92 54H28Z" fill="#e7bd58"/><path d="M20 54Q28 46 36 54Q44 46 52 54Q60 46 68 54Q76 46 84 54Q92 46 100 54" fill="none" stroke="#5f9a4f" stroke-width="6" stroke-linecap="round"/><path d="M24 50Q24 20 60 20Q96 20 96 50Z" fill="#e9c58e" stroke="#a8763f" stroke-width="3"/><path d="M40 32Q46 28 50 33M66 30Q72 27 76 32" stroke="#a8763f" stroke-width="3" fill="none" stroke-linecap="round"/>',
    fruitbowl:
      '<path d="M10 58H110Q106 104 60 106Q14 104 10 58Z" fill="#5b8fb0" stroke="#3d6a87" stroke-width="4"/><ellipse cx="60" cy="58" rx="50" ry="10" fill="#3d6a87"/><path d="M22 52Q30 22 62 30" fill="none" stroke="#e9c65b" stroke-width="12" stroke-linecap="round"/><circle cx="78" cy="38" r="13" fill="#c75749" stroke="#89352d" stroke-width="3"/><circle cx="46" cy="46" r="8" fill="#6777a4"/><circle cx="60" cy="48" r="8" fill="#6777a4"/><circle cx="96" cy="48" r="7" fill="#6777a4"/><path d="M84 24L88 14" stroke="#56875c" stroke-width="4" stroke-linecap="round"/>',
    cerealbowl:
      '<path d="M10 58H110Q106 104 60 106Q14 104 10 58Z" fill="#5b8fb0" stroke="#3d6a87" stroke-width="4"/><ellipse cx="60" cy="58" rx="50" ry="10" fill="#3d6a87"/><ellipse cx="60" cy="56" rx="46" ry="8" fill="#f8f5df"/><g fill="none" stroke="#d99a3a" stroke-width="5"><circle cx="34" cy="52" r="5"/><circle cx="52" cy="48" r="5"/><circle cx="70" cy="52" r="5"/><circle cx="86" cy="49" r="5"/><circle cx="60" cy="56" r="5"/><circle cx="42" cy="58" r="4"/></g><path d="M84 44L108 12" stroke="#9aa6ad" stroke-width="7" stroke-linecap="round"/><ellipse cx="82" cy="48" rx="9" ry="6" fill="#9aa6ad"/>'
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
