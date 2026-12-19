/**
 * ui-character.js — Shared character illustrations, appearance projection and communication repair controls. Player appearance is sanitized; other characters retain authored identities.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Shared native controls; replay does not submit or clear a draft.
/**
 * @param {function} send Submit an explicitly chosen authored repair phrase.
 * @param {function} replay Replay the current authored reply without submitting.
 * @returns {HTMLElement} Accessible group of optional repair controls.
 */
function characterRepairControls(send, replay) {
  const group = el("div", undefined, "actions character-repair");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Communication repair controls");
  const repeat = button("Hear that again slowly", replay);
  repeat.dataset.explicitAudio = "true";
  group.append(repeat, button("Ask for another explanation", () => send("Can you explain another way?")),
    button("Correct a misunderstanding", () => send("That's not what I meant")),
    button("Stop this conversation", () => send("I would like to stop")));
  return group;
}

// Original vector artwork is deliberately local, responsive and independent of speech availability.
const avatarPalettes = Object.freeze({
  Jordan: ["#b77e59","#342c29","#397e78","#344b5a","waves"],
  Sam: ["#e2b18d","#815c43","#776aab","#414b5f","bob"],
  Alex: ["#986244","#292728","#456fa5","#32425c","short"],
  Morgan: ["#d4a17d","#51332b","#b56d49","#454b58","curls"],
  Casey: ["#edc19e","#8c6749","#58916f","#344c50","sweep"],
  Riley: ["#b57c61","#332c39","#97638e","#38475d","cap"],
  Player: ["#dca878","#47352b","#286c62","#344b5a","short"]
});
const outfitColors = Object.freeze({teal:"#286c62",blue:"#385a93",plum:"#85476d",gold:"#94601e"});

/**
 * Draw a full-body character from a finite authored palette.
 * @param {string} name Authored character identity.
 * @param {string} pose Authored display pose, not an inferred emotion.
 * @param {string} outfit Optional participant avatar outfit ID.
 * @returns {SVGElement} Decorative original artwork, with a speech-driven mouth.
 */
function characterIllustration(name, pose = "listening", outfit, draft) {
  const key = Object.hasOwn(avatarPalettes,name) ? name : "Jordan";
  let [skin,hair,defaultShirt,trousers,style] = avatarPalettes[key];
  const profile=key==="Player"?avatarKit.sanitize(draft||globalThis.practiceAvatarProfile):null;
  if(profile){trousers=avatarKit.color(profile,"pants");skin=avatarKit.color(profile,"skin");hair=avatarKit.color(profile,"hair");style=profile.style;}
  const eyes=profile?avatarKit.color(profile,"eyes"):"#302b28";
  const shirt = key === "Player" && Object.hasOwn(outfitColors,profile?.outfit||outfit) ? outfitColors[profile?.outfit||outfit] : defaultShirt;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 240 680");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("character-illustration");
  svg.dataset.character = key;
  if(profile){for(const [k,v] of Object.entries(profile))svg.dataset["appearance"+k[0].toUpperCase()+k.slice(1)]=v;}
  svg.dataset.pose = ["speaking","listening","thinking","waiting"].includes(pose) ? pose : "listening";
  svg.dataset.speaking = "false";
  // All SVG markup is authored; only finite palette values enter attribute strings.
  const hairShapes = {
    waves:'<path d="M69 87Q48 43 76 28Q96 8 122 25Q148 8 168 32Q187 53 169 87L158 70Q142 72 124 49Q104 77 75 78Z"/>',
    bob:'<path d="M68 99V59Q68 22 120 22Q171 22 173 63V104L155 118L157 70Q128 65 112 45Q93 66 82 73L84 116Z"/>',
    short:'<path d="M77 81L70 54Q67 39 81 32L76 23L98 25Q138 4 160 34L170 31L165 48L168 59L161 80L152 57L139 45Q122 59 90 55Z"/>',
    curls:'<path d="M69 80Q49 58 65 43Q62 23 82 25Q92 8 112 20Q130 9 142 24Q164 14 174 39Q191 53 169 81L154 64Q130 78 111 51Q93 69 79 75Z"/>',
    sweep:'<path d="M69 78Q63 24 115 20Q169 16 174 66L162 83Q153 53 135 45Q101 70 77 69Z"/>',
    long:'<path d="M66 111V57Q67 20 120 20Q174 20 175 58V141L153 135L158 71Q125 66 109 43Q90 66 82 71L86 135L66 141Z"/>',
    braids:'<path d="M70 80Q58 22 120 22Q179 22 170 80L153 62Q120 65 102 45L84 69Z"/><path d="M74 80Q55 88 70 102Q54 112 70 124Q57 136 72 148L83 143Q93 130 81 120Q94 107 82 98Q92 87 81 79Z M159 79Q148 87 160 98Q148 108 160 120Q148 132 159 145L170 148Q185 134 172 123Q186 111 173 101Q187 88 169 80Z"/>',
    fade:'<path d="M70 81Q57 14 120 16Q183 14 170 81L160 67L155 51Q120 45 85 51L80 67Z"/><path d="M77 59L86 54M76 64L84 60" stroke="#fff" opacity=".5" stroke-width="2"/>',
    bun:'<ellipse cx="120" cy="20" rx="28" ry="19"/><path d="M70 85Q49 19 120 20Q190 20 170 85L155 61Q127 57 112 37Q103 55 85 60Z"/><path d="M98 24Q120 15 142 24" stroke="#86e2d0" stroke-width="4" fill="none"/>',
    coils:'<path d="M69 83Q42 72 53 49Q42 27 68 23Q72 3 95 12Q108 -4 126 10Q145 -2 156 17Q181 8 182 35Q204 49 171 86L158 64Q147 67 139 56Q122 68 110 56Q93 67 82 61Z"/>',
    fringe:'<path d="M68 79Q55 52 68 37L61 31L88 26L81 17L110 20L122 9L154 20L148 13Q190 29 170 81L158 55L146 65L145 52L115 67L120 54L92 65L94 54L82 65Z"/>',
    bald:"",
    cap:'<path d="M65 61Q65 26 120 23Q173 25 174 63H65Z"/><path d="M66 61H187Q190 67 176 71H69Z"/>'
  };
  const top=profile?.top || ({Sam:"bomber",Morgan:"denim",Riley:"hoodie",Alex:"denim"})[key] || "tee";
  const shoes=profile ? avatarKit.color(profile,"shoes") : "#253448";
  const accessory=profile?.accessory;
  if(accessory && accessory!=="none")svg.dataset.accessory=accessory;
  // Draw paired limbs in local coordinates so the sleeve follows the speaking hand.
  function arm(right){
    return `<g transform="${right?"translate(240 0) scale(-1 1)":"translate(0 0)"}">
      <g class="${right?"avatar-gesture":"resting-arm"}">
       <path fill="${skin}" d="M46 169L24 222Q15 243 17 264L21 337Q12 370 28 388Q38 397 41 383L38 360Q48 375 48 363L41 333L49 253L68 184Z"/>
       <path fill="#401d28" opacity=".18" d="M44 207L25 254L30 329L23 354L33 390L40 385L38 359L41 333L49 253L65 199Z"/>
       <path fill="${shirt}" d="M62 135Q33 140 27 169L15 211${top==="tee"?"L58 224":"L10 262L13 314L18 332L45 331L52 312L59 233"}L74 166Z"/>
       <path fill="#081d34" opacity=".28" d="${top==="tee"?"M17 206L59 218L58 224L15 211Z":"M57 194L34 247L48 240L23 270L39 264L28 303L14 310L18 332L45 331L52 312L59 233Z"}"/>
       ${top==="tee"?"":'<path d="M16 316L46 315M18 328L45 327M20 233L38 242" stroke="#fff" opacity=".26" stroke-width="3"/>'}
      </g></g>`;
  }
  function shoe(right){
    return `<g transform="${right?"translate(240 0) scale(-1 1)":"translate(0 0)"}">
      <path fill="${shoes}" d="M47 603H91L95 651H14Q9 641 20 635L42 622Z"/>
      <path fill="#101c32" opacity=".38" d="M81 612L64 636L25 641L14 650H95L91 612Z"/>
      <path fill="#f4efe6" d="M13 646Q57 650 95 644V656Q55 661 13 655Z"/>
      <path d="M45 620L61 624M38 625L54 630M31 630L47 635" stroke="#eef3ff" stroke-width="3"/>
    </g>`;
  }
  const layers={
    tee:'<path d="M87 124Q120 177 153 124" fill="none" stroke="#102033" opacity=".32" stroke-width="9"/><path d="M136 185H170V221L153 228L136 221Z" fill="#071832" opacity=".16"/><path d="M136 189H170" stroke="#fff" opacity=".42" stroke-width="2"/>',
    hoodie:`<path fill="${shirt}" d="M49 141Q22 89 100 100L120 138L140 100Q218 89 191 141L120 172Z"/>
      <path fill="#10203c" opacity=".28" d="M51 112L120 161L189 112L121 173ZM81 240H159L180 279V292H60V279Z"/>
      <path d="M99 151V208M141 151V191M81 242L62 278M160 242L178 278" fill="none" stroke="#efe9de" stroke-width="4" stroke-linecap="round"/>`,
    bomber:'<path fill="#ece7dc" d="M90 120L105 309H136L150 120Z"/><path fill="#13233c" d="M88 115L99 125L112 316H101ZM152 115L141 125L129 316H140ZM52 296Q113 306 188 296V318H52Z"/><path stroke="#c7d5db" stroke-width="3" d="M54 305H186M65 272L86 243M175 272L154 243"/><path fill="#f5ba70" d="M148 179L173 173V190L160 199L148 192Z"/>',
    denim:'<path fill="#fdf5e4" d="M78 127L99 318H141L162 127Z"/><path fill="#0d2038" opacity=".46" d="M94 108L67 145L97 171L109 145ZM146 108L173 145L143 171L131 145ZM55 185H88V220L71 227L55 220ZM152 185H185V220L168 227L152 220Z"/><path d="M54 185L71 196L89 185M151 185L168 196L186 185" stroke="#fff" stroke-width="2" opacity=".62" fill="none"/>'
  };
  const body=`<ellipse cx="120" cy="654" rx="118" ry="15" fill="#102338" opacity=".24"/>
    ${shoe(false)}${shoe(true)}
    <path fill="${trousers}" d="M57 289H183L194 384L187 477L199 604L194 621H144L132 491L119 375L105 484L98 609L91 621H41L47 490L44 443Z"/>
    <path fill="#071524" opacity=".3" d="M51 319L47 388L87 334L114 355L74 467L89 459L68 490L86 498L69 600L44 606L41 621H91L98 609L105 484L119 375L132 491L144 621H194L199 604L157 599L147 497L171 490L144 477L152 401L134 342L185 359L184 312Z"/>
    <path d="M47 603H96M144 603H198M80 331L51 356M160 331L187 356" stroke="#fff" stroke-width="3" opacity=".31"/>
    ${arm(false)}${arm(true)}
    <path fill="${shirt}" d="M95 117L50 139L57 227L48 300L53 319Q120 332 187 319L192 300L183 227L190 139L145 117Z"/>
    <path fill="#0b1631" opacity=".23" d="M50 139L68 211L62 274L84 265L58 294L102 303L56 306L53 319L48 300L57 227ZM190 139L167 225L179 273L145 259L190 299L183 227Z"/>
    <path fill="#fff" opacity=".1" d="M56 142L96 120L169 134L71 167Z"/>
    ${layers[top]}
    <path fill="${skin}" d="M99 86H141L144 124Q121 156 96 124Z"/>
    <path fill="#48202d" opacity=".32" d="M99 95L141 100L143 121L107 135L97 125Z"/>
    ${accessory==="bag"?'<path d="M63 134L181 296" stroke="#182339" stroke-width="19"/><rect x="137" y="262" width="80" height="86" rx="16" fill="#9e5937"/><path d="M140 282H213" stroke="#f0bc76" stroke-width="4"/>':""}
    ${accessory==="scarf"?'<path fill="#bb5735" d="M81 107Q120 135 159 107L169 140L135 163L154 251L117 260L107 163L71 142Z"/><path d="M82 131L112 150L161 124M117 242L151 234" stroke="#ffd6a2" stroke-width="6" fill="none"/>':""}`;
  const jaw={
    oval:"Q158 116 131 130Q120 135 109 130Q82 116 78 86",
    angled:"L155 112L133 130H107L85 112L78 86",
    round:"Q163 132 120 132Q77 132 78 86"
  };
  const shape=profile?.face || ({Alex:"angled",Sam:"round",Riley:"angled"})[key] || "oval";
  function eye(right){
    return `<g transform="${right?"translate(240 0) scale(-1 1)":"translate(0 0)"}">
      <path d="M86 75Q94 67 110 73L110 77Q96 72 86 75" fill="${hair}"/>
      <path d="M89 83Q98 75 110 83Q101 90 89 83" fill="#fff7eb"/>
      <circle cx="100" cy="82" r="4.3" fill="${eyes}"/><circle cx="100" cy="82" r="2.1" fill="#151929"/>
      <circle cx="101" cy="81" r="1.1" fill="white"/>
      <path d="M87 81L91 81Q100 75 110 82Q99 77 91 84Z" fill="#30232a"/>
      <path d="M86 89L107 90L92 95Z" fill="#8f3833" opacity=".13"/>
    </g>`;
  }
  const face=`<g transform="translate(12 0) scale(.9)">
    <path fill="${skin}" d="M80 79Q64 68 71 91Q73 100 83 97M160 79Q176 68 169 91Q167 100 157 97"/>
    <path fill="${skin}" d="M78 86Q67 26 120 26Q173 26 162 86${jaw[shape]}Z"/>
    <path fill="#562332" opacity=".2" d="M78 86L83 61L110 44L149 48L93 66L89 86L96 108L112 129L88 111Z"/>
    <path fill="#fff2d0" opacity=".15" d="M124 49L151 59L156 84L146 78L142 68L118 63Z"/>
    <g fill="${hair}">${hairShapes[style]}</g>
    ${style==="bald"?"":'<path d="M86 39Q107 22 133 30M94 41Q109 31 121 34" fill="none" stroke="white" opacity=".16" stroke-linecap="round" stroke-width="3"/>'}
    ${eye(false)}${eye(true)}
    <path d="M119 81L113 98L125 97Z" fill="#58212e" opacity=".24"/>
    <path d="M114 98Q119 101 124 98" fill="none" stroke="#411f23" stroke-width="1.5"/>
    ${profile?.facial==="beard"?`<path d="M78 86Q91 119 107 111Q120 124 133 111Q149 119 162 86L156 114L135 133Q120 140 105 133L84 114Z" fill="${hair}"/>`:""}
    ${profile?.facial==="mustache"?`<path fill="${hair}" d="M120 103Q107 99 99 111L120 106L141 111Q133 99 120 103"/>`:""}
    <path class="avatar-mouth-closed" d="M107 109Q119 118 134 108Q120 123 107 109" fill="#aa594c"/>
    <path class="avatar-mouth-closed" d="M107 109Q119 116 134 108" stroke="#401d27" stroke-width="2.3" stroke-linecap="round" fill="none"/>
    <ellipse class="avatar-mouth-open" cx="120" cy="112" rx="11" ry="6" fill="#52212a"/>
    ${profile?.glasses!=="none" && profile ? `<g fill="none" stroke="#172337" stroke-width="3">
     ${profile.glasses==="round"?'<circle cx="100" cy="82" r="15"/><circle cx="140" cy="82" r="15"/>':'<rect x="84" y="70" width="32" height="25" rx="5"/><rect x="124" y="70" width="32" height="25" rx="5"/>'}
     <path d="M115 81Q120 77 125 81M84 80L76 77M156 80L164 77"/></g>`:""}
    ${accessory==="hat"?'<path d="M66 55Q64 12 120 11Q176 12 174 55Z" fill="#213451"/><path d="M65 50Q120 42 189 57L181 63L65 57Z" fill="#425979"/>':""}
    ${accessory==="headphones"?'<path d="M64 88V62Q64 10 120 10Q176 10 176 62V88" fill="none" stroke="#233149" stroke-width="9"/><path d="M68 77V99M172 77V99" stroke="#22324c" stroke-width="21" stroke-linecap="round"/><path d="M63 77V99M177 77V99" stroke="#66c9c6" stroke-width="6" stroke-linecap="round"/>':""}
  </g>`;
  svg.innerHTML=body+face;

  return svg;
}

/**
 * Draw a context-specific environment behind a conversation character.
 * @param {string} setting Authored place or activity identifier.
 * @returns {SVGElement} Decorative landscape independent of gameplay state.
 */
function characterBackdrop(setting) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 640 360");
  svg.setAttribute("preserveAspectRatio","xMidYMid slice");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("avatar-backdrop");
  const shop = '<rect width="640" height="360" fill="#d9e5e6"/><path d="M0 241H640V360H0Z" fill="#a9b9b9"/><path d="M0 300H640M145 241L95 360M320 241V360M495 241L545 360" stroke="#8c9d9e" stroke-width="2"/><g fill="#967b60" stroke="#705a45" stroke-width="4"><rect x="17" y="34" width="155" height="208" rx="5"/><rect x="468" y="34" width="155" height="208" rx="5"/></g><g stroke="#ecd5ae" stroke-width="8"><path d="M23 100H166M23 169H166M23 232H166M474 100H617M474 169H617M474 232H617"/></g><g fill="#d8aa5d"><rect x="32" y="52" width="30" height="43" rx="3"/><rect x="107" y="120" width="40" height="44" rx="4"/><rect x="489" y="53" width="38" height="42" rx="4"/></g><g fill="#71998d"><rect x="74" y="46" width="30" height="49" rx="4"/><rect x="34" y="118" width="42" height="46" rx="5"/><rect x="551" y="119" width="42" height="45" rx="3"/></g><g fill="#b55c53"><circle cx="49" cy="211" r="15"/><circle cx="78" cy="211" r="15"/><circle cx="107" cy="211" r="15"/><rect x="543" y="49" width="43" height="46" rx="4"/></g><rect x="230" y="22" width="180" height="36" rx="8" fill="#4d7e73"/><path d="M250 40H390" stroke="#c4ddd3" stroke-width="7" stroke-linecap="round"/>';
  const outside = '<rect width="640" height="360" fill="#b5dbe7"/><circle cx="516" cy="49" r="30" fill="#f6dda0"/><path d="M0 170Q170 93 320 166T640 168V360H0Z" fill="#9cbd90"/><path d="M0 270Q320 235 640 270V360H0Z" fill="#d8c5a4"/><g fill="#ecd7b2" stroke="#a58c6b" stroke-width="3"><rect x="18" y="93" width="125" height="108" rx="4"/><rect x="484" y="115" width="138" height="87" rx="4"/></g><g fill="#ad6854"><path d="M7 96L80 52 153 96Z"/><path d="M473 117L553 77 632 117Z"/></g><g fill="#7da5b1"><rect x="33" y="112" width="31" height="32" rx="3"/><rect x="500" y="131" width="38" height="33" rx="3"/></g><path d="M177 102V225M448 116V223" stroke="#785b42" stroke-width="13"/><g fill="#628c63"><circle cx="177" cy="88" r="48"/><circle cx="448" cy="103" r="40"/></g><path d="M32 257H162M45 260V288M149 260V288" stroke="#806749" stroke-width="13" stroke-linecap="round"/>';
  const home = '<rect width="640" height="360" fill="#eee2ce"/><path d="M0 239H640V360H0Z" fill="#c7ae8e"/><path d="M0 300H640M100 239L70 360M260 239L245 360M420 239L435 360M580 239L610 360" stroke="#ac9171" stroke-width="2"/><rect x="27" y="30" width="163" height="133" rx="5" fill="#a9d2dc" stroke="#faf3e4" stroke-width="10"/><path d="M108 34V159M31 96H186" stroke="#faf3e4" stroke-width="7"/><path d="M26 28H192" stroke="#9a7858" stroke-width="5"/><path d="M28 165Q56 103 50 29M189 165Q160 103 166 29" fill="#92aaa0" opacity=".9"/><rect x="15" y="207" width="202" height="69" rx="17" fill="#799a88"/><rect x="29" y="172" width="172" height="71" rx="22" fill="#8daf9b"/><rect x="34" y="229" width="164" height="33" rx="10" fill="#bad0b8"/><rect x="474" y="39" width="137" height="196" rx="4" fill="#a88766" stroke="#886a4d" stroke-width="4"/><path d="M482 107H604M482 173H604" stroke="#785b42" stroke-width="6"/><g fill="#b46b70"><rect x="490" y="60" width="19" height="44"/><rect x="536" y="128" width="20" height="42"/></g><g fill="#6d99a7"><rect x="514" y="55" width="20" height="49"/><rect x="565" y="126" width="16" height="44"/></g><ellipse cx="320" cy="302" rx="192" ry="39" fill="#b8cbb8" opacity=".8"/>';
  const kitchen = '<rect width="640" height="360" fill="#e4e9db"/><path d="M0 245H640V360H0Z" fill="#cbb899"/><g fill="#d8c3a2" stroke="#ad9271" stroke-width="4"><rect x="18" y="28" width="185" height="92" rx="5"/><rect x="437" y="28" width="185" height="92" rx="5"/><rect x="20" y="176" width="196" height="94" rx="5"/><rect x="424" y="176" width="196" height="94" rx="5"/></g><path d="M110 30V118M530 30V118M118 179V266M521 179V266" stroke="#ad9271" stroke-width="3"/><rect x="12" y="163" width="216" height="18" rx="6" fill="#8f7861"/><rect x="412" y="163" width="216" height="18" rx="6" fill="#8f7861"/><rect x="46" y="145" width="62" height="18" rx="8" fill="#9abac1"/><path d="M77 147V130Q77 116 94 119V135" fill="none" stroke="#688a94" stroke-width="6"/><rect x="468" y="128" width="53" height="34" rx="7" fill="#b97758"/><path d="M479 127V119H510V127" stroke="#8d5b43" stroke-width="4"/><rect x="248" y="28" width="144" height="94" rx="5" fill="#a8ced6" stroke="#fbf5df" stroke-width="7"/><path d="M320 32V119M251 75H388" stroke="#fbf5df" stroke-width="5"/>';
  const bus = '<rect width="640" height="360" fill="#badce6"/><path d="M0 218H640V360H0Z" fill="#87969c"/><path d="M0 303H640" stroke="#f5dc94" stroke-width="7" stroke-dasharray="44 25"/><rect x="20" y="92" width="165" height="140" rx="6" fill="#b2ccd0" stroke="#547a80" stroke-width="8"/><path d="M14 91H191M34 196H168" stroke="#476e76" stroke-width="13"/><rect x="454" y="109" width="170" height="113" rx="17" fill="#d5ad52" stroke="#9f7938" stroke-width="4"/><rect x="469" y="123" width="140" height="50" rx="6" fill="#96c4d1"/><path d="M514 123V173M562 123V173" stroke="#587d89" stroke-width="4"/><circle cx="487" cy="222" r="19" fill="#33454d"/><circle cx="592" cy="222" r="19" fill="#33454d"/>';
  svg.innerHTML = ["store","stock","checkout","work","shopping"].includes(setting) ? shop
    : ["street","community","outdoor"].includes(setting) ? outside
    : ["bus","travel"].includes(setting) ? bus
    : ["kitchen","cafe","sandwich","fruit"].includes(setting) ? kitchen : home;
  return svg;
}

/**
 * Mount a prominent illustrated conversation stage. Replay is an explicit native action.
 * @param {string} name Authored person.
 * @param {string} pose Authored pose.
 * @param {string} setting Scene context.
 * @param {function} replay Explicit character speech action.
 * @returns {HTMLElement} Interactive stage; decorative artwork is hidden from assistive tech.
 */
function characterStage(name, pose, setting, replay) {
  const stage = el("div",undefined,"avatar-stage");
  const control = button("Hear "+name+" speak",replay,"avatar-stage-control");
  control.dataset.explicitAudio = "true";
  const art = el("div",undefined,"life-portrait avatar-stage-art");
  art.setAttribute("aria-hidden","true");
  art.dataset.reducedMotion = String(typeof reduceMotion !== "undefined" && reduceMotion);
  art.append(characterBackdrop(setting),characterIllustration(name,pose));
  control.replaceChildren(art,el("span","Hear "+name+" speak","avatar-stage-label"));
  stage.append(control);
  return stage;
}

/**
 * Draw a visual overview of the active location, before entering discrete movement mode.
 * @param {object} location Authored map node.
 * @param {string} outfit Current player outfit.
 * @returns {HTMLElement} Decorative scene with recognizable characters.
 */
function characterLocationPreview(location,outfit) {
  const view = el("div",undefined,"avatar-location-preview");
  view.setAttribute("aria-hidden","true");
  view.append(characterBackdrop(location.id));
  const player = characterIllustration("Player","waiting",outfit);
  player.classList.add("preview-player");
  view.append(player);
  if (location.person) {
    const npc = characterIllustration(location.person,"listening");
    npc.classList.add("preview-npc");
    view.append(npc);
  }
  return view;
}

/**
 * Update only the current authored avatar on speech lifecycle events.
 * @param {string|null} name Current authored speaker, or null to reset.
 */
function characterSpeechState(name) {
  for (const avatar of document.querySelectorAll("#screen .character-illustration[data-character]")) {
    avatar.dataset.speaking = String(!!name && avatar.dataset.character === name);
  }
}
