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
  Jordan: ["#b77e59","#342c29","#b8862f","#344b5a","waves"],
  Sam: ["#e2b18d","#815c43","#776aab","#414b5f","bob"],
  Alex: ["#986244","#292728","#456fa5","#32425c","short"],
  Morgan: ["#d4a17d","#51332b","#b56d49","#454b58","curls"],
  Casey: ["#edc19e","#8c6749","#58916f","#344c50","sweep"],
  Riley: ["#b57c61","#332c39","#97638e","#38475d","cap"],
  Taylor:["#694332","#242430","#366c8b","#425276","coils"],
  Jamie:["#bf8865","#423434","#993f53","#435671","bun",{glasses:"round"}],
  Robin:["#cf9062","#c9c5c0","#4e6a73","#323851","long",{age:"older",glasses:"square"}],
  Drew:["#f3cba7","#e6e2dc","#526184","#434875","sweep",{age:"older",facial:"beard"}],
  Pat:["#90634b","#8d8a8f","#2c736c","#314358","braids",{age:"older"}],
  Rosa:["#c9946f","#d9d4ce","#7b4a6c","#3d4152","bun",{age:"older",glasses:"round"}],
  Walt:["#e9c4a2","#ece9e4","#4a6b88","#4b4b55","sweep",{age:"older",facial:"mustache",glasses:"square"}],
  Dana:["#7a4e38","#2a2422","#a35b3b","#34405a","coils",{accessory:"device"}],
  Lee:["#d8a27e","#2b2a33","#3e7b6f","#2f3b55","short",{mobility:"wheelchair",glasses:"square"}],
  // Town guide and the wider cast: ages, bodies and disabilities drawn as everyday parts of town life.
  Gus:["#8f5f45","#2f2a2a","#2f5d8a","#2b3446","short",{accessory:"cap",facial:"mustache"}],
  Mei:["#e8c39f","#d8d3cc","#7a5b9a","#3d4152","bob",{age:"older",accessory:"hearing-aid"}],
  Andre:["#7b4f37","#1f1b1d","#3d7a5a","#2f3b55","fade",{mobility:"prosthetic"}],
  Priya:["#a8714f","#231d1f","#b0563f","#34405a","long",{accessory:"guide-dog"}],
  Sofia:["#d9a983","#5a3a2c","#9a4b6e","#344b5a","waves",{mobility:"power-chair"}],
  Kwame:["#5e3b2b","#1f1a1a","#c27a2c","#2f3b55","short",{facial:"beard",build:"broad"}],
  Lena:["#f0caa8","#8a5a3a","#4c7a9a","#3d4152","braids",{accessory:"board"}],
  Ray:["#c99572","#e2ded8","#5b6e4f","#4b4b55","sweep",{age:"older",accessory:"cane"}],
  Nia:["#8d5a3e","#2a2224","#e0a33a","#344b5a","coils",{age:"younger"}],
  Omar:["#c48d68","#2d2626","#526e8f","#3a3f4c","short",{build:"broad",glasses:"square",facial:"beard"}],
  // More neighbors, out and about in town.
  Amina:["#a8714f","#2f6f77","#8a5f9e","#3a3f4c","hijab"],
  Harjit:["#a5714d","#c27a2c","#33507c","#3d4152","turban",{facial:"beard"}],
  Ines:["#e2b18d","#4a3226","#c9503f","#344b5a","bob",{face:"soft",glasses:"round"}],
  Tomas:["#c48d68","#cfcac4","#5b6e4f","#4b4b55","short",{age:"older",mobility:"walker"}],
  Bea:["#f0caa8","#aa5336","#2c736c","#344b5a","longwaves",{mobility:"crutches"}],
  Kofi:["#5e3b2b","#1f1a1a","#526e8f","#2f3b55","fade",{arms:"short-arm"}],
  Player: ["#dca878","#47352b","#286c62","#344b5a","short"]
});
const outfitColors = Object.freeze({teal:"#286c62",blue:"#385a93",plum:"#85476d",gold:"#94601e",work:"#2f4f6f",sports:"#b23a3a",dressy:"#26262e",winter:"#2f6b4a",summer:"#e07a5f",weekend:"#4a6d94"});

/** Which hands the drawing can move without letting go of an aid or changing an arm. */
function characterGestureHands({mobility, accessory, arms} = avatarKit.sanitize(globalThis.practiceAvatarProfile)) {
  if (["walker","crutches"].includes(mobility) || ["device","board"].includes(accessory)) return "none";
  if (["cane","guide-dog"].includes(accessory)) return arms === "short-arm" ? "none" : "left";
  return arms === "short-arm" ? "right" : "both";
}

/**
 * Draw a full-body character from a finite authored palette.
 * @param {string} name Authored character identity.
 * @param {string} pose Authored display pose, not an inferred emotion.
 * @param {string} outfit Optional participant avatar outfit ID.
 * @param {object} draft Optional unsaved avatar, for the editor.
 * @param {string} doing Optional: "wave", or a thing to hold from character-props.js.
 * @param {string} [look] "left" or "right": the eyes and face turn toward someone at that side of the picture (881). The
 *   body, the arms and anything someone uses to move or talk stay where they are.
 * @returns {SVGElement} Decorative original artwork, with a speech-driven mouth.
 */
function characterIllustration(name, pose = "listening", outfit, draft, doing, look) {
  const key = Object.hasOwn(avatarPalettes,name) ? name : "Jordan";
  let [skin,hair,defaultShirt,trousers,style] = avatarPalettes[key];
  const profile=key==="Player"?avatarKit.sanitize(draft||globalThis.practiceAvatarProfile):null;
  if(profile){trousers=avatarKit.color(profile,"pants");skin=avatarKit.color(profile,"skin");hair=avatarKit.color(profile,"hair");style=profile.style;}
  const eyes=profile?avatarKit.color(profile,"eyes"):"#302b28";
  // Authored cast traits (age look, glasses, facial hair, aids) mirror the player's allowlisted choices.
  const traits=profile?{age:profile.age,glasses:profile.glasses,facial:profile.facial,accessory:profile.accessory,mobility:profile.mobility,build:profile.build,arms:profile.arms}:(avatarPalettes[key][5]||{});
  // Wheelchair users are drawn seated: the upper body lowers into a front-view chair.
  const seated=traits.mobility==="wheelchair"||traits.mobility==="power-chair";
  const power=traits.mobility==="power-chair", prosthetic=traits.mobility==="prosthetic"&&!seated;
  const shirt = key === "Player" && Object.hasOwn(outfitColors,profile?.outfit||outfit) ? outfitColors[profile?.outfit||outfit] : defaultShirt;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 240 680");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("character-illustration");
  svg.dataset.character = key;
  /** Each part of the look (skin, hair and so on) goes on the picture as a data-appearance attribute, for the CSS. */
  if(profile){for(const [k,v] of Object.entries(profile))svg.dataset["appearance"+k[0].toUpperCase()+k.slice(1)]=v;}
  svg.dataset.pose = ["speaking","listening","thinking","waiting"].includes(pose) ? pose : "listening";
  // Each person blinks on their own rhythm (stopped by reduce motion in CSS).
  svg.style.setProperty("--blink",(5+([...key].reduce((n,c)=>n+c.charCodeAt(0),0)%30)/10)+"s");
  svg.dataset.speaking = "false";
  svg.dataset.age = traits.age || "adult";
  svg.dataset.mobility = power ? "power-chair" : seated ? "wheelchair" : prosthetic ? "prosthetic" : "walking";
  if(traits.build&&traits.build!=="average") svg.dataset.build=traits.build;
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
    // Avatar studio 2.0 styles.
    afro:'<path d="M60 86Q30 60 46 34Q52 6 86 8Q102 -6 124 4Q148 -6 164 10Q196 14 194 44Q208 66 180 88L166 66Q140 70 120 52Q100 70 76 68Z"/>',
    ponytail:'<path d="M70 82Q60 22 120 22Q178 22 170 82L157 62Q124 62 106 44L84 68Z"/><path d="M164 52Q196 60 192 108Q188 140 172 150Q180 112 166 82Z"/>',
    pixie:'<path d="M70 76Q64 26 116 22Q168 20 172 70L162 62L158 48Q132 42 116 52Q100 58 84 52L78 66Z"/>',
    locs:'<path d="M70 80Q60 22 120 22Q178 22 170 80L154 62Q120 64 104 46L86 66Z"/>'+[70,82,94,146,158,170].map(x=>`<rect x="${x-4}" y="66" width="9" height="${x<120?84:88}" rx="4.5"/>`).join(""),
    buzz:'<path d="M74 72Q70 30 120 27Q170 30 166 72Q150 52 120 50Q90 52 74 72Z" opacity=".85"/>',
    mohawk:'<path d="M104 64Q100 20 112 6Q120 -2 128 6Q140 20 136 64Q120 54 104 64Z"/>',
    pigtails:'<path d="M70 82Q60 22 120 22Q178 22 170 82L156 62Q122 64 104 46L84 68Z"/><path d="M66 70Q40 78 44 112Q48 128 60 124Q56 100 72 84Z"/><path d="M174 70Q200 78 196 112Q192 128 180 124Q184 100 168 84Z"/>',
    longwaves:'<path d="M64 116Q54 90 66 60Q66 20 120 20Q176 20 176 62Q188 92 176 118L184 150L156 140L160 72Q126 66 110 44Q92 66 82 72L84 140L58 148Z"/>',
    hijab:'<path fill-rule="evenodd" d="M60 98Q52 16 120 11Q188 16 180 98Q188 134 164 152Q120 178 76 152Q52 134 60 98ZM82 86Q80 44 120 42Q160 44 158 86Q155 117 120 129Q85 117 82 86Z"/><path d="M70 60Q88 26 122 22M84 128Q104 150 142 154M160 122Q160 142 142 160" stroke="#fff" stroke-width="2.6" fill="none" opacity=".25" stroke-linecap="round"/>',
    turban:'<path d="M63 68Q48 6 120 0Q192 6 177 68Q150 42 120 42Q90 42 63 68Z"/><path d="M66 58Q92 14 150 6M80 48Q112 18 170 24M100 43Q136 28 176 48" stroke="#fff" stroke-width="2.6" fill="none" opacity=".3" stroke-linecap="round"/>',
    cap:'<path d="M65 61Q65 26 120 23Q173 25 174 63H65Z"/><path d="M66 61H187Q190 67 176 71H69Z"/>'
  };
  const top=profile?.top || ({Sam:"bomber",Morgan:"denim",Riley:"hoodie",Alex:"denim"})[key] || "tee";
  const shoes=profile ? avatarKit.color(profile,"shoes") : "#253448";
  const accessory=traits.accessory;
  if(accessory && accessory!=="none")svg.dataset.accessory=accessory;
  // Someone who already uses their hands (a talk device, a board) keeps them there. A cane or a guide dog keeps its side.
  const hands=characterGestureHands(traits);
  const busyRight=hands!=="left";
  const shorter=traits.arms==="short-arm";
  const busy=characterProps.known(doing)&&hands!=="none"?doing:null;
  const both=busy&&characterProps.twoHands.has(busy)&&hands==="both";
  if(busy) svg.dataset.doing=busy;
  // "up|hip" gives each arm its own pose, for movement (movement.js). "rest" is an arm that hangs down.
  const pair=typeof doing==="string"&&doing.includes("|")?doing.split("|").map((d,i)=>characterProps.poses.includes(d)&&!(i===0&&shorter)?d:"rest"):null;
  const mirrored=(art,right)=>right?`<g transform="translate(240 0) scale(-1 1)">${art}</g>`:art;
  // A prosthetic hand keeps its color when someone covers their ears or picks something up.
  const handColor=right=>!right&&traits.arms==="prosthetic-arm"?"#8d9aa8":skin;
  const raised=(pose,right)=>mirrored(characterProps.arm(pose,handColor(right),shirt,top!=="tee"),right);
  const busyArms=busy?(both?raised(busy,false)+raised(busy,true):raised(busy,busyRight))
    :pair?pair.map((d,i)=>d==="rest"?"":raised(d,i===1)).join(""):"";
  const isBusy=right=>pair?pair[right?1:0]!=="rest":busy&&(both||right===busyRight);
  // Draw paired limbs in local coordinates so the sleeve follows the speaking hand.
  function arm(right){
    // A shorter arm ends below the sleeve. A prosthetic arm has a gray forearm and hand.
    if(!right&&shorter) return `<path fill="${skin}" d="M20 210Q14 246 34 250Q54 250 56 216Z"/><path fill="${shirt}" d="M62 135Q33 140 27 169L15 211L58 224L74 166Z"/><path fill="#081d34" opacity=".28" d="M17 206L59 218L58 224L15 211Z"/>`;
    const hand=handColor(right);
    return `<g transform="${right?"translate(240 0) scale(-1 1)":"translate(0 0)"}">
      <g class="${right?"avatar-gesture":"resting-arm"}">
       <path fill="${hand}" d="M46 169L24 222Q15 243 17 264L21 337Q12 370 28 388Q38 397 41 383L38 360Q48 375 48 363L41 333L49 253L68 184Z"/>
       <path fill="#401d28" opacity=".18" d="M44 207L25 254L30 329L23 354L33 390L40 385L38 359L41 333L49 253L65 199Z"/>
       <path fill="${shirt}" d="M62 135Q33 140 27 169L15 211${top==="tee"?"L58 224":"L10 262L13 314L18 332L45 331L52 312L59 233"}L74 166Z"/>
       <path fill="#081d34" opacity=".28" d="${top==="tee"?"M17 206L59 218L58 224L15 211Z":"M57 194L34 247L48 240L23 270L39 264L28 303L14 310L18 332L45 331L52 312L59 233Z"}"/>
       ${top==="tee"?"":'<path d="M16 316L46 315M18 328L45 327M20 233L38 242" stroke="#fff" opacity=".26" stroke-width="3"/>'}
      </g></g>`;
  }
  /** One shoe; `right` mirrors it for the right foot. */
  function shoe(right){
    return `<g transform="${right?"translate(240 0) scale(-1 1)":"translate(0 0)"}">
      <path fill="${shoes}" d="M47 603H91L95 651H14Q9 641 20 635L42 622Z"/>
      <path fill="#101c32" opacity=".38" d="M81 612L64 636L25 641L14 650H95L91 612Z"/>
      <path fill="#f4efe6" d="M13 646Q57 650 95 644V656Q55 661 13 655Z"/>
      <path d="M45 620L61 624M38 625L54 630M31 630L47 635" stroke="#eef3ff" stroke-width="3"/>
    </g>`;
  }
  // Long clothes end at the knees or the ankles, and higher up when the person is sitting.
  const long=seated?384:432, floor=seated?440:604;
  const layers={
    tee:'<path d="M87 124Q120 177 153 124" fill="none" stroke="#102033" opacity=".32" stroke-width="9"/><path d="M136 185H170V221L153 228L136 221Z" fill="#071832" opacity=".16"/><path d="M136 189H170" stroke="#fff" opacity=".42" stroke-width="2"/>',
    hoodie:`<path fill="${shirt}" d="M49 141Q22 89 100 100L120 138L140 100Q218 89 191 141L120 172Z"/>
      <path fill="#10203c" opacity=".28" d="M51 112L120 161L189 112L121 173ZM81 240H159L180 279V292H60V279Z"/>
      <path d="M99 151V208M141 151V191M81 242L62 278M160 242L178 278" fill="none" stroke="#efe9de" stroke-width="4" stroke-linecap="round"/>`,
    bomber:'<path fill="#ece7dc" d="M90 120L105 309H136L150 120Z"/><path fill="#13233c" d="M88 115L99 125L112 316H101ZM152 115L141 125L129 316H140ZM52 296Q113 306 188 296V318H52Z"/><path stroke="#c7d5db" stroke-width="3" d="M54 305H186M65 272L86 243M175 272L154 243"/><path fill="#f5ba70" d="M148 179L173 173V190L160 199L148 192Z"/>',
    denim:'<path fill="#fdf5e4" d="M78 127L99 318H141L162 127Z"/><path fill="#0d2038" opacity=".46" d="M94 108L67 145L97 171L109 145ZM146 108L173 145L143 171L131 145ZM55 185H88V220L71 227L55 220ZM152 185H185V220L168 227L152 220Z"/><path d="M54 185L71 196L89 185M151 185L168 196L186 185" stroke="#fff" stroke-width="2" opacity=".62" fill="none"/>',
    kurta:`<path fill="${shirt}" d="M56 280H184L198 ${long}Q120 ${long+14} 42 ${long}Z"/><path fill="#0d2038" opacity=".16" d="M160 282H184L198 ${long}L170 ${long+4}Z"/>
      <path d="M100 116Q120 136 140 116L132 132H108Z" fill="#fff" opacity=".22"/><path d="M120 132V226" stroke="#f0d48a" stroke-width="7"/><path d="M120 140V220" stroke="#7a5a1e" stroke-width="3" stroke-dasharray="3 17" stroke-linecap="round"/>
      <path d="M44 ${long-8}Q120 ${long+6} 196 ${long-8}" fill="none" stroke="#f0d48a" stroke-width="5"/>`,
    sari:`<path fill="${shirt}" d="M56 280H184L206 ${floor}Q120 ${floor+18} 34 ${floor}Z"/><path fill="none" opacity=".16" d="M120 290L98 ${floor+8}M140 290L128 ${floor+12}M160 290L158 ${floor+8}" stroke="#fff" stroke-width="4"/>
      <path fill="${shirt}" d="M60 300L176 118L198 146L186 214L92 330Z"/><path d="M60 300L176 118M92 330L188 208" fill="none" stroke="#f0d48a" stroke-width="6" stroke-linecap="round"/>
      <path d="M36 ${floor-10}Q120 ${floor+8} 204 ${floor-10}" fill="none" stroke="#f0d48a" stroke-width="8"/><path d="M56 282H184" stroke="#f0d48a" stroke-width="5"/>`
  };
  const shadow='<ellipse cx="120" cy="654" rx="118" ry="15" fill="#102338" opacity=".24"/>';
  const prostheticLeg=prosthetic?`<path fill="#5d6875" d="M140 486H188L182 528H146Z"/><rect x="157" y="524" width="13" height="84" rx="4" fill="#a9b4bf"/><rect x="157" y="524" width="4" height="84" fill="#fff" opacity=".35"/>`:"";
  const legs=prosthetic?`${shoe(false)}${shoe(true)}
    <path fill="${trousers}" d="M57 289H183L194 384L189 492Q163 502 136 492L119 375L105 484L98 609L91 621H41L47 490L44 443Z"/>${prostheticLeg}
    <path d="M47 603H96M80 331L51 356M160 331L187 356" stroke="#fff" stroke-width="3" opacity=".31"/>`:`${shoe(false)}${shoe(true)}
    <path fill="${trousers}" d="M57 289H183L194 384L187 477L199 604L194 621H144L132 491L119 375L105 484L98 609L91 621H41L47 490L44 443Z"/>
    <path fill="#071524" opacity=".3" d="M51 319L47 388L87 334L114 355L74 467L89 459L68 490L86 498L69 600L44 606L41 621H91L98 609L105 484L119 375L132 491L144 621H194L199 604L157 599L147 497L171 490L144 477L152 401L134 342L185 359L184 312Z"/>
    <path d="M47 603H96M144 603H198M80 331L51 356M160 331L187 356" stroke="#fff" stroke-width="3" opacity=".31"/>`;
  const upper=`${isBusy(false)?"":arm(false)}${isBusy(true)?"":arm(true)}
    <path fill="${shirt}" d="M95 117L50 139L57 227L48 300L53 319Q120 332 187 319L192 300L183 227L190 139L145 117Z"/>
    <path fill="#0b1631" opacity=".23" d="M50 139L68 211L62 274L84 265L58 294L102 303L56 306L53 319L48 300L57 227ZM190 139L167 225L179 273L145 259L190 299L183 227Z"/>
    <path fill="#fff" opacity=".1" d="M56 142L96 120L169 134L71 167Z"/>
    ${layers[top]}
    <path fill="${skin}" d="M99 86H141L144 124Q121 156 96 124Z"/>
    <path fill="#48202d" opacity=".32" d="M99 95L141 100L143 121L107 135L97 125Z"/>
    ${accessory==="bag"?'<path d="M63 134L181 296" stroke="#182339" stroke-width="19"/><rect x="137" y="262" width="80" height="86" rx="16" fill="#9e5937"/><path d="M140 282H213" stroke="#f0bc76" stroke-width="4"/>':""}
    ${accessory==="device"?'<path d="M100 126L90 222M140 126L150 222" stroke="#1c2b40" stroke-width="4" fill="none"/><rect x="80" y="214" width="80" height="62" rx="9" fill="#1f2d44"/><rect x="86" y="220" width="68" height="50" rx="5" fill="#e3f3f8"/><path fill="#f2b15d" d="M90 224h18v13H90z"/><path fill="#7cc7a4" d="M111 224h18v13h-18z"/><path fill="#89aee6" d="M132 224h18v13h-18z"/><path fill="#e88a8a" d="M90 240h18v13H90z"/><path fill="#c4a5e6" d="M111 240h18v13h-18z"/><path fill="#9fd3e0" d="M132 240h18v13h-18z"/><path d="M92 260h56" stroke="#5c6f86" stroke-width="5" stroke-linecap="round"/>':""}
    ${accessory==="board"?'<path d="M96 126L84 236M144 126L156 236" stroke="#1c2b40" stroke-width="4" fill="none"/><rect x="62" y="226" width="116" height="84" rx="8" fill="#f4efe2" stroke="#33465e" stroke-width="5"/><g>'+[0,1,2,3].map(c=>[0,1].map(r=>`<rect x="${72+c*26}" y="${236+r*34}" width="20" height="26" rx="4" fill="${["#e7b44f","#6fa35a","#4f86c6","#d0674f"][c]}"/>`).join("")).join("")+'</g>':""}
    ${accessory==="cane" && !seated?'<path d="M197 378Q206 358 224 368L214 652" fill="none" stroke="#5b3a29" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M211 640L217 654" stroke="#1d1d22" stroke-width="11" stroke-linecap="round"/>':""}
    ${accessory==="necklace"?'<path d="M98 122Q120 150 142 122" stroke="#e8b84a" stroke-width="3" fill="none"/><circle cx="120" cy="140" r="5" fill="#5fb3a6"/>':""}
    ${accessory==="badge"?'<rect x="146" y="170" width="30" height="38" rx="4" fill="#f4efe2" stroke="#33465e" stroke-width="3"/><rect x="152" y="178" width="18" height="6" fill="#4f86c6"/><rect x="152" y="190" width="18" height="3" fill="#33465e"/>':""}
    ${accessory==="scarf"?'<path fill="#bb5735" d="M81 107Q120 135 159 107L169 140L135 163L154 251L117 260L107 163L71 142Z"/><path d="M82 131L112 150L161 124M117 242L151 234" stroke="#ffd6a2" stroke-width="6" fill="none"/>':""}
    ${pair?busyArms:busy&&busy!=="ears"?(both?characterProps.held(busy,true,seated)+busyArms:busyArms+characterProps.held(busy,busyRight,seated)):""}`;
  // Hands over the ears go in front of the head.
  const front=busy==="ears"?`<g class="hands-on-ears"${seated?' transform="translate(0 182)"':""}>${busyArms}</g>`:"";
  const jaw={
    oval:"Q158 116 131 130Q120 135 109 130Q82 116 78 86",
    angled:"L155 112L133 130H107L85 112L78 86",
    round:"Q163 132 120 132Q77 132 78 86",
    soft:"Q165 134 120 134Q75 134 78 86"
  };
  const shape=profile?.face || traits.face || ({Alex:"angled",Sam:"round",Riley:"angled"})[key] || "oval";
  // A head covering has the hair color choice, so brows and a beard keep a dark color of their own.
  const covered=style==="hijab"||style==="turban", strand=covered?"#2b2326":hair;
  // Looking toward someone: the eyes move inside their whites and the face turns a little, the head and hair stay.
  const gaze=look==="left"?-3:look==="right"?3:0, turn=gaze*1.7;
  /** One eye with its brow; `right` mirrors it for the right side. */
  function eye(right){
    return `<g transform="${right?"translate(240 0) scale(-1 1)":"translate(0 0)"}${shape==="soft"?" rotate(9 99 82)":""}">
      <path d="M86 75Q94 67 110 73L110 77Q96 72 86 75" fill="${strand}"/>
      <path d="M89 83Q98 75 110 83Q101 90 89 83" fill="#fff7eb"/>
      ${gaze?`<g transform="translate(${right?-gaze:gaze} 0)">`:""}<circle cx="100" cy="82" r="4.3" fill="${eyes}"/><circle cx="100" cy="82" r="2.1" fill="#151929"/>
      <circle cx="101" cy="81" r="1.1" fill="white"/>${gaze?"</g>":""}
      <path d="M87 81L91 81Q100 75 110 82Q99 77 91 84Z" fill="#30232a"/>
      <path d="M86 89L107 90L92 95Z" fill="#8f3833" opacity=".13"/>${shape==="soft"?'<path d="M109 77Q113 82 109 87" fill="none" stroke="#58212e" stroke-width="1.6" opacity=".5"/>':""}
      <ellipse class="avatar-lid" style="transform:scaleY(0)" cx="99" cy="80" rx="13" ry="9" fill="${skin}"/>
    </g>`;
  }
  const face=`<g transform="translate(12 0) scale(.9)">
    <path fill="${skin}" d="M80 79Q64 68 71 91Q73 100 83 97M160 79Q176 68 169 91Q167 100 157 97"/>
    <path fill="${skin}" d="M78 86Q67 26 120 26Q173 26 162 86${jaw[shape]}Z"/>
    <path fill="#562332" opacity=".2" d="M78 86L83 61L110 44L149 48L93 66L89 86L96 108L112 129L88 111Z"/>
    <path fill="#fff2d0" opacity=".15" d="M124 49L151 59L156 84L146 78L142 68L118 63Z"/>
    <g fill="${hair}">${hairShapes[style]}</g>
    ${["bald","hijab","turban"].includes(style)?"":'<path d="M86 39Q107 22 133 30M94 41Q109 31 121 34" fill="none" stroke="white" opacity=".16" stroke-linecap="round" stroke-width="3"/>'}
    ${turn?`<g class="face-front" transform="translate(${turn} 0)">`:""}${eye(false)}${eye(true)}
    ${shape==="soft"?'<path d="M112 97Q120 102 128 97" fill="none" stroke="#411f23" stroke-width="1.7"/><path d="M116 91Q120 88 124 91L123 96H117Z" fill="#58212e" opacity=".14"/>':`<path d="M119 81L113 98L125 97Z" fill="#58212e" opacity=".24"/>
    <path d="M114 98Q119 101 124 98" fill="none" stroke="#411f23" stroke-width="1.5"/>`}
    ${traits.age==="older"?'<path d="M97 52Q120 46 143 52M100 59Q120 54 140 59M88 93Q96 97 104 94M136 94Q144 97 152 93M104 99Q99 108 104 117M136 99Q141 108 136 117" fill="none" stroke="#4a2730" stroke-width="1.6" opacity=".34" stroke-linecap="round"/>':""}
    ${traits.age==="adult"?'<path d="M90 92Q98 95 105 93M135 93Q142 95 150 92" fill="none" stroke="#4a2730" stroke-width="1.3" opacity=".2" stroke-linecap="round"/>':""}
    ${traits.facial==="beard"?`<path d="M78 86Q91 119 107 111Q120 124 133 111Q149 119 162 86L156 114L135 133Q120 140 105 133L84 114Z" fill="${strand}"/>`:""}
    ${traits.facial==="mustache"?`<path fill="${strand}" d="M120 103Q107 99 99 111L120 106L141 111Q133 99 120 103"/>`:""}
    <path class="avatar-mouth-closed" d="M107 109Q119 118 134 108Q120 123 107 109" fill="#aa594c"/>
    <path class="avatar-mouth-closed" d="M107 109Q119 116 134 108" stroke="#401d27" stroke-width="2.3" stroke-linecap="round" fill="none"/>
    <ellipse class="avatar-mouth-open" cx="120" cy="112" rx="11" ry="6" fill="#52212a"/>
    ${traits.glasses && traits.glasses!=="none" ? `<g fill="none" stroke="#172337" stroke-width="3">
     ${traits.glasses==="cat"?'<path d="M84 74Q100 66 116 74L114 92Q100 96 88 92Z"/><path d="M124 74Q140 66 156 74L152 92Q140 96 126 92Z"/>':traits.glasses==="wire"?'<ellipse cx="100" cy="83" rx="14" ry="11" stroke-width="1.6"/><ellipse cx="140" cy="83" rx="14" ry="11" stroke-width="1.6"/>':traits.glasses==="sun"?'<rect x="84" y="72" width="32" height="22" rx="8" fill="#1c2433"/><rect x="124" y="72" width="32" height="22" rx="8" fill="#1c2433"/>':traits.glasses==="round"?'<circle cx="100" cy="82" r="15"/><circle cx="140" cy="82" r="15"/>':'<rect x="84" y="70" width="32" height="25" rx="5"/><rect x="124" y="70" width="32" height="25" rx="5"/>'}
     <path d="M115 81Q120 77 125 81M84 80L76 77M156 80L164 77"/></g>`:""}${turn?"</g>":""}
    ${accessory==="earrings"?'<circle cx="70" cy="104" r="4" fill="#e8b84a"/><circle cx="170" cy="104" r="4" fill="#e8b84a"/>':""}
    ${accessory==="beanie"?'<path d="M68 62Q66 14 120 12Q174 14 172 62Z" fill="#b5523b"/><path d="M66 56H174V68H66Z" fill="#8e3d2b"/><circle cx="120" cy="10" r="9" fill="#f0d9b5"/>':""}
    ${accessory==="cap"?'<path d="M70 58Q68 22 120 20Q172 22 170 58Z" fill="#24385a"/><path d="M68 54H172V64H68Z" fill="#16243c"/><path d="M60 62Q120 56 182 66L176 74Q120 66 64 70Z" fill="#101a2d"/><circle cx="120" cy="40" r="7" fill="#e8b84a"/>':""}
    ${/^hearing-aid/.test(accessory||"")?'<path d="M70 72Q60 80 64 94" fill="none" stroke="'+(accessory==="hearing-aid-blue"?"#2f6fd0":"#c9a27e")+'" stroke-width="5" stroke-linecap="round"/><ellipse cx="66" cy="97" rx="5" ry="6" fill="'+(accessory==="hearing-aid-blue"?"#5b93e6":"#d8b892")+'"/>':""}
    ${accessory==="cochlear"?'<path d="M70 72Q61 80 65 93M66 74Q58 62 66 54" fill="none" stroke="#5d6f80" stroke-width="4.4" stroke-linecap="round"/><circle cx="70" cy="50" r="8" fill="#5d6f80"/><circle cx="70" cy="50" r="3.4" fill="#c9d6dc"/>':""}
    ${accessory==="kippah"?'<path d="M84 31Q92 8 120 7Q148 8 156 31Q120 42 84 31Z" fill="#2b3c66"/><path d="M88 27Q120 36 152 27" fill="none" stroke="#c9b06a" stroke-width="2.4"/>':""}
    ${accessory==="hat"?'<path d="M66 55Q64 12 120 11Q176 12 174 55Z" fill="#213451"/><path d="M65 50Q120 42 189 57L181 63L65 57Z" fill="#425979"/>':""}
    ${accessory==="headphones"?'<path d="M64 88V62Q64 10 120 10Q176 10 176 62V88" fill="none" stroke="#233149" stroke-width="9"/><path d="M68 77V99M172 77V99" stroke="#22324c" stroke-width="21" stroke-linecap="round"/><path d="M63 77V99M177 77V99" stroke="#66c9c6" stroke-width="6" stroke-linecap="round"/>':""}
  </g>`;
  const frame="#2d3846", rim="#8d9aa8";
  const chairBack=`<path d="M50 330H190V545H50Z" fill="${frame}"/><path d="M58 338H182V530H58Z" fill="#46566a"/>
    <path d="M52 336V300M188 336V300" stroke="${frame}" stroke-width="9" stroke-linecap="round"/>
    <path d="M44 300H60M180 300H196" stroke="#1b222b" stroke-width="12" stroke-linecap="round"/>
    ${[26,214].map(x=>`<ellipse cx="${x}" cy="540" rx="22" ry="112" fill="none" stroke="#1d2633" stroke-width="13"/><ellipse cx="${x}" cy="540" rx="13" ry="98" fill="none" stroke="${rim}" stroke-width="4"/><path d="M${x} 440V640" stroke="${rim}" stroke-width="2.5"/>`).join("")}`;
  const seatedLegs=`<path fill="${frame}" d="M40 520H200V536H40Z"/>
    <path fill="${trousers}" d="M50 500H190L198 572Q120 586 42 572Z"/>
    <path fill="${trousers}" d="M56 566H106L101 628H62ZM134 566H184L178 628H139Z"/>
    <path fill="#071524" opacity=".28" d="M50 500H190L194 528Q120 540 46 528ZM92 566H106L101 628H90ZM170 566H184L178 628H166Z"/>
    <path d="M60 560L58 640M180 560L182 640" stroke="${frame}" stroke-width="6"/>
    <path d="M44 640H112M128 640H196" stroke="${frame}" stroke-width="9" stroke-linecap="round"/>
    <rect x="54" y="622" width="56" height="18" rx="8" fill="${shoes}"/><rect x="130" y="622" width="56" height="18" rx="8" fill="${shoes}"/>
    ${[70,170].map(x=>`<ellipse cx="${x}" cy="652" rx="9" ry="12" fill="#1d2633"/>`).join("")}
    <path d="M22 502H66M174 502H218" stroke="${frame}" stroke-width="10" stroke-linecap="round"/>`;
  // A power chair, seen from the front: a headrest, a wide back, two thick drive wheels, a motor box and one footplate.
  const powerChair=`<path d="M57 232Q57 218 71 218H169Q183 218 183 232V276Q183 290 169 290H71Q57 290 57 276Z" fill="${frame}"/><path d="M112 286H128V334H112Z" fill="${rim}"/>
    <path d="M38 352Q38 322 68 322H172Q202 322 202 352V540H38Z" fill="${frame}"/><path d="M48 356Q48 334 70 334H170Q192 334 192 356V530H48Z" fill="#46566a"/>
    ${[4,196].map(x=>`<rect x="${x}" y="580" width="40" height="76" rx="15" fill="#1d2633"/><path d="M${x+9} 598H${x+31}M${x+9} 614H${x+31}M${x+9} 630H${x+31}" stroke="#52606f" stroke-width="5" stroke-linecap="round"/>`).join("")}
    <path d="M46 560Q46 546 60 546H180Q194 546 194 560V612Q194 632 174 632H66Q46 632 46 612Z" fill="#2f6690"/><path d="M58 612Q60 622 70 622H170Q180 622 182 612" fill="none" stroke="#9cc6e0" stroke-width="4" stroke-linecap="round"/>`;
  const powerSeat=`<path fill="${frame}" d="M34 520H206V540H34Z"/>
    <path fill="${trousers}" d="M50 500H190L198 572Q120 586 42 572Z"/>
    <path fill="${trousers}" d="M56 566H106L101 628H62ZM134 566H184L178 628H139Z"/>
    <path fill="#071524" opacity=".28" d="M50 500H190L194 528Q120 540 46 528ZM92 566H106L101 628H90ZM170 566H184L178 628H166Z"/>
    <path d="M52 644H188" stroke="${frame}" stroke-width="13" stroke-linecap="round"/>
    <rect x="54" y="622" width="56" height="18" rx="8" fill="${shoes}"/><rect x="130" y="622" width="56" height="18" rx="8" fill="${shoes}"/>`;
  // In front of the arms: the armrests the hands lie on, and the joystick beside one hand.
  const powerFront=`<rect x="6" y="566" width="44" height="17" rx="8" fill="${frame}"/><rect x="190" y="566" width="44" height="17" rx="8" fill="${frame}"/>
    <g class="joystick"><rect x="214" y="550" width="22" height="20" rx="6" fill="#1b222b"/><path d="M225 552V536" stroke="#1b222b" stroke-width="6"/><circle cx="225" cy="530" r="9" fill="#c0563f"/></g>`;
  const guideDog=accessory==="guide-dog"&&!seated?`<g class="guide-dog"><path d="M205 388L184 566M213 388L196 566" stroke="#3a2a1e" stroke-width="5" stroke-linecap="round"/><g transform="translate(-78 -228) scale(1.35)">
    <ellipse cx="182" cy="612" rx="42" ry="21" fill="#c98b4b"/><circle cx="216" cy="590" r="16" fill="#c98b4b"/><path d="M224 580L236 596L226 600Z" fill="#8a5a2e"/>
    <path d="M150 626V652M166 628V652M196 628V652M210 624V652" stroke="#a8713b" stroke-width="7" stroke-linecap="round"/><path d="M142 606Q128 596 126 584" stroke="#c98b4b" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect x="166" y="594" width="34" height="14" rx="4" fill="#d9a520"/><circle cx="222" cy="588" r="2.4" fill="#1b1b1b"/></g></g>`:"";
  const wide={broad:1.14,large:1.27,small:.9}[traits.build];
  const body=wide?'<g class="build-'+traits.build+'" transform="translate('+(120-120*wide).toFixed(1)+' 0) scale('+wide+' 1)">':"<g>";
  // What someone walks with stands in front of them, where their hands rest.
  const metal="#8d9aa8", walkWith=seated?"":traits.mobility==="walker"?`<g class="walk-with"><path d="M34 386V640M206 386V640M34 452H206M34 540H206" fill="none" stroke="${metal}" stroke-width="9" stroke-linecap="round"/><path d="M34 378V400M206 378V400" stroke="#26303c" stroke-width="15" stroke-linecap="round"/><circle cx="34" cy="644" r="12" fill="#26303c"/><circle cx="206" cy="644" r="12" fill="#26303c"/></g>`:traits.mobility==="crutches"?`<g class="walk-with"><path d="M26 300V648M214 300V648" stroke="${metal}" stroke-width="8" stroke-linecap="round"/><path d="M14 306Q26 292 40 304M200 304Q214 292 226 306" fill="none" stroke="#26303c" stroke-width="9" stroke-linecap="round"/><path d="M20 384H44M196 384H220" stroke="#26303c" stroke-width="11" stroke-linecap="round"/><path d="M26 640V652M214 640V652" stroke="#26303c" stroke-width="13" stroke-linecap="round"/></g>`:"";
  const serviceDog=accessory==="service-dog"?`<g class="service-dog" transform="translate(${seated?20:-34} -228) scale(1.35)"><ellipse cx="182" cy="612" rx="42" ry="21" fill="#e0c79a"/><circle cx="216" cy="588" r="17" fill="#e0c79a"/><path d="M226 578Q238 590 230 602L222 590Z" fill="#b99a68"/><path d="M150 626V652M166 628V652M196 628V652M210 624V652" stroke="#cfb383" stroke-width="7" stroke-linecap="round"/><path d="M142 606Q128 596 126 584" stroke="#e0c79a" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="160" y="592" width="42" height="24" rx="6" fill="#2f6fb0"/><path d="M181 597V611M174 604H188" stroke="#fff" stroke-width="4"/><circle cx="222" cy="585" r="2.4" fill="#1b1b1b"/></g>`:"";
  if(serviceDog) svg.setAttribute("overflow","visible");
  if(traits.build==="short"&&!seated) svg.dataset.short="true";
  const small=traits.build==="short"&&!seated, wrap=art=>small?'<g transform="translate(16.8 91.6) scale(.86)">'+art+"</g>":art;
  svg.innerHTML=seated
    ? shadow+(power?powerChair+powerSeat:chairBack+seatedLegs)+'<g class="seated-upper" transform="translate(0 182)">'+body+upper+"</g>"+face+"</g>"+front+(power?powerFront:"")+serviceDog
    : wrap(shadow+body+legs+upper+"</g>"+face+front+walkWith+guideDog+serviceDog);

  return svg;
}

/**
 * Draw a context-specific environment behind a conversation character.
 * @param {string} setting Authored place or activity identifier.
 * @returns {SVGElement} Decorative landscape independent of gameplay state.
 */
/**
 * Draw a place with a few people in it, for cards, thumbnails and story scenes.
 * People are flattened copies of the shared cast: decorative, silent and never animated.
 * @param {string} setting Authored place identifier understood by placeArt.
 * @param {string} cls Class for the outer SVG.
 * @param {string[]} people Up to three authored cast names, drawn left to right.
 * @returns {SVGElement} Decorative scene; aria-hidden like every place drawing.
 */
/** Face shapes for feelings: brows and mouth only, so every character keeps their own look. */
const characterExpressions = {
  happy: { brows: "M92 68Q100 64 108 67M132 67Q140 64 148 68" },
  excited: { brows: "M92 63Q100 58 108 62M132 62Q140 58 148 63", mouth: "M106 107Q120 128 135 107Z", fill: "#52212a" },
  calm: { brows: "M92 68Q100 66 108 68M132 68Q140 66 148 68", mouth: "M110 110Q120 115 130 110" },
  sad: { brows: "M92 70Q100 66 109 62M131 62Q140 66 148 70", mouth: "M108 116Q120 106 133 116" },
  mad: { brows: "M91 63Q101 66 111 71M129 71Q139 66 149 63", mouth: "M109 113Q120 110 131 113" },
  worried: { brows: "M92 67Q101 65 109 61M131 61Q139 65 148 67", mouth: "M109 114Q114 110 120 113Q126 116 131 112" },
  confused: { brows: "M92 66Q100 59 108 63M132 69Q140 68 148 70", mouth: "M110 114Q121 111 132 108" },
  tired: { brows: "M92 70Q100 69 108 70M132 70Q140 69 148 70", mouth: "M112 112Q120 114 128 112", lids: true }
};
/**
 * Show a feeling on a character drawing by changing the brows and mouth.
 * @param {SVGElement} svg From characterIllustration.
 * @param {string} feeling A key of characterExpressions.
 * @returns {SVGElement} The same drawing.
 */
function setExpression(svg, feeling) {
  const shape = characterExpressions[feeling], mouths = svg.querySelectorAll(".avatar-mouth-closed");
  if (!shape || mouths.length < 2) return svg;
  const face = mouths[0].parentNode, ns = "http://www.w3.org/2000/svg";
  face.querySelectorAll(".avatar-expression").forEach(node => node.remove());
  if (shape.mouth) {
    mouths[0].setAttribute("d", shape.fill ? shape.mouth : "M0 0");
    mouths[0].setAttribute("fill", shape.fill || "none");
    mouths[1].setAttribute("d", shape.mouth);
  }
  const brows = document.createElementNS(ns, "path");
  brows.setAttribute("class", "avatar-expression");
  brows.setAttribute("d", shape.brows);
  brows.setAttribute("fill", "none"); brows.setAttribute("stroke", "#2b1d1d"); brows.setAttribute("stroke-width", "4"); brows.setAttribute("stroke-linecap", "round");
  face.append(brows);
  if (shape.lids) {
    const lids = document.createElementNS(ns, "path");
    lids.setAttribute("class", "avatar-expression");
    lids.setAttribute("d", "M91 80Q100 76 109 80M131 80Q140 76 149 80");
    lids.setAttribute("fill", "none"); lids.setAttribute("stroke", "#2b1d1d"); lids.setAttribute("stroke-width", "5"); lids.setAttribute("stroke-linecap", "round");
    face.append(lids);
  }
  svg.dataset.feeling = feeling;
  return svg;
}

function sceneWithPeople(setting, cls, people = [], when, state) {
  // `when` fixes the hour and season, {phase, season}. Without it, the scene follows the clock.
  // `state` is for hobby scenes, such as where the golf ball is (hobby-art.js).
  const svg = placeArt.draw(setting, cls, when, state);
  // People stand on the floor, so a cropped scene keeps the floor (feet, wheels) and trims the ceiling.
  if (people.length) svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
  const spots = hobbyArt.spots(svg.dataset.setting, people.length, state) || [[262, 120], [372, 126], [482, 122]];
  const floor = svg.querySelector(".scene-people") || svg;
  people.slice(0, spots.length).forEach((person, i) => {
    // A person is a cast name, or {name, feeling, doing} for a face and something to do with their hands.
    const name = typeof person === "string" ? person : person.name;
    // The first person holds something that fits the place, unless the scene is about how someone feels.
    const suits = i === 0 && !people.some(p => typeof p === "object") ? characterProps.suits[svg.dataset.setting] : undefined;
    const figure = characterIllustration(name, "listening", undefined, undefined, typeof person === "object" ? person.doing : suits);
    if (typeof person === "object" && person.feeling) setExpression(figure, person.feeling);
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("transform", "translate(" + spots[i][0] + " " + spots[i][1] + ") scale(" + (spots[i][2] || .34) + ")");
    group.setAttribute("class", "scene-person");
    group.dataset.character = figure.dataset.character;
    group.dataset.age = figure.dataset.age;
    group.dataset.mobility = figure.dataset.mobility;
    if (figure.dataset.feeling) group.dataset.feeling = figure.dataset.feeling;
    if (figure.dataset.doing) group.dataset.doing = figure.dataset.doing;
    group.innerHTML = figure.innerHTML;
    // In a story the mouth can open while that person's words are read aloud (acting.js).
    if (!/role-scene/.test(cls)) group.querySelectorAll(".avatar-mouth-open").forEach(node => node.remove());
    // Neighbors wear a scarf outdoors in winter. The player's own look never changes by itself.
    if (svg.dataset.season === "winter" && figure.dataset.character !== "Player") {
      const scarf = document.createElementNS("http://www.w3.org/2000/svg", "g"), colors = ["#c9503f", "#e0a434", "#4f8fd0", "#6a62a6", "#3f8f76"];
      scarf.setAttribute("class", "scene-scarf");
      scarf.setAttribute("transform", "translate(0 " + (/chair/.test(figure.dataset.mobility) ? 182 : 0) + ")");
      scarf.innerHTML = '<path fill="' + colors[(name.charCodeAt(0) + name.length) % colors.length] + '" d="M80 110Q120 140 160 110L168 136Q146 156 116 157L108 216L82 211L88 153Q78 148 72 138Z"/><path d="M84 128Q120 152 158 126M83 201L109 206" fill="none" stroke="#fff6df" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
      group.append(scarf);
    }
    floor.append(group);
  });
  // Pets 2.0: a pet that comes along on outings stands at the edge of outdoor scenes.
  const pet=globalThis.petCare?.load?.();
  if(pet?.bring && pet.kind && ["park","street","crossing","garden","bus","stop"].includes(svg.dataset.setting)) {
    const holder=document.createElementNS("http://www.w3.org/2000/svg","g");
    holder.setAttribute("transform","translate(610 300)");
    holder.innerHTML=petCare.art(pet.kind,petCare.stage(pet.careDays.length));
    svg.append(holder);
  }
  return svg;
}

/**
 * A wide scene banner with people for game and activity screens. Decorative only.
 * @param {string} setting placeArt setting.
 * @param {string[]} people Cast names; "Player" draws the person's own avatar.
 * @returns {HTMLElement} div.game-stage holding the scene.
 */
function gameStage(setting, people, state) {
  const stage = document.createElement("div");
  stage.className = "game-stage";
  stage.setAttribute("aria-hidden", "true");
  stage.append(sceneWithPeople(setting, "game-scene", people, undefined, state));
  return stage;
}

/** The drawing of a place, behind the people. */
function characterBackdrop(setting) {
  return placeArt.draw(setting);
}

/**
 * Crop a character drawing. Seated wheelchair users sit lower in the frame, so head and upper-body crops
 * (anything shorter than the full figure) move down with them.
 * @param {SVGElement} svg From characterIllustration.
 * @param {string} box viewBox in the standing figure's coordinates.
 * @returns {SVGElement} The same element, cropped.
 */
function cropCharacter(svg, box){
  const [x,y,w,h]=box.split(" ").map(Number);
  const shift=h>=600 ? 0 : /chair/.test(svg.dataset.mobility) ? 182 : svg.dataset.short ? 80 : 0;
  svg.setAttribute("overflow","hidden");
  svg.setAttribute("viewBox",[x,y+shift,w,h].join(" "));
  return svg;
}

/** Reuse the same face and clothing on compact cards and in the scene. */
function characterPortrait(name){
  const svg=cropCharacter(characterIllustration(name,"listening"),"10 0 220 208");
  svg.classList.add("practice-portrait");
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
  // Mark the person speaking now; everyone else stops.
  for (const avatar of document.querySelectorAll("#screen .character-illustration[data-character]")) {
    avatar.dataset.speaking = String(!!name && avatar.dataset.character === name);
  }
}
