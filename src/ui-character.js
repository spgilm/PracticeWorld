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
  svg.setAttribute("viewBox","0 0 240 340");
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
    short:'<path d="M72 75L71 49Q78 22 121 22Q161 24 170 51L166 74L153 58L145 45L91 50L83 73Z"/>',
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
  const layers={
    tee:'<path d="M103 139Q120 156 137 139M138 164H152V177L145 181L138 177Z" stroke="#fff" opacity=".45" fill="none" stroke-width="2"/>',
    hoodie:'<path d="M80 138Q62 105 120 119Q178 105 160 138L120 157Z" stroke="#23354b" stroke-width="3"/><path d="M100 192H140L153 211H87Z" fill="#132238" opacity=".23"/><path d="M109 149V177M131 149V173" stroke="#faf6e9" stroke-width="3"/>',
    bomber:'<path d="M98 132Q120 161 142 132L132 227H108Z" fill="#f6f1e4"/><path d="M98 133L108 227M142 133L132 227M81 222Q120 230 159 222M86 198L99 188M154 198L141 188" stroke="#17283b" stroke-width="6" fill="none"/><circle cx="146" cy="166" r="7" fill="#f8ba66"/>',
    denim:'<path d="M96 132L104 228H136L144 132Z" fill="#ecf2f6"/><path d="M96 128L82 143L98 157L109 143ZM144 128L158 143L142 157L131 143Z" stroke="#152e40" stroke-width="2"/><path d="M84 165H100V178L92 182L84 178ZM140 165H156V178L148 182L140 178Z" stroke="white" stroke-width="2" fill="none" opacity=".65"/>'
  };
  const sleeves=profile && profile.top!=="tee";
  svg.innerHTML = '<ellipse cx="120" cy="326" rx="79" ry="10" fill="#233a43" opacity=".20"/>'
    + '<path d="M83 216H157L154 282L150 312H126L120 258L113 312H89L85 282Z" fill="'+trousers+'" stroke="#263943" stroke-width="3"/>'
    + '<path d="M88 306H113V322H78Q68 318 78 312Z M126 306H150L164 313Q172 322 158 322H126Z" fill="#303944"/>'
    + '<path d="M83 139Q57 142 47 168L28 227Q27 238 37 243Q49 246 55 234L80 186" fill="'+skin+'" stroke="#684c40" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<path class="avatar-gesture" d="M157 139Q183 142 193 168L212 227Q213 238 203 243Q191 246 185 234L160 186" fill="'+skin+'" stroke="#684c40" stroke-width="2.5" stroke-linejoin="round"/>'
    + (sleeves ? '<path d="M59 151L33 218L59 228L83 176M181 151L207 218L181 228L157 176" fill="'+shirt+'" stroke="#273848" stroke-width="3"/><path d="M33 218L59 228M207 218L181 228" stroke="#1c3042" stroke-width="8"/>' : '')
    + '<path d="M80 136Q120 119 160 136L183 151L172 184L158 177L161 225Q121 235 79 225L82 177L68 184L57 151Z" fill="'+shirt+'" stroke="#30474a" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M84 222Q120 231 156 222M99 143Q120 158 141 143" fill="none" stroke="#ffffff" opacity=".28" stroke-width="3"/>'
    + '<rect x="104" y="111" width="32" height="33" rx="12" fill="'+skin+'"/>'
    + (profile ? '<g fill="'+shirt+'">'+layers[profile.top]+'</g><path d="M75 320H112M128 320H165M88 311H105M135 311H152" stroke="#f4f3e9" stroke-width="4" stroke-linecap="round"/>' : '')
    + (style==='bald'?'':'<ellipse cx="120" cy="77" rx="51" ry="60" fill="'+hair+'"/>')
    + '<ellipse cx="120" cy="83" rx="43" ry="49" fill="'+skin+'" stroke="#805640" stroke-width="1.5"/>'
    + '<circle cx="76" cy="84" r="9" fill="'+skin+'"/><circle cx="164" cy="84" r="9" fill="'+skin+'"/>'
    + '<g fill="'+hair+'">'+hairShapes[style]+'</g>'
    + '<path d="M91 74Q101 69 109 74M131 74Q139 69 149 74" stroke="#523e35" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<ellipse cx="100" cy="82" rx="7" ry="5" fill="#fff9eb"/><ellipse cx="140" cy="82" rx="7" ry="5" fill="#fff9eb"/>'
    + '<circle cx="101" cy="82" r="3.6" fill="'+eyes+'"/><circle cx="139" cy="82" r="3.6" fill="'+eyes+'"/>'
    + '<path d="M100 81h1M138 81h1" stroke="white" stroke-linecap="round" stroke-width="2"/>'
    + '<path d="M120 84L116 96H123" stroke="#775444" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<ellipse class="avatar-mouth-open" cx="120" cy="108" rx="11" ry="7" fill="#673d37"/>'
    + '<path class="avatar-mouth-closed" d="M109 107Q120 114 131 107" fill="none" stroke="#73443d" stroke-width="3" stroke-linecap="round"/>';
  // Authored accessory artwork, restricted to the player; no participant data.
  if(key==="Player"){
    const accessories={hat:'<path d="M68 48Q68 15 120 15Q171 15 173 48Z" fill="#386c74" stroke="#263943" stroke-width="3"/><path d="M57 48H187Q197 57 174 60H67Z" fill="#386c74" stroke="#263943" stroke-width="3"/>',scarf:'<path d="M101 124Q120 135 141 124L145 143L125 151L139 207L118 216L104 149L96 142Z" fill="#bd8451" stroke="#704a31" stroke-width="3"/>',bag:'<path d="M79 138L157 207" stroke="#624b36" stroke-width="9"/><rect x="142" y="193" width="47" height="49" rx="8" fill="#9d7959" stroke="#624b36" stroke-width="3"/><path d="M145 205H186" stroke="#e8c99a" stroke-width="3"/>'};
    const selected=profile.accessory;
    accessories.headphones='<path d="M68 83V58Q68 11 120 11Q172 11 172 58V83" fill="none" stroke="#365789" stroke-width="9"/><rect x="58" y="72" width="19" height="35" rx="8" fill="#7db9ec" stroke="#263943" stroke-width="3"/><rect x="163" y="72" width="19" height="35" rx="8" fill="#7db9ec" stroke="#263943" stroke-width="3"/>';
    if(profile.facial==="beard")svg.insertAdjacentHTML("beforeend",'<path d="M80 93Q86 117 103 119L120 124L137 119Q154 117 160 93L156 118Q120 150 84 118Z" fill="'+hair+'" opacity=".9"/><path d="M108 107Q120 114 132 107" fill="none" stroke="#f0b997" stroke-width="3"/>');
    if(profile.facial==="mustache")svg.insertAdjacentHTML("beforeend",'<path d="M120 100Q106 94 98 106Q108 109 120 104Q132 109 142 106Q134 94 120 100Z" fill="'+hair+'"/>');
    if(profile.glasses!=="none"){const frames=profile.glasses==="round"?'<circle cx="100" cy="82" r="15"/><circle cx="140" cy="82" r="15"/>':'<rect x="84" y="69" width="32" height="26" rx="4"/><rect x="124" y="69" width="32" height="26" rx="4"/>';svg.insertAdjacentHTML("beforeend",'<g fill="none" stroke="#293954" stroke-width="3.5">'+frames+'<path d="M115 81Q120 77 125 81M84 80L76 77M156 80L164 77"/></g>');}
    if(Object.hasOwn(accessories,selected)){svg.dataset.accessory=selected;svg.insertAdjacentHTML("beforeend",accessories[selected]);}
  }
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
