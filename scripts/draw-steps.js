"use strict";
/**
 * draw-steps.js — Draws the steps of a picture trip, including alternate paths, into one sheet, without a browser,
 * and lists what is wrong with it. For whoever builds one and can't open the live site:
 *
 *   node scripts/draw-steps.js elevator            draws steps-elevator.svg and prints every step in words
 *   node scripts/draw-steps.js elevator wheelchair the same for a player who uses a wheelchair (or power-chair)
 *   node scripts/draw-steps.js smokeAlarm power-chair prosthetic-arm   show how the hands cover the ears
 *   node scripts/draw-steps.js room breakroom      an empty room with a grid, to find where things are
 *
 * It draws and measures. It is not a test run. tests/draw-steps.test.js uses the same measurements in GitHub Actions.
 */
const fs = require("fs"),
  path = require("path"),
  vm = require("vm");
const root = path.join(__dirname, "..");
const { labelBox, badge } = require("../src/ui-hobby-play.js");

/** Each trip: the group in src/loader.js, what opens it, and presses that show every step. Add a new trip here. */
const TRIPS = {
  lostKeys: {
    open: "openLostKeys",
    counts: [{ words: /two new keys/, prop: "key", count: 2 }],
    presses: "look robin omar next omar cost come omar id next walt robin hook",
    also: [
      "think walt cafe next search extra text come alone his mine held next robin box clip",
      "look robin step next omar extra come omar vouch stop",
      "look robin step next search extra come alone id agree",
      "look robin step next robin cost come omar his vouch next wait robin sign",
      "look robin step next search cost no",
      "look robin step next omar extra text no",
      "look robin step next omar cost come alone his keep",
      "look robin step next omar cost come omar his keep",
      "think walt step next search cost no"
    ]
  },
  poolDay: {
    open: "openPoolDay",
    presses: "stall read steps next move swim wall break next out steps desk say",
    also: [
      "family ask lift next ask swim float shallow next ask lift sofia lead",
      "home read steps next sam swim wave nia next out help sofia note lead",
      "stall read steps next move swim wall break next out lift desk note",
      "stall read steps next move swim wall break next ask steps sofia bench",
      "stall read steps next move swim wall break next out help desk boss wait",
      "stall read steps next move deck back wall break next out steps desk boss ask",
      "stall read steps next sam deck stay",
      "stall read steps next move swim wall break next out steps sofia note bench"
    ]
  },
  powerOut: {
    open: "openPowerOut",
    presses: "torch window call next shelf unplug cards next back nine fridge",
    also: ["phone omar help next quick off radio next warn power plug", "torch app robin next ice ask bed next back store robin"]
  },
  flyKite: {
    open: "openFlyKite",
    presses: "hill wait nod more next call still no next help ask car",
    also: ["field snack count tug next go down higher next reel inside cafe", "hill try now hold next wave nia space next bundle ask car"]
  },
  karaoke: {
    open: "openKaraoke",
    presses: "songs slow alone watch next ready sing la end next cheer clap fun stage",
    also: [
      "songs fast nia drink next ready duet hey mic next cheer hands notes seat",
      "songs funny alone drink next minute sing dance stop next cheer join loud door",
      "songs slow shake drink next minute table next listen seat",
      "songs funny nia watch next ready duet la stop next cheer hands loud stage",
      "songs fast alone watch next minute duet dance end next cheer join fun door",
      "songs slow alone off next table next listen door",
      "songs funny nia off next hall next stay",
      "songs fast shake off next hall next wave",
      "songs fast shake watch next ready band end",
      "songs funny shake drink next minute band stop",
      "songs funny alone watch next pass hall next stay",
      "skip next table next hall stay",
      "hall next together next wave",
      "hall next hall next stay"
    ]
  },
  findGroup: {
    open: "openFindGroup",
    presses: "whale card next signs whale stay cue next hear send go",
    also: [
      "ask clock photo next signs clock rest next hear quiet",
      "clock none next signs desk point leave next wait",
      "whale photo next signs desk walk tell stay together next quiet",
      "whale none next desk here rest next hear wait",
      "clock card next text meet check leave next hear send cancel",
      "ask whale card next text fossils retry rest",
      "clock photo next text desk here stay cue",
      "whale none next signs whale leave",
      "clock card next signs clock stay together",
      "whale none next text meet check rest",
      "clock photo next text meet switch leave",
      "whale card next text fossils desk walk rosa rest"
    ]
  },
  otherHelper: {
    open: "openOtherHelper",
    presses: "say reason wait next when part lunch next both no bea quiet keep",
    also: [
      "note private shoes drew next part quiet next bea fun try socks stop unsure",
      "pause myself next boss today next kofi days more",
      "pause note reason myself next boss always next both fun later more",
      "note private wait next when boss today next both no later none",
      "say private myself next when all next bea no none",
      "say reason shoes robin next part show next both days kofi nothing keep",
      "say reason shoes me next when all next kofi fun try quiet stop none"
    ]
  },
  letMeTry: {
    open: "openLetMeTry",
    presses: "try towel back next step stop ask next one swap cold return",
    also: [
      "both job next okay beside next door all why",
      "him stir next stop done next none",
      "try show both job next step leave next one fine enough",
      "try show copy back next stop ask next one swap all keep",
      "try show him stir next okay stop beside next door cold why",
      "try him stir next okay stop beside next door cold keep"
    ]
  },
  brokenTalker: {
    open: "openBrokenTalker",
    presses: "hold show yes wait next card yesno longer next nia private borrow few joke",
    also: [
      "board plug cable next me board again time unsure next maker borrow mine",
      "show own leave next nia draw touch longer next maker use teach",
      "board eat next card draw again unsure next nia use copy",
      "hold plug wait next me yesno time longer next maker borrow few name",
      "board eat next card yesno unsure next maker borrow few stop",
      "board more paper help next card yesno unsure next maker borrow layout match date renew back check repaired",
      "board more screen later next me yesno longer next nia borrow layout paper date keep",
      "board more paper later next nia yesno unsure next maker borrow layout match date renew pending",
      "board more screen help next card yesno unsure next maker borrow layout match date renew back borrowed",
      "board eat next me yesno unsure next maker use missing meals point again time point rest",
      "board eat next me yesno unsure next maker use missing time again meals point open"
    ]
  },
  camping: {
    open: "openCamping",
    presses: "light jacket snack sit next listen look clap lock next water feel more feel stars",
    also: [
      "pillow plugs bear tent next look watch omar next ask more feel sleep",
      "cards book radio sit next wake clap car next water more feel home",
      "light book bear path next wake watch lock",
      "pillow plugs radio path",
      "light jacket radio tent",
      "light plugs bear sit"
    ]
  },
  dogWalk: {
    open: "openDogWalk",
    presses: "ask leash grass next look time side next chase call treat home tell",
    also: [
      "leash evening next yes enough next help slow on",
      "no next no next call treat sit",
      "ask no next look no next chase help treat home later"
    ]
  },
  fairDay: {
    open: "openFairDay",
    inFront: [
      // The car's rim and its yellow bar are in front of the player on purpose, at the top of the wheel.
      { words: /The wheel stops|looks so small|You hold the bar/, shape: 'width="292" height="20" fill="#1b2150"' },
      { words: /The wheel stops|looks so small|You hold the bar/, shape: 'width="280" height="9" fill="#fdca5c"' }
    ],
    presses: "wheel look next play top more low bear next stay ears",
    also: [
      "wheel hold next nia kite next rest stay back",
      "wheel down next play low snack lemonade next home nia",
      "carousel horse more next snack popcorn next rest home bus",
      "carousel dragon off next snack keep next stay home wait",
      "watch wave next play top more top kite",
      "watch photo next nia bear next rest quiet"
    ]
  },
  shareScreen: {
    open: "openShareScreen",
    // Dana's message pops up over the shared photo on purpose: that's what the others would see.
    coversFaces: [/Dana’s message pops up/],
    presses: "all one space next stop private quiet next who share stop dana",
    also: [
      "one dogs next close fine enough next hang call",
      "tell space next on tell quiet next share stop rest",
      "all stop dogs next stop tell enough next who hang rest",
      "all fine space",
      "round 4: mail whole film ask together next who keep cover both next wait offer point press",
      "round 4: ask face next cover talk next offer say more",
      "round 4: whole face next keep same next wait longer",
      "round 5: cover alone"
    ]
  },
  lostPhone: {
    open: "openLostPhone",
    presses: "bag ring sofa spot next back desk card lock next who block wait tell pin",
    also: [
      "think sofa loud next minute desk know number next quiet stop",
      "ring sofa same next desk none work next quiet wait go photo",
      "ring sofa same next desk none stay",
      "think sofa same next desk none note",
      "ring sofa same next desk know later",
      "round 4: strip blue no star yes dana next closer corner next rosa company nia",
      "round 4: paper star yes board next first photo other next nia rest",
      "round 4: hands blue yes sit next first corner leave next company rosa rest",
      "round 5: second unsure",
      "round 5: second photo"
    ]
  },
  shouldAnswer: {
    open: "openShouldAnswer",
    presses: "link close report next no call warn next other yes all down",
    also: [
      "look delete next call done next yes friends leave",
      "ask report next no quiet next no",
      "link ask delete next call warn next yes mind",
      "round 4: one both cut show next few nine write",
      "round 4: both cut nia next few three",
      "round 4: keep next gone",
      "round 4: both keep next same"
    ]
  },
  loudWork: {
    open: "openLoudWork",
    presses: "radio point lot next phones more breaks keep next card stay back",
    also: [
      "light else beeps say little next corner other phones other breaks other next go water talk",
      "light say some next breaks more corner more ask next card back",
      "radio say lot next corner keep next go stay home",
      "light say some next phones more corner other breaks ask",
      "round 4: compare adjust next turns try apart try agree",
      "round 4: compare same",
      "round 4: stop",
      "round 5: apart other decline",
      "round 5: apart try decline"
    ]
  },
  myRide: {
    open: "openMyRide",
    presses: "mine who in buckle next check no inside next down keep ask",
    also: [
      "mine card in buckle next who no tell next phones talk share",
      "mine who in buckle next who check inside next down quiet out",
      "mine who skip",
      // The plan changed (531, 534, 535): every choice on the way.
      "mine who in buckle next who check no tell next down keep ask next side who in front",
      "mine who in buckle next who check no tell next down keep ask next side who in back",
      "mine who in buckle next who check no tell next down keep ask next side rebook",
      "mine who in buckle next who check no tell next down keep ask next side who rebook"
    ]
  },
  planMeeting: {
    open: "openPlanMeeting",
    presses: "listen card like next mean draw films next read change next first say ask mine next read again differ jamie",
    also: [
      "ask loud next easy friends next home call",
      "card unsure next draw same next now call",
      "listen after next easy films next read notyet",
      "ask like next easy films next home write",
      "ask like next easy films next now friend",
      // My item first (596, 597), then what Jamie wrote down (598–600).
      "round 4: time card group",
      "round 4: order say mine",
      "round 5: look point own me",
      "round 5: read point leave nobody"
    ]
  },
  interviewRide: {
    open: "openInterviewRide",
    presses:
      "write check wait next together pickup arrive soon change later book next help van short meet next morning check friends nia yes earlier",
    also: [
      "check day think next alone arrive soon book next call van switch",
      "write pass next together arrive later hold next text short reschedule cancel",
      "day pass next alone day think next text reschedule keep van switch",
      "check wait next alone arrive soon hold",
      "round 4: afternoon check friends nia change sam yes keep",
      "round 4: morning check video",
      "round 4: afternoon defer"
    ]
  },
  interviewDay: {
    open: "openInterviewDay",
    presses: "outside desk breathe next minute again say hours next can show next names shelf",
    also: [
      "home day next pictures help next why need",
      "desk notes next again later none leave next tell show",
      "desk time next again pictures hours",
      "outside home left",
      "round 2: again later hours showWork",
      "round 2: again later help answer",
      "round 4: one towels",
      "round 4: names skip",
      "round 4: pause"
    ]
  },
  myDoor: {
    open: "openMyDoor",
    presses: "ask office later next no no next think trust together",
    also: [
      "quiet next tomorrow next no go trust",
      "ask wait office let next visit next no trust go",
      "ask wait later next no five next think go rest",
      // Someone else came (546–548), not my parcel (549) and a visit on the porch (550).
      "ask office later next no porch next think trust together next office unsure next back",
      "quiet next tomorrow next no go trust next office wait let sink next office",
      "quiet next tomorrow next no go trust next office wait let ask",
      "quiet next tomorrow next no go trust next another",
      "quiet next tomorrow next no go trust next office wait another"
    ]
  },
  haircut: {
    open: "openHaircut",
    presses: "photo scissors next hand rest next say stop mirror ears keep card off card cut comb card check alone finish",
    also: [
      "photo hear scissors",
      "say yes next stop headphones next fine even",
      "little scissors next hand more next fine stop",
      "photo scissors next hand headphones",
      "round 4: chin trim word loose cut comb word check alone adjust",
      "round 4: ears change chin keep card loose leave",
      "round 4: ears trim word off word leave"
    ]
  },
  smokeAlarm: {
    open: "openSmokeAlarm",
    presses: "window next out call next help",
    also: ["ears window next out neighbor next change", "out neighbor", "out call"]
  },
  orderCounter: {
    open: "openOrder",
    presses: "order soup here next ask check next tell next menu soup packed next give change point mine roll",
    also: [
      "ask sandwich go next ask other next eat",
      "time ready order salad here next ask check next leave leave",
      "order salad go",
      "order soup go",
      "order sandwich here",
      "order salad go next ask check next tell next menu salad stay next give keep mine less",
      "order salad go next ask check next tell next menu salad packed next give change mine less",
      "order salad go next ask check next tell next leave next give keep mine roll"
    ]
  },
  callWork: {
    open: "openCallWork",
    presses: "tell call sick next text clock next ask yes",
    also: [
      "tell text sick next text clock next ask again",
      "tell with sick next text clock next ask help more record pat next private manager yes",
      "round 4: pat",
      "round 4: record wait",
      "round 5: private wait",
      "round 5: private manager keep"
    ]
  },
  lendMoney: {
    open: "openLendMoney",
    presses: "when yes next first firm next no later trust bank next lend write next ok ok",
    also: [
      "no next yes next together later bank trust",
      "yes next no time next together later bank private",
      "when no next no firm next no later trust alone",
      "no next yes next no later bank private next gift sit next less ok ok",
      "no next yes next no later bank private next gift welcome next ok one ok",
      "no next yes next no later bank private next lend ok next ok later",
      "no next yes next no later bank private next lend when next no",
      "no next yes next no later bank private next no"
    ]
  },
  strangeCall: {
    open: "openStrangeCall",
    presses: "answer hang card next delete block next bank trust wallet",
    also: ["let next show help next trust bank wallet", "answer ask card next delete help next bank later wallet", "answer hang stop"]
  },
  joinIn: {
    open: "openJoinIn",
    presses: "watch over card drink back play next when later next no next private",
    also: [
      "over wave wait watch next ok else next wave next game",
      "over hi wait play next when home next hug next game",
      "watch stay bye next quiet ines break next no space near far near next private",
      "watch stay leave next quiet kwame next wave space far next game",
      "over card wait once handBack next quiet break",
      "over card wait play nia point",
      "over hi wait play sam tell"
    ]
  },
  firstShift: {
    open: "openFirstShift",
    presses: "clock wear read ask start next ask again try retry next sign tell minute ready broom",
    also: [
      "clock wear start next ask try show next tell ok broom more wait leave",
      "round 4: check wait check accept swept fill pass next picture switch large silent repeat watch forward repeat watch back forward try print answer resume peel",
      "round 4: check accept swept fill fill pass",
      "round 4: check accept swept fill fill fill",
      "round 5: picture silent forward try print later resume peel"
    ]
  },
  laundryTrip: {
    open: "openLaundryTrip",
    presses: "empty cap pay read check dryer fold next ask use next tell move use",
    also: [
      "empty cap pay music check dryer home",
      // A refund (553), and two loads: a scarf, the token and the dryers (551, 552, 554, 555).
      "empty cap pay read check dryer fold next ask use next tell refund next towels ray back 5 wait",
      "empty cap pay read check dryer fold next ask use next tell move use next shirts found back 5 home"
    ]
  },
  checkIn: {
    open: "openCheckIn",
    presses:
      "desk card write chair wait go next wait ask quiet go next ask trust " +
      "next new other friday wait interpreter hold next wait change text next picture number window start answer next show yes yes copy",
    also: [
      "desk say say plant wait go next ask day next ask no",
      "desk say write chair wait go next ask here go next ask sign",
      "desk card say plant wait go next wait wait go",
      // The visit has moved (581, 582, 584), and the ride home (585).
      "round 4: new later",
      "round 4: new fits ride",
      "round 4: new other monday keep nobody",
      "round 4: new other friday wait interpreter open next change keep",
      "round 5: keep",
      // A new door, a number and Lena (583, 586, 587), then a name and two forms (588–590).
      "round 6: meet name door all stay",
      "round 6: meet number door alone pass",
      "round 6: picture name window all out",
      "round 6: picture number window start why next say yes copy no",
      "round 7: show yes no yes"
    ]
  },
  payCheckout: {
    open: "openPayCheckout",
    presses: "end belt card cover take next remove chicken pay next show take next ask keep paper card look take next ask coffee",
    also: [
      "end belt cash count take next remove coffee pay next home next ask skip box card look take next ask home",
      "end belt cash put take next remove chicken swap coffee swap shampoo pay next home next ask keep none card look take next wait",
      "end belt card cover take next remove chicken pay next home next ask keep box card look take",
      "end belt card cover take next remove chicken pay next home next skip none card look take"
    ]
  },
  crossStreet: {
    open: "openCrossStreet",
    presses:
      "stop press wait left right left check go left right left go next stop press wait left right left check go left right left go next stop press wait left right left check wait go left right left go next stop press wait left right left check go left right left go"
  },
  rideBus: {
    open: "openRideBus",
    presses: "watch wait board pay seat ride ring ride off next watch board pay pole ride ride ring ride off",
    also: [
      "watch wait board pay usual ring ride off next watch board pay seat ride ride ride ring ride off",
      "watch wait wait watch board pay usual ring ride off next watch wait watch board",
      // The day things change (521–525), with every choice on the way.
      "feet: watch wait board pay usual ring ride off next watch board pay seat ride ride ring ride off next ask follow watch wait board pay seat ready off",
      "wheels: watch wait board pay usual ring ride off next watch board pay seat ride ride ring ride off next follow watch wait ask wait watch board pay pole ready off"
    ]
  },
  elevator: {
    open: "openElevator",
    presses: "up wait in 3 stay off next down wait in 1 off next up in 2 help practice say wait off",
    also: [
      "up wait in 3 off up in 3 off",
      // Down to parking (536–540): another way, going first, waiting together.
      "up wait in 3 stay off next down wait in 1 off next up in 2 help practice say wait off next ask right down go in card ride stay off",
      "up wait in 3 stay off next down wait in 1 off next up in 2 help practice say wait off next right down together in ask ride stay off",
      "up wait in 3 stay off next down wait in 1 off next up in 2 help practice say wait off next ask ramp"
    ]
  }
};
/** The picture's own units. On the narrowest phone we test, a finger needs about 96 of them. */
const WIDE = 720,
  HIGH = 436,
  FINGER = 96;

/** Everyone in town who can be drawn, filled in by the first world. */
let cast, traits;
/** What the player can bring that isn't a way of moving, but takes room or must stay in sight. */
const AIDS = ["guide-dog", "board", "device"];

/** Just enough of a page for the drawing code: things can be made, filled and put inside each other. */
class Node {
  constructor(tag) {
    Object.assign(this, { tag, attributes: {}, dataset: {}, innerHTML: "", textContent: "", children: [] });
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
    this.style = { setProperty() {} };
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  append(...nodes) {
    this.children.push(...nodes);
    /** The part as text, with its settings and everything inside it. */
    for (const n of nodes) if (n instanceof Node) this.innerHTML += n.outerHTML;
  }
  get outerHTML() {
    const list = Object.entries(this.attributes).map(([k, v]) => ` ${k}="${String(v).replace(/"/g, "&quot;")}"`);
    return `<${this.tag}${list.join("")}>${this.innerHTML}</${this.tag}>`;
  }
  closest() {
    return new Node("div");
  }
  cloneNode() {
    return this;
  }
  querySelector() {
    return null;
  }
  querySelectorAll() {
    return [];
  }
}
// Things a real page can do that a drawing doesn't need. They do nothing here.
for (const name of ["prepend", "remove", "replaceChildren", "addEventListener", "focus"]) Node.prototype[name] = () => {};
Node.prototype.contains = () => false;

/** A small world of its own for the app's files, with the drawing code already in it. */
function world(mobility, arms) {
  const page = {
    document: {
      createElementNS: (_, tag) => new Node(tag),
      createElement: tag => new Node(tag),
      body: new Node("body"),
      querySelector: () => null
    },
    matchMedia: () => ({ matches: false }),
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    localStorage: { getItem: () => null, setItem() {} },
    reduceMotion: true,
    el: (tag, text) => Object.assign(new Node(tag), { textContent: text || "" }),
    button: text => Object.assign(new Node("button"), { textContent: text })
  };
  page.globalThis = page.window = page;
  vm.createContext(page);
  /** Runs one of the app's files in this small world. */
  const run = file => vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), page, { filename: file });
  // The files that draw people, places and things, in the order the app loads them.
  for (const file of [
    "character-props",
    "avatar",
    "places-outdoors",
    "hobby-art",
    "clothes",
    "ui-character",
    "places-art",
    "town-art",
    "ui-hobby-play"
  ])
    run(`src/${file}.js`);
  // A guide dog, a talk board or a device is chosen like a way of moving here, so every trip can be drawn with one (885).
  const accessory = AIDS.includes(mobility) ? mobility : undefined;
  if (mobility || arms)
    vm.runInContext(
      `globalThis.practiceAvatarProfile = avatarKit.sanitize(${JSON.stringify({ mobility: accessory ? "walking" : mobility, arms, accessory })})`,
      page
    );
  // Each person drawn carries their name in a comment, so problems() can tell who is in the picture.
  const drawPerson = page.characterIllustration;
  page.characterIllustration = (name, ...rest) => {
    const figure = drawPerson(name, ...rest);
    figure.innerHTML = `<!--who:${name}-->` + figure.innerHTML;
    return figure;
  };
  cast ||= vm.runInContext("Object.keys(avatarPalettes)", page);
  traits ||= vm.runInContext("Object.fromEntries(Object.entries(avatarPalettes).map(([name, p]) => [name, p[5] || {}]))", page);
  return { page, run };
}

/**
 * Some rooms, such as the break room, load with the town. Without them the app draws a living room instead, and nothing says so.
 * This world has every room, so it has to ask.
 */
function lateRoom(name, kind) {
  const { rooms } = require("../src/town-art.js"),
    loader = require("../src/loader.js");
  return Object.hasOwn(rooms, kind) && !loader.order(name).includes("townArt")
    ? `${name}: the room "${kind}" loads with the town. Add "townArt" to what ${name} needs in src/loader.js.`
    : "";
}

/** Goes through a trip. Each step has its words, its picture and what can be touched. */
function walk(name, mobility, firstRound, arms) {
  const trip = TRIPS[name],
    loader = require("../src/loader.js"),
    { page, run } = world(mobility, arms),
    steps = [];
  let act,
    chooseRound,
    names,
    words = "";
  page.tellSteps = {
    open: () => ({
      stage: new Node("div"),
      side: new Node("div"),
      keys: new Node("details"),
      dialog: new Node("dialog"),
      tell: t => (words = t)
    }),
    /** Records each drawn step: its label, picture, targets, message and close view. */
    travelPicture(stage, keys, press) {
      act = press;
      return (label, art, targets, message = "", near = "") =>
        steps.push({
          label,
          art,
          targets,
          message,
          mobility,
          inFront: trip.inFront,
          coversFaces: trip.coversFaces,
          counts: trip.counts,
          ...(near && { near })
        });
    },
    pickRound(keys, labels, begin) {
      names = labels;
      chooseRound = begin;
    },
    played() {}
  };
  vm.runInContext("Object.assign(hobbyPlay, tellSteps)", page);
  const draw = page.sceneWithPeople;
  page.sceneWithPeople = (kind, ...rest) => {
    const late = lateRoom(name, kind);
    if (late) throw Error(late);
    return draw(kind, ...rest);
  };
  // The groups it needs, except those that are here already.
  for (const group of loader.order(name).filter(g => g !== "hobbyBase" && g !== "townArt")) loader.lazy[group].forEach(run);
  // A direct round must open on the same picture and words as the long way through.
  if (firstRound !== undefined) {
    vm.runInContext(trip.open + "()", page);
    if (!names?.[firstRound]) throw Error("Unknown round");
    chooseRound(firstRound);
    return [{ ...steps.at(-1), words }];
  }
  // Replay optional paths from the start. Shared steps appear only once in the sheet. A path that starts with "wheels: " is
  // only for a player who uses a wheelchair, and "feet: " only for one who doesn't, where a trip has steps only one of them
  // meets, such as a bus with no room for a chair. "round 5: " starts at that round, so a path can leave out the ones before it.
  const seated = /wheelchair|power-chair/.test(mobility || "");
  // The main way through first, and then the others, each from a fresh start.
  for (const listed of [trip.presses, ...(trip.also || [])]) {
    const [, only, round, path] = listed.match(/^(?:(wheels|feet): )?(?:round (\d+): )?(.*)$/);
    if (only && (only === "wheels") !== seated) continue;
    vm.runInContext(trip.open + "()", page);
    steps.at(-1).words = words;
    if (round) {
      chooseRound(round - 1);
      steps.at(-1).words = words;
    }
    // One press at a time. A press that doesn't lead on is a mistake in the list above.
    for (const press of path.split(" ")) {
      const before = steps.length;
      act(press);
      if (steps.length === before) throw Error(`${name}: "${press}" doesn't lead on. It says: ${words}`);
      steps.at(-1).words = words;
    }
  }
  if (!trip.also) return steps;
  const unique = new Map();
  // The same step reached in two ways is drawn once.
  for (const step of steps) unique.set(JSON.stringify(step), step);
  return [...unique.values()];
}

/**
 * A button where someone acts right there, such as “Omar says”, when that person is neither drawn nor in the words. Buttons
 * such as “Tell Robin” or “Ask Dana” are fine: the player calls or writes to someone who is somewhere else.
 */
function missingPeople(step) {
  if (typeof step.art !== "string" || !cast) return [];
  const drawn = new Set([...step.art.matchAll(/<!--who:([^>]+?)-->/g)].map(m => m[1])),
    acts = who => new RegExp(`^${who} (says|helps|shows|tells|asks|opens|pays|reads|drives|does)\\b`);
  return step.targets.flatMap(t =>
    cast
      .filter(who => t.tag && acts(who).test(t.tag) && !drawn.has(who) && !(step.words || "").includes(who))
      .map(who => `"${t.tag}" names ${who}, who isn't in the picture or the words`)
  );
}

/**
 * A thin bar drawn in front of a player who sits in a wheelchair, across the lap from one side to the other, like a bench seat
 * that should stand behind. Small things in the hands or on the lap and see-through shades are fine. A trip can name a bar
 * that is in front on purpose under `inFront`: which steps (by their words) and which shape (part of its tag). Any other bar
 * in that trip is still reported.
 */
/**
 * How deep a tag sits in groups that move what they hold: an <svg>, or a group with a transform. A group that only marks
 * something, such as a sign or a key that a focused picture keeps bright, keeps the same positions, so it doesn't count.
 * `nest` follows one picture from where a scan starts and returns the new depth for each group tag.
 */
const marksOnly = tag => /^<g(?: data-[\w-]+="[^"]*")*>$/.test(tag);
/** Follows the group tags of one picture; see the note above marksOnly. */
function nest() {
  const moves = [];
  let depth = 0;
  return tag => {
    if (tag.startsWith("</")) depth -= moves.pop() ?? 1;
    else {
      const moving = marksOnly(tag) ? 0 : 1;
      moves.push(moving);
      depth += moving;
    }
    return (depth = Math.max(depth, 0));
  };
}

/** Flat shapes drawn across a seated player's lap, after the player in the same picture. */
function lapBars(step) {
  if (typeof step.art !== "string" || !/wheel|chair/.test(step.mobility || "")) return [];
  const art = step.art.replace(/<(?:g|svg)\b[^>]*\/>/g, ""),
    at = art.indexOf('<g data-player="true" transform="translate(');
  if (at < 0) return [];
  const [tx, ty, s] = art
    .slice(at)
    .match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/)
    .slice(1)
    .map(Number);
  const middle = tx + 120 * s,
    floor = ty + 650 * s,
    lap = [floor - 0.36 * 650 * s, floor - 0.12 * 650 * s];
  // Find where the player's own group ends, then look at what is drawn after it at the same level.
  // A picture inside the picture, such as a photo on a phone, is its own <svg> or <g>, with its own coordinates.
  const tags = /<(?:g|svg)\b[^>]*>|<\/(?:g|svg)>|<rect [^>]*>/g,
    bars = [],
    level = nest();
  let depth = 0,
    after = false;
  tags.lastIndex = at;
  // Every shape drawn after the player, looking for one that crosses the lap.
  for (let m; (m = tags.exec(art));) {
    if (m[0].startsWith("<rect")) {
      if (!after || depth > 0 || /rgba|opacity/.test(m[0])) continue;
      const [x, y, w, h] = ["x", "y", "width", "height"].map(k => Number(m[0].match(new RegExp(` ${k}="([-\\d.]+)"`))?.[1]));
      if (h <= 32 && w <= 400 && x < middle - 20 && x + w > middle + 20 && y < lap[1] && y + h > lap[0]) bars.push(m[0]);
    } else {
      depth = level(m[0]);
      if (depth === 0 && !after) after = true;
    }
  }
  return bars;
}

/** The warning for that, unless the trip says the shape belongs in front. */
function acrossTheLap(step) {
  const allowed = (step.inFront || []).filter(({ words }) => words.test(step.words || ""));
  return lapBars(step).some(bar => !allowed.some(({ shape }) => bar.includes(shape)))
    ? ["Something is drawn across the seated player’s lap"]
    : [];
}

/** A quote said by someone: “…,” says Omar, “…,” Omar says, or Omar says, “…”. */
const quoted = who => new RegExp(`[,?!]” (says|asks) ${who}\\b|[,?!]” ${who} (says|asks)\\b|\\b${who} (says|asks),? “`);

/**
 * Someone on a voice call has a caller card, and someone in a card isn't also standing in the room (890). A text needs no card,
 * and neither does the big phone screen, which shows the call itself.
 */
function callers(step) {
  if (typeof step.art !== "string" || !cast) return [];
  /** How often someone is drawn in this step, as a caller or in the room. */
  const count = (mark, who) => step.art.split(`<!--${mark}:${who}-->`).length - 1,
    words = step.words || "",
    call = /\b(on the phone|calls?|called|calling|hang up|hangs up|answers the phone)\b/i.test(words),
    sentences = words.split(/(?<=[.!?]”?)\s+/),
    bigPhone = step.art.includes('rect x="206" y="8" width="504" height="288"');
  const found = [];
  // Everyone in the cast: on the phone or in the room, never both, and there when they speak.
  for (const who of cast) {
    const cards = count("caller", who),
      inRoom = count("who", who) - cards;
    if (cards && inRoom) found.push(`${who} is on the phone and in the room at once`);
    else if (call && !bigPhone && !cards && !inRoom && sentences.some(s => quoted(who).test(s)))
      found.push(`${who} talks on the phone without a caller card`);
  }
  return found;
}

/**
 * Someone quoted in the step's words (“…,” says Omar) who isn't drawn and isn't somewhere else: on the phone, in a text or a
 * call, through the door, or on the way out. Speakers from earlier steps and summaries without quotes don't count.
 */
function unseenSpeakers(step) {
  if (typeof step.art !== "string" || !cast) return [];
  const drawn = new Set([...step.art.matchAll(/<!--who:([^>]+?)-->/g)].map(m => m[1])),
    words = step.words || "",
    away =
      /\b(phone|calls?|called|calling|texts?|texted|writes|wrote|message|voicemail|app|video|hang up|hangs up|through the door|on (his|her|their) way out|before you (go|leave))\b/i;
  if (away.test(words) || step.art.includes('rect x="206" y="8" width="504" height="288"')) return [];
  const sentences = words.split(/(?<=[.!?]”?)\s+/);
  return cast
    .filter(who => !drawn.has(who) && sentences.some(s => quoted(who).test(s)))
    .map(who => `${who} speaks here but isn’t in the picture`);
}

/**
 * A box drawn over someone's face: a sign, a note, a card or a speech bubble in the wrong place. Each person's face is worked
 * out from where their figure is drawn (seated people sit lower), and only solid boxes drawn after them count. See-through
 * glass, outlines and shading are fine, and so are people drawn inside something else, such as a driver in a van. A trip
 * can name steps where a box covers a face on purpose under `coversFaces`.
 */
/**
 * Who stands in front of whom (883, 885). Someone drawn later over another person must not hide that person's face or
 * what they use: a talk board or device, a walker, crutches, a guide dog or a chair. Only people drawn straight into the
 * picture count, as in coveredFaces. Boxes are in the figure's own units (240 by 650, standing).
 */
function crowding(step) {
  if (typeof step.art !== "string" || !traits) return [];
  const art = step.art.replace(/<(?:g|svg)\b[^>]*\/>/g, ""),
    found = new Set(),
    people = [];
  const re =
    /<g(?: data-player="true"| data-person="[^"]*")? transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)"><!--who:([^>]+?)-->/g;
  // Everyone in the picture, from the back to the front.
  for (let p; (p = re.exec(art));) {
    const outer = nest();
    let level = 0;
    // Is it inside another picture? Each opening tag goes in and each closing tag goes out.
    for (const m of art.slice(0, p.index).matchAll(/<(?:g|svg)\b[^>]*>|<\/(?:g|svg)>/g)) level = outer(m[0]);
    if (level > 0) continue;
    const [tx, ty, s] = p.slice(1, 4).map(Number),
      name = p[4],
      own =
        name === "Player"
          ? AIDS.includes(step.mobility)
            ? { accessory: step.mobility }
            : { mobility: step.mobility }
          : traits[name] || {},
      seated = /wheelchair|power-chair/.test(own.mobility || ""),
      lift = seated ? 182 : 0,
      box = ([l, t, r, b]) => ({ left: tx + l * s, top: ty + t * s, right: tx + r * s, bottom: ty + b * s });
    const aids = [];
    if (own.accessory === "board") aids.push(["talk board", box([62, 226 + lift, 178, 310 + lift])]);
    if (own.accessory === "device") aids.push(["talk device", box([80, 214 + lift, 160, 276 + lift])]);
    if (own.accessory === "guide-dog" && !seated) aids.push(["guide dog", box([184, 388, 290, 566])]);
    if (own.mobility === "walker") aids.push(["walker", box([34, 386, 206, 640])]);
    if (own.mobility === "crutches") aids.push(["crutches", box([10, 300, 230, 640])]);
    if (seated) aids.push(["chair", box([0, 330, 240, 650])]);
    people.push({
      who: name === "Player" ? "the player" : name,
      at: p.index,
      face: box(seated ? [75, 212, 165, 297] : [75, 30, 165, 115]),
      body: box([52, seated ? 200 : 20, 188, 650]),
      aids
    });
  }
  /** How much of `b` is behind `a`, from 0 to 1. */
  const share = (a, b) =>
    (Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
      Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))) /
    ((b.right - b.left) * (b.bottom - b.top));
  // Each person with everyone who stands in front of them.
  for (const [i, back] of people.entries())
    // Everyone drawn after this person stands in front of them.
    for (const front of people.slice(i + 1)) {
      if (share(front.body, back.face) > 0.3) found.add(`${front.who} stands in front of the face of ${back.who}`);
      // A cane, a talker or another aid should stay in sight too.
      for (const [aid, where] of back.aids) if (share(front.body, where) > 0.4) found.add(`${front.who} hides the ${aid} of ${back.who}`);
    }
  return [...found];
}

/** People whose faces are covered by something drawn in front of them, unless the words say it should be. */
function coveredFaces(step) {
  if (typeof step.art !== "string" || (step.coversFaces || []).some(words => words.test(step.words || ""))) return [];
  // An empty group such as <g/> opens and closes at once, so it doesn't change the level.
  const art = step.art.replace(/<(?:g|svg)\b[^>]*\/>/g, ""),
    found = new Set(),
    people =
      /<g(?: data-player="true"| data-person="[^"]*")? transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)"><!--who:([^>]+?)-->/g;
  // Everyone in the picture.
  for (let p; (p = people.exec(art));) {
    // Someone inside another group has that group's position too, which this doesn't know.
    const outer = nest();
    let level = 0;
    // Is it inside another picture? Each opening tag goes in and each closing tag goes out.
    for (const m of art.slice(0, p.index).matchAll(/<(?:g|svg)\b[^>]*>|<\/(?:g|svg)>/g)) level = outer(m[0]);
    if (level > 0) continue;
    const [tx, ty, s] = p.slice(1, 4).map(Number),
      who = p[4] === "Player" ? "the player" : p[4],
      inner = art.slice(p.index, p.index + 4000),
      seated = inner.includes('class="seated-upper"'),
      short = inner.includes("translate(16.8 91.6) scale(.86)");
    const [top, bottom] = seated ? [212, 297] : short ? [117, 190] : [30, 115],
      face = { left: tx + 75 * s, right: tx + 165 * s, top: ty + top * s, bottom: ty + bottom * s },
      // A talk board or device is how someone speaks, so it stays in sight like a face (883).
      own = p[4] === "Player" ? { accessory: step.mobility } : traits?.[p[4]] || {},
      lift = seated ? 182 : 0,
      aid = { board: [62, 226, 178, 310], device: [80, 214, 160, 276] }[own.accessory],
      regions = [[`the face of ${who}`, face]];
    if (aid)
      regions.push([
        `the talk ${own.accessory} of ${who}`,
        { left: tx + aid[0] * s, right: tx + aid[2] * s, top: ty + (aid[1] + lift) * s, bottom: ty + (aid[3] + lift) * s }
      ]);
    const tags = /<(?:g|svg)\b[^>]*>|<\/(?:g|svg)>|<rect [^>]*>/g,
      deeper = nest();
    let depth = 0,
      after = false;
    tags.lastIndex = p.index;
    // The shapes drawn after this person could be on top of them.
    for (let m; (m = tags.exec(art));) {
      if (!m[0].startsWith("<rect")) {
        depth = deeper(m[0]);
        if (depth === 0 && !after) after = true;
        continue;
      }
      if (!after || depth > 0 || /rgba|opacity|fill="none"/.test(m[0])) continue;
      const [x, y, w, h] = ["x", "y", "width", "height"].map(k => Number(m[0].match(new RegExp(` ${k}="([-\\d.]+)"`))?.[1]));
      if (w >= 700 && h >= 400) continue;
      // More than a third of a face or a hand behind a sign is too much.
      for (const [what, b] of regions) {
        const across = Math.min(x + w, b.right) - Math.max(x, b.left),
          down = Math.min(y + h, b.bottom) - Math.max(y, b.top);
        if (across > 0 && down > 0 && across * down > 0.3 * (b.right - b.left) * (b.bottom - b.top)) found.add(what);
      }
    }
  }
  return [...found].map(what => `Something covers ${what}`);
}

/**
 * What the words promise, counted in the picture. A trip names steps by their words and a thing its drawing marks with
 * <!--prop:name-->, such as two new keys.
 */
function countedProps(step) {
  if (typeof step.art !== "string") return [];
  return (step.counts || [])
    .filter(({ words }) => words.test(step.words || ""))
    .map(({ prop, count }) => [prop, count, (step.art.match(new RegExp(`<!--prop:${prop}-->`, "g")) || []).length])
    .filter(([, count, drawn]) => drawn !== count)
    .map(([prop, count, drawn]) => `The words promise ${count} × ${prop}, and the picture shows ${drawn}`);
}

/** A phone that still says it is calling after someone has answered. A call that nobody picks up is fine. */
function stillCalling(step) {
  if (typeof step.art !== "string" || !/>\s*Calling/.test(step.art)) return [];
  const words = step.words || "",
    answered = /[,?!]” (says|asks) |\bthis is [A-Z]|\banswers\b|\bpicks up\b/.test(words),
    unanswered = /no answer|voicemail|keeps ringing|doesn’t answer|doesn't answer/.test(words);
  return answered && !unanswered ? ["The phone still says Calling after someone answered"] : [];
}

/** What someone would notice: too small for a finger, outside the picture, or two labels on top of each other. */
function problems(step) {
  const found = [
      // A close view shows a thing, such as a note. Who is there and who speaks is checked in the room view.
      ...(step.closeView ? [] : [...missingPeople(step), ...unseenSpeakers(step)]),
      ...acrossTheLap(step),
      ...coveredFaces(step),
      ...crowding(step),
      ...countedProps(step),
      ...(step.closeView ? [] : [...stillCalling(step), ...callers(step)])
    ],
    labels = step.targets.map(t => [t.name, labelBox(t)]).filter(([, box]) => box);
  // A close view of the counter shows things, not the player. It is checked with the same answers (895).
  if (typeof step.art === "string" && !step.art.includes('data-player="true"') && !step.closeView) found.push("The player is missing");
  if (step.near) found.push(...problems({ ...step, art: step.near, near: "", closeView: true }).map(p => "Close view: " + p));
  // Each place to tap: its label fits, it doesn't cover another one, and it is big enough.
  for (const [i, t] of step.targets.entries()) {
    const b = labelBox(t);
    if (b && (b.left - 3 < t.x || b.right + 3 > t.x + t.w || b.top - 3 < t.y || b.bottom + 3 > t.y + t.h))
      found.push(`The label of "${t.name}" extends outside its touch area`);
    // Compared with every place after it, so each pair is looked at once.
    for (const u of step.targets.slice(i + 1))
      if (t.x < u.x + u.w && u.x < t.x + t.w && t.y < u.y + u.h && u.y < t.y + t.h)
        found.push(`The touch areas of "${t.name}" and "${u.name}" overlap`);
    if (Math.min(t.w, t.h) < FINGER) found.push(`"${t.name}" is too small for a finger (${t.w} by ${t.h}, needs ${FINGER})`);
    if (t.x < 0 || t.y < 0 || t.x + t.w > WIDE || t.y + t.h > HIGH) found.push(`"${t.name}" goes outside the picture`);
    // On a phone the browser rounds the picture's sides, and an area right at the edge loses a sliver.
    else if (t.x < 2 || t.x + t.w > WIDE - 2) found.push(`"${t.name}" touches the edge of the picture`);
  }
  labels.forEach(([name, a], i) => {
    if (a.left < 3 || a.right > WIDE - 3 || a.top < 3 || a.bottom > HIGH - 3) found.push(`The label of "${name}" is cut off`);
    if (a.tight) found.push(`The label of "${name}" is too long for its area`);
    // The same for the labels, with a little room between them.
    for (const [other, b] of labels.slice(i + 1))
      if (a.left < b.right + 6 && b.left < a.right + 6 && a.top < b.bottom + 6 && b.top < a.bottom + 6)
        found.push(`The labels of "${name}" and "${other}" overlap`);
  });
  return found;
}

/** Keep the words of longer steps below their own picture. */
function caption(words) {
  const rows = [""];
  // Starts a new line when the next word doesn't fit.
  for (const word of words.split(" ")) {
    if (rows.at(-1).length + word.length > 50) rows.push(word);
    else rows[rows.length - 1] += (rows.at(-1) ? " " : "") + word;
  }
  return rows;
}
/** All steps in one picture, three in a row, with their words. */
function sheet(steps) {
  /** Text made safe to put in the picture. */
  const safe = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  /** The label as the app draws it, or a pink frame for a place without one. */
  const label = t =>
    badge(t) ||
    `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="none" stroke="#d1006f" stroke-width="3" stroke-dasharray="10 8"/>`;
  const captions = steps.map((s, i) => caption(i + 1 + ". " + s.words));
  const row = HIGH + 27 + 28 * Math.max(...captions.map(lines => lines.length));
  const cells = steps.map(
    (s, i) =>
      `<g transform="translate(${(i % 3) * (WIDE + 20)} ${Math.floor(i / 3) * row})"><svg width="${WIDE}" height="${HIGH}" viewBox="0 0 ${WIDE} ${HIGH}">${s.art}${s.targets.map(label).join("")}</svg><text x="6" y="${HIGH + 34}" font-size="24">${captions[i].map((line, k) => `<tspan x="6" dy="${k ? 28 : 0}">${safe(line)}</tspan>`).join("")}</text></g>`
  );
  const w = 3 * (WIDE + 20),
    h = Math.ceil(steps.length / 3) * row;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="sans-serif"><rect width="${w}" height="${h}" fill="#fff"/>${cells.join("")}</svg>\n`;
}

/** An empty room (a kind in src/places-art.js or src/town-art.js) with a line every 60 units. */
function room(kind) {
  const art = vm.runInContext(
    `sceneWithPeople(${JSON.stringify(kind)}, "grid", [], { phase: "day", season: "none" }).innerHTML`,
    world().page
  );
  /** One line of the grid with its number, across or down. */
  const line = (at, across) =>
    `<path d="${across ? `M0 ${at}H${WIDE}` : `M${at} 0V${HIGH}`}" stroke="#d1006f" stroke-width="${at % 120 ? 0.6 : 1.6}"/>` +
    `<text x="${across ? 2 : at + 2}" y="${across ? at + 14 : HIGH - 4}" font-size="15" fill="#8a0049">${at}</text>`;
  const grid = [...Array(13)].map((_, i) => line(i * 60) + (i < 8 ? line(i * 60, true) : "")).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE}" height="${HIGH}" viewBox="0 0 ${WIDE} ${HIGH}" font-family="sans-serif"><rect width="${WIDE}" height="${HIGH}" fill="#fff"/>${art}${grid}</svg>\n`;
}

module.exports = { TRIPS, walk, problems, lateRoom, lapBars, coveredFaces, crowding, cast: () => cast };
if (require.main === module) {
  const [, , name, mobility, arms] = process.argv;
  if (name === "room" && mobility) {
    fs.writeFileSync("steps-room.svg", room(mobility));
    console.log("The room is in steps-room.svg. Look at it, then delete it.");
    process.exit(0);
  }
  if (!TRIPS[name]) {
    console.log("Which one? " + Object.keys(TRIPS).join(", "));
    process.exit(1);
  }
  const steps = walk(name, mobility, undefined, arms),
    file = `steps-${name}.svg`;
  steps.forEach((s, i) => {
    console.log(
      `${i + 1}. ${s.words}\n   ${s.targets.map(t => t.name + (t.tag ? ` [${t.tag}]` : " [no label: the pink dashes]")).join(" · ")}`
    );
    if (s.message) console.log("   Words I can use: " + s.message);
    // What to look at again, right under the step.
    for (const p of problems(s)) console.log("   LOOK: " + p);
  });
  fs.writeFileSync(file, sheet(steps.flatMap(s => (s.near ? [s, { ...s, art: s.near, words: s.words + " (close view)" }] : [s]))));
  console.log(`\nThe picture is in ${file}. Look at it, then delete it.`);
}
