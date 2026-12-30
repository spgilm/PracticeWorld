/**
 * clothes.js — What people wear: tops, pants, shorts, skirts, shoes and socks, and how someone stands when their hands
 * are free. Pure SVG strings in the standing figure's coordinates (240 by 680). ui-character.js puts them on a person,
 * and its list of people says who wears what, so each neighbor can be known by their clothes.
 */
const clothes = (() => {
  "use strict";
  const shade = "#0b1631",
    cream = "#f7efdf";
  const p = (d, c, o) => `<path d="${d}" fill="${c}"${o ? ` opacity="${o}"` : ""}/>`;
  const l = (d, c, w, o) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o ? ` opacity="${o}"` : ""} stroke-linecap="round" stroke-linejoin="round"/>`;
  const o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  /** Draws the same thing on both sides of the body. The middle is at 120. */
  const both = art => art + `<g transform="translate(240 0) scale(-1 1)">${art}</g>`;

  /** How far the body goes to the left at this height, so a stripe or a hem ends at the edge of the shirt. */
  const edge = y => (y < 227 ? 50 + ((y - 139) / 88) * 7 : y < 300 ? 57 - ((y - 227) / 73) * 9 : 48 + ((y - 300) / 19) * 5);
  /** A band around the body, `tall` high, that hangs a little lower in the middle. */
  const band = (y, tall, color, opacity) =>
    p(
      `M${edge(y).toFixed(1)} ${y}Q120 ${y + 10} ${(240 - edge(y)).toFixed(1)} ${y}L${(240 - edge(y + tall)).toFixed(1)} ${y + tall}Q120 ${y + tall + 10} ${edge(y + tall).toFixed(1)} ${y + tall}Z`,
      color,
      opacity
    );
  const buttons = (x, ys, color) => ys.map(y => o(x, y, 3.2, color)).join("");

  /**
   * What makes each top itself, on top of the plain body and its color. `long` is how far a kurta hangs and `floor` how
   * far a sari hangs. Both are shorter on someone who sits.
   */
  const tops = {
    tee: () =>
      l("M87 124Q120 177 153 124", "#102033", 9, ".32").replaceAll("round", "butt") +
      p("M136 185H170V221L153 228L136 221Z", "#071832", ".16") +
      l("M136 189H170", "#fff", 2, ".42"),
    stripes: () =>
      [162, 194, 226, 258, 290].map(y => band(y, 13, cream, ".88")).join("") +
      l("M87 124Q120 177 153 124", "#102033", 9, ".32").replaceAll("round", "butt"),
    polo: () => p("M107 138H133V204Q120 210 107 204Z", shade, ".16") + buttons(120, [168, 190], cream),
    shirt: () =>
      p("M111 136H129V326H111Z", "#fff", ".16") +
      l("M111 150V325M129 150V325", shade, 1.6, ".3") +
      buttons(120, [172, 204, 236, 268, 300], cream) +
      p("M144 182H176V214L160 221L144 214Z", shade, ".15") +
      l("M144 188H176", "#fff", 2, ".45"),
    sweater: () => {
      // A zigzag across the chest, and ribs at the bottom.
      const zigzag = [...Array(9)].map((_, i) => `${i ? "L" : "M"}${58 + i * 15.5} ${i % 2 ? 196 : 180}`).join("");
      return (
        band(170, 38, cream, ".9") +
        l(zigzag, "#33465c", 5) +
        band(296, 23, shade, ".2") +
        l([...Array(12)].map((_, i) => `M${60 + i * 11} 303V320`).join(""), "#fff", 2, ".22")
      );
    },
    cardigan: () =>
      p("M97 118Q101 214 109 327H131Q139 214 143 118Z", cream) +
      l("M96 116Q99 214 108 326M144 116Q141 214 132 326", shade, 9, ".3").replaceAll("round", "butt") +
      buttons(103, [214, 246, 278], cream) +
      both(p("M57 258H93V296H55Z", shade, ".16") + l("M57 260H93", "#fff", 2.5, ".4")),
    vest: () =>
      l([166, 196, 226, 256, 286].map(y => `M${edge(y) + 3} ${y}Q120 ${y + 9} ${237 - edge(y)} ${y}`).join(""), shade, 3.5, ".34") +
      l([171, 201, 231, 261, 291].map(y => `M${edge(y) + 6} ${y}Q84 ${y + 6} 108 ${y + 8}`).join(""), "#fff", 3, ".2") +
      l("M120 142V326", cream, 5) +
      l("M120 146V324", shade, 1.6, ".45") +
      both(l("M63 134Q55 160 57 226", shade, 4, ".26")),
    hoodie: shirt =>
      p("M49 141Q22 89 100 100L120 138L140 100Q218 89 191 141L120 172Z", shirt) +
      p("M51 112L120 161L189 112L121 173ZM81 240H159L180 279V292H60V279Z", "#10203c", ".28") +
      l("M99 151V208M141 151V191M81 242L62 278M160 242L178 278", "#efe9de", 4),
    bomber: () =>
      p("M90 120L105 309H136L150 120Z", "#ece7dc") +
      p("M88 115L99 125L112 316H101ZM152 115L141 125L129 316H140ZM52 296Q113 306 188 296V318H52Z", "#13233c") +
      l("M54 305H186M65 272L86 243M175 272L154 243", "#c7d5db", 3) +
      p("M148 179L173 173V190L160 199L148 192Z", "#f5ba70"),
    denim: shirt =>
      p("M86 122L103 326H137L154 122Z", cream) +
      l("M87 134L103 324M153 134L137 324", shade, 6, ".26") +
      both(
        p("M57 184H89V219L73 227L57 219Z", shade, ".22") +
          l("M57 184L73 195L89 184", "#fff", 2, ".6") +
          p("M95 108L70 143L96 170L111 146Z", shirt) +
          p("M95 108L70 143L96 170L111 146Z", shade, ".2")
      ),
    kurta: (shirt, long) =>
      p(`M56 280H184L198 ${long}Q120 ${long + 14} 42 ${long}Z`, shirt) +
      p(`M160 282H184L198 ${long}L170 ${long + 4}Z`, "#0d2038", ".16") +
      p("M100 116Q120 136 140 116L132 132H108Z", "#fff", ".22") +
      l("M120 132V226", "#f0d48a", 7) +
      '<path d="M120 140V220" stroke="#7a5a1e" stroke-width="3" stroke-dasharray="3 17" stroke-linecap="round"/>' +
      l(`M44 ${long - 8}Q120 ${long + 6} 196 ${long - 8}`, "#f0d48a", 5),
    sari: (shirt, long, floor) =>
      p(`M56 280H184L206 ${floor}Q120 ${floor + 18} 34 ${floor}Z`, shirt) +
      l(`M120 290L98 ${floor + 8}M140 290L128 ${floor + 12}M160 290L158 ${floor + 8}`, "#fff", 4, ".16") +
      p("M60 300L176 118L198 146L186 214L92 330Z", shirt) +
      p("M60 300L176 118L198 146L186 214L92 330Z", shade, ".12") +
      l("M60 300L176 118M92 330L188 208", "#f0d48a", 6) +
      l(`M36 ${floor - 10}Q120 ${floor + 8} 204 ${floor - 10}`, "#f0d48a", 8) +
      l("M56 282H184", "#f0d48a", 5)
  };
  /** What sits around the neck, in front of it. */
  const necks = {
    polo: both(p("M97 110L78 128L99 156L120 140L104 128Z", cream) + l("M78 128L99 156L120 140", shade, 2, ".3")),
    shirt: shirt =>
      both(
        p("M97 108L75 128L97 160L120 140L104 126Z", shirt) +
          p("M97 108L75 128L97 160L120 140L104 126Z", "#fff", ".3") +
          l("M75 128L97 160L120 140", shade, 2, ".35")
      ),
    sweater: shirt => l("M93 118Q120 158 147 118", shirt, 11) + l("M93 118Q120 158 147 118", shade, 11, ".22"),
    vest: shirt =>
      p("M91 106Q120 146 149 106L156 134Q120 166 84 134Z", shirt) +
      p("M91 106Q120 146 149 106L156 134Q120 166 84 134Z", shade, ".2") +
      l("M120 128V146", cream, 5)
  };
  const wristLong = new Set(["shirt", "sweater", "cardigan", "vest", "hoodie", "bomber", "denim", "kurta", "sari"]);
  /** Whether the sleeves go down to the hands. */
  const longSleeves = top => wristLong.has(top);
  /** The color of the sleeves. A vest goes over a light shirt. */
  const sleeve = (top, shirt) => (top === "vest" ? "#dcd6c6" : shirt);
  const known = top => Object.hasOwn(tops, top);
  /** What makes this top itself, drawn on the body before the neck. */
  const top = (kind, shirt, seated) => tops[kind](shirt, seated ? 384 : 432, seated ? 440 : 604);
  /** The collar of this top, drawn after the neck. */
  const neck = (kind, shirt) => (typeof necks[kind] === "function" ? necks[kind](shirt) : necks[kind] || "");

  /** One shoe, for the left foot. */
  const shoe = color =>
    p("M47 603H91L95 651H14Q9 641 20 635L42 622Z", color) +
    p("M81 612L64 636L25 641L14 650H95L91 612Z", "#101c32", ".38") +
    p("M13 646Q57 650 95 644V656Q55 661 13 655Z", "#f4efe6") +
    l("M45 620L61 624M38 625L54 630M31 630L47 635", "#eef3ff", 3).replaceAll("round", "butt");
  /** A bare lower leg with a sock, for shorts and skirts. `color` is the skin tone. */
  const shin = color =>
    p("M62 440H106L101 498Q106 536 94 574L91 612H52L52 574Q43 536 57 498Z", color) +
    p("M92 440H106L101 498Q106 536 94 574L91 612H78L82 574Q92 536 86 498Z", "#401d28", ".18") +
    p("M51 584H93L91 614H50Z", cream);
  /** A prosthetic leg below the knee, on the right side of the picture. */
  const prosthesis = y =>
    p(`M140 ${y}H188L182 ${y + 42}H146Z`, "#5d6875") +
    `<rect x="157" y="${y + 38}" width="13" height="${570 - y}" rx="4" fill="#a9b4bf"/><rect x="157" y="${y + 38}" width="4" height="${570 - y}" fill="#fff" opacity=".35"/>`;
  /**
   * The legs of someone who stands.
   * @param {string} kind "pants", "shorts", "skirt" or "long-skirt".
   * @param {{color:string, skin:string, shoes:string, prosthetic:boolean}} look
   */
  function legs(kind, { color, skin, shoes, prosthetic }) {
    const feet = both(shoe(shoes));
    if (kind === "pants")
      return (
        feet +
        (prosthetic
          ? p("M57 289H183L194 384L189 492Q163 502 136 492L119 375L105 484L98 609L91 621H41L47 490L44 443Z", color) +
            prosthesis(486) +
            l("M47 603H96M80 331L51 356M160 331L187 356", "#fff", 3, ".31").replaceAll("round", "butt")
          : p("M57 289H183L194 384L187 477L199 604L194 621H144L132 491L119 375L105 484L98 609L91 621H41L47 490L44 443Z", color) +
            p(
              "M55 319L49 388L87 334L114 355L74 467L89 459L68 490L86 498L69 600L44 606L41 621H91L98 609L105 484L119 375L132 491L144 621H194L199 604L157 599L147 497L171 490L144 477L152 401L134 342L185 359L184 312Z",
              "#071524",
              ".3"
            ) +
            l("M47 603H96M144 603H198M80 331L51 356M160 331L187 356", "#fff", 3, ".31").replaceAll("round", "butt"))
      );
    // Below shorts or a skirt: one or two bare legs, with socks.
    const bare = prosthetic ? shin(skin) + prosthesis(450) : both(shin(skin));
    if (kind === "shorts")
      return (
        feet +
        bare +
        p("M57 289H183L198 468Q164 482 129 470L119 378L110 470Q76 482 42 468Z", color) +
        p("M57 319L50 400L87 334L112 360L92 474L110 470L119 378L129 470L146 474L136 342L184 359L183 312Z", "#071524", ".26") +
        l("M44 456Q76 469 111 458M129 458Q164 469 196 456M80 331L51 356M160 331L189 356", "#fff", 3, ".32").replaceAll("round", "butt")
      );
    const hem = kind === "skirt" ? 484 : 604,
      wide = kind === "skirt" ? 26 : 30;
    return (
      feet +
      (kind === "skirt" ? bare : "") +
      p(`M57 289H183L${240 - wide} ${hem}Q120 ${hem + 26} ${wide} ${hem}Z`, color) +
      p(
        `M90 330L66 ${hem + 10}L88 ${hem + 13}ZM132 330L118 ${hem + 13}L142 ${hem + 12}ZM168 326L176 ${hem + 9}L${240 - wide} ${hem}L186 320Z`,
        "#071524",
        ".22"
      ) +
      l(`M${wide + 2} ${hem - 11}Q120 ${hem + 14} ${238 - wide} ${hem - 11}`, "#fff", 3, ".34")
    );
  }
  /**
   * The lap and lower legs of someone who sits, seen from the front, with the seat at `y`. Used in a wheelchair and on
   * the seats of trips.
   */
  function lap(kind, { color, skin, shoes }, y = 500) {
    /** A shape written for a seat at 500, moved to this seat. */
    const at = art => (y === 500 ? art : `<g transform="translate(0 ${y - 500})">${art}</g>`);
    const long = kind === "long-skirt",
      skirt = long || kind === "skirt",
      lower = kind === "pants" ? color : skin;
    return at(
      p("M56 566H106L101 628H62ZM134 566H184L178 628H139Z", lower) +
        p("M92 566H106L101 628H90ZM170 566H184L178 628H166Z", "#071524", ".28") +
        (kind === "shorts" || kind === "skirt" ? both(p("M61 612H102L101 628H62Z", cream)) : "") +
        p(
          skirt
            ? `M50 500H190L200 574L${long ? "204 620Q120 634 36 620" : "202 594Q120 610 38 594"}L40 574Z`
            : "M50 500H190L198 572Q120 586 42 572Z",
          color
        ) +
        p("M50 500H190L194 528Q120 540 46 528Z", "#071524", ".28") +
        (skirt ? l(`M88 540L84 ${long ? 622 : 598}M152 540L156 ${long ? 622 : 598}`, "#071524", 5, ".2") : "") +
        `<rect x="54" y="622" width="56" height="18" rx="8" fill="${shoes}"/><rect x="130" y="622" width="56" height="18" rx="8" fill="${shoes}"/>`
    );
  }

  /** Ways to stand when both hands are free. Someone in town has one of their own, so a group isn't a row of copies. */
  const stances = Object.freeze(["pocket", "hip", "together"]);
  /** The left arm with its hand in the front pocket and the thumb out. The pocket is drawn over the hand. */
  const pocket = (hand, sleeve, long, pants) =>
    p("M62 135Q33 140 25 169L6 236Q2 254 18 262Q34 266 42 252L74 166Z", sleeve) +
    p("M5 240Q2 256 12 268L58 336L84 320L46 246L14 226Z", long ? sleeve : hand) +
    (long ? p("M50 324L58 336L84 320L77 308Z", shade, ".25") : "") +
    p("M5 240Q2 256 12 268L58 336L66 331L22 258Z", shade, ".16") +
    p("M56 332L82 316Q98 322 98 338Q96 352 89 349Q86 340 80 336L78 356H60Z", hand) +
    p("M55 340Q71 334 87 340L89 362Q72 372 52 366Z", pants) +
    p("M55 340Q71 334 87 340L89 362Q72 372 52 366Z", shade, ".26") +
    l("M55 341Q71 335 86 341", "#fff", 3, ".4");
  /** The left arm with its hand on the hip. The elbow stays inside the picture, so a portrait doesn't cut it off. */
  const hip = (hand, sleeve, long) =>
    p("M62 135Q34 140 26 168L5 214Q0 232 14 240Q28 246 40 232L76 174Z", sleeve) +
    p("M3 220Q0 238 14 246L50 286L70 266L38 222Q12 206 3 220Z", long ? sleeve : hand) +
    p("M46 268Q62 252 80 262Q92 272 86 288Q78 302 62 298Q50 294 44 282Z", hand) +
    p("M5 214Q0 232 14 240Q28 246 40 232L28 218Z", shade, ".16") +
    l("M60 272Q72 276 80 286M56 280Q66 286 72 294", shade, 2.5, ".22");
  /** Both arms bent, with one hand resting in the other in front. `arm` draws one of them (character-props.js). */
  const together = (arm, hand) =>
    both(arm) +
    p("M90 232Q106 222 122 229Q140 222 152 234Q158 248 146 257Q132 266 118 261Q100 265 91 255Q83 243 90 232Z", hand) +
    p("M120 230Q140 222 152 234Q158 248 146 257Q132 266 118 261Q128 246 120 230Z", shade, ".13") +
    l("M104 238Q116 238 124 243M102 246Q114 247 123 251M105 254Q114 256 121 257", shade, 2.2, ".25");
  /**
   * How someone in town stands when they have nothing to do with their hands.
   * @param {string} kind One of `stances`.
   * @param {{hand:string, sleeve:string, long:boolean, color:string, arm:string}} look Colors, the sleeve, and a bent arm.
   */
  const stand = (kind, look) =>
    kind === "pocket"
      ? pocket(look.hand, look.sleeve, look.long, look.color)
      : kind === "hip"
        ? hip(look.hand, look.sleeve, look.long)
        : together(look.arm, look.hand);

  return { tops, stances, known, longSleeves, sleeve, top, neck, legs, lap, stand };
})();
if (typeof module === "object" && module.exports) module.exports = clothes;
