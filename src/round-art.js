/** Original vector scenery. The adjacent native controls carry all instructions. */
const roundArtwork = (() => {
  "use strict";
  const namespace = "http://www.w3.org/2000/svg";
  const templates = new Map();

  /** Build the static backdrop once per visited room, independent of participant data. */
  function backdrop(room) {
    const art = document.createElementNS(namespace, "svg");
    art.setAttribute("viewBox", "0 0 560 196");
    art.setAttribute("aria-hidden", "true");
    art.classList.add("round-art");
    function shape(tag, attributes, fill) {
      const node = document.createElementNS(namespace, tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      node.setAttribute("fill", fill);
      art.append(node);
    }
    const ink = "#233e54", teal = "#16786f", gold = "#ffc567", coral = "#da6543";
    const rect = (x, y, width, height, fill, rx = 5) => shape("rect", {x,y,width,height,rx}, fill);
    const disk = (cx, cy, r, fill) => shape("circle", {cx,cy,r}, fill);
    const wheel = x => {
      disk(x, 158, 22, ink);
      disk(x, 158, 10, "#c1d2dc");
    };
    const parcel = (x, y) => {
      rect(x, y, 64, 42, "#b87038");
      rect(x, y, 64, 36, "#eda753");
      rect(x + 25, y, 14, 20, "#ffdf99", 1);
      rect(x + 6, y + 21, 16, 10, "white", 1);
    };
    rect(0, 0, 560, 196, "#e0f2ed");
    rect(0, 142, 560, 54, "#bf9984");
    for (const x of [38, 384]) {
      rect(x, 12, 134, 95, "white");
      for (const offset of [6, 69]) rect(x + offset, 18, 59, 82, "#8fcee3");
    }
    if (room === "warehouse") {
      for (const x of [32, 302]) rect(x, 9, 12, 169, ink);
      for (const y of [66, 127]) {
        rect(23, y, 300, 10, teal);
        for (const x of [56, 140, 222]) parcel(x, y - 42);
      }
      rect(347, 135, 176, 15, ink);
      for (const x of [372, 497]) disk(x, 160, 11, ink);
      rect(503, 71, 10, 70, coral);
      parcel(408, 93);
      parcel(353, 93);
    } else if (room === "laundry") {
      for (const x of [22, 184]) {
        rect(x, 31, 148, 140, ink, 14);
        rect(x + 5, 36, 138, 130, "white", 10);
        rect(x + 16, 47, 54, 11, teal);
        for (const offset of [102, 121]) disk(x + offset, 52, 7, coral);
        disk(x + 74, 112, 46, ink);
        disk(x + 74, 112, 36, "#7bbacf");
        for (const offset of [55, 73, 92]) disk(x + offset, 123, 12, "#cbebf2");
      }
      for (const y of [74, 90, 106]) rect(394, y, 104, 15, y === 90 ? coral : teal);
      rect(365, 117, 159, 53, gold, 16);
      for (let x = 382; x < 520; x += 22) rect(x, 129, 10, 29, "#995634");
    } else if (room === "housekeeping") {
      rect(27, 69, 104, 107, ink, 13);
      rect(35, 120, 313, 57, ink);
      rect(44, 93, 109, 41, "white", 18);
      rect(48, 120, 306, 35, "#fff4df");
      rect(164, 110, 192, 52, teal, 13);
      rect(180, 110, 26, 52, "#74c7ae");
      rect(386, 110, 122, 64, "#9b6041");
      rect(397, 121, 100, 19, gold);
      disk(447, 130, 4, ink);
      rect(441, 68, 12, 42, ink);
      shape("path", {d:"M422 35h50l18 46h-86Z"}, coral);
    } else if (room === "transportation") {
      rect(0, 0, 560, 143, "#a6dded");
      disk(494, 41, 28, "#ffeeae");
      rect(0, 139, 560, 57, "#637588");
      for (let x = 10; x < 560; x += 99) rect(x, 181, 60, 5, "white");
      rect(29, 26, 377, 131, teal, 24);
      rect(29, 112, 377, 25, gold);
      for (let x = 46; x < 320; x += 68) rect(x, 42, 60, 56, ink);
      rect(323, 44, 63, 113, ink);
      for (const x of [331, 357]) rect(x, 52, 21, 88, "#9ad8eb");
      wheel(101);
      wheel(278);
      rect(458, 56, 9, 112, ink);
      disk(462, 65, 30, coral);
      rect(445, 60, 34, 10, "white");
    } else if (room === "restaurant") {
      for (const x of [60, 410]) {
        rect(x, 61, 78, 110, coral, 20);
        rect(x, 113, 90, 19, ink);
      }
      rect(266, 99, 27, 80, ink);
      rect(206, 169, 148, 12, ink);
      rect(112, 99, 336, 36, "#fff4df", 14);
      for (const x of [175, 376]) {
        rect(x, 88, 34, 12, gold);
        rect(x - 23, 96, 79, 6, teal);
      }
      rect(264, 56, 31, 43, teal);
      for (const x of [258, 280, 302]) disk(x, 47, 14, coral);
    } else {
      rect(10, 109, 540, 67, teal);
      rect(10, 109, 540, 16, ink);
      rect(330, 24, 150, 78, ink);
      rect(340, 34, 130, 55, "#bce8ca");
      rect(370, 95, 70, 17, ink);
      rect(294, 126, 223, 39, gold);
      rect(364, 138, 85, 10, ink);
      for (const x of [66, 112, 156]) {
        rect(x, 61, 6, 26, ink);
        disk(x, 88, 21, coral);
      }
      parcel(201, 67);
    }
    return art;
  }

  return room => {
    if (!templates.has(room)) templates.set(room, backdrop(room));
    return templates.get(room).cloneNode(true);
  };
})();
