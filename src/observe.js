/** observe.js — Watch a short scene, then write what you saw and heard (roadmap item 186). Ten scenes of four moments each.
 * Every moment has words for what can be seen, so the scene works without seeing it. The note coach (doc-coach.js) looks for
 * opinions; this file looks for guesses about why, and for facts that are missing. Notes stay on screen and are never saved. */
const observeScenes = (() => {
  "use strict";
  const scenes = Object.freeze([
    {
      id: "cup",
      title: "A cup on the floor",
      setting: "kitchen",
      time: "8:10 AM",
      beats: [
        { people: [{ name: "Walt", doing: "cup" }], see: "Walt sits at the kitchen table with a blue cup." },
        { people: [{ name: "Walt", doing: "up", feeling: "mad" }], see: "He puts it down hard. It falls and breaks." },
        {
          people: [{ name: "Walt", doing: "point", feeling: "mad" }],
          see: "He points at the coffee maker.",
          who: "Walt",
          say: "That coffee is too hot!"
        },
        { people: [{ name: "Walt" }, { name: "Dana", doing: "out" }], see: "Dana brings a towel. Walt sits back down." }
      ],
      facts: [
        {
          name: "The cup fell and broke",
          words: { en: "broke|broken|fell|shattered", es: "romp|cay", pt: "quebr|caiu", ht: "kraze|tonbe" }
        },
        { name: "What Walt said about the coffee", words: { en: "hot", es: "caliente", pt: "quente", ht: "cho" } },
        {
          name: "What happened next",
          words: { en: "towel|sat|dana", es: "toalla|sent|dana", pt: "toalha|sent|dana", ht: "sèvyèt|chita|dana" }
        }
      ],
      sample:
        "8:10 AM. Walt put his cup down hard. It fell and broke. He pointed at the coffee maker and said, “That coffee is too hot!” Dana brought a towel, and he sat back down."
    },
    {
      id: "bus-wait",
      title: "Waiting for the bus",
      setting: "street",
      time: "3:25 PM",
      beats: [
        { people: [{ name: "Alex", doing: "bag" }, { name: "Morgan" }], see: "Alex and Morgan wait at the bus stop." },
        { people: [{ name: "Alex", doing: "phone", feeling: "worried" }, { name: "Morgan" }], see: "Alex looks at his phone four times." },
        {
          people: [{ name: "Alex", doing: "out", feeling: "worried" }, { name: "Morgan" }],
          see: "He walks back and forth.",
          who: "Alex",
          say: "It’s late. I’m going to miss my show."
        },
        {
          people: [{ name: "Alex" }, { name: "Morgan", doing: "point" }],
          see: "Morgan shows him the bus on a map. Alex sits on the bench."
        }
      ],
      facts: [
        {
          name: "He walked back and forth",
          words: { en: "walk|paced|pacing|back and forth", es: "camin", pt: "and(?:ou|ava)|caminh", ht: "mache|ale vini" }
        },
        {
          name: "What Alex said about his show",
          words: { en: "show|late", es: "programa|tarde", pt: "programa|atrasado", ht: "emisyon|reta" }
        },
        { name: "What helped", words: { en: "map|sat|bench", es: "mapa|sent|banca", pt: "mapa|sent|banco", ht: "kat|chita|ban" } }
      ],
      sample:
        "3:25 PM. Alex looked at his phone four times and walked back and forth. He said, “It’s late. I’m going to miss my show.” Morgan showed him the bus on a map, and he sat on the bench."
    },
    {
      id: "lunch-no",
      title: "Lunch, but not today",
      setting: "home",
      time: "12:05 PM",
      beats: [
        {
          people: [
            { name: "Lena", doing: "point" },
            { name: "Pat", doing: "tray" }
          ],
          see: "Pat puts a sandwich in front of Lena."
        },
        { people: [{ name: "Lena", doing: "out" }, { name: "Pat" }], see: "Lena pushes the plate away." },
        {
          people: [{ name: "Lena", doing: "point", feeling: "sad" }, { name: "Pat" }],
          see: "She points to “stomach” and “hurt” on her board.",
          who: "Lena",
          say: "Stomach. Hurt."
        },
        {
          people: [
            { name: "Lena", feeling: "sad" },
            { name: "Pat", doing: "phone" }
          ],
          see: "Pat calls the nurse."
        }
      ],
      facts: [
        {
          name: "She pushed the plate away",
          words: { en: "push|away|didn.t eat|did not eat", es: "apart|no comió", pt: "afast|não comeu", ht: "pouse|pa manje" }
        },
        {
          name: "What she told you with her board",
          words: { en: "stomach|hurt", es: "estómago|dolor|duele", pt: "barriga|dor|dói", ht: "vant|mal" }
        },
        { name: "Who was called", words: { en: "nurse", es: "enfermer", pt: "enfermeir", ht: "enfimyè" } }
      ],
      sample:
        "12:05 PM. Pat gave Lena a sandwich. Lena pushed the plate away. She pointed to “stomach” and “hurt” on her board. Pat called the nurse."
    },
    {
      id: "store-line",
      title: "In line at the store",
      setting: "checkout",
      time: "5:40 PM",
      beats: [
        { people: [{ name: "Jordan", doing: "bag" }, { name: "Ray" }], see: "Jordan is in line at the store. Ray is behind him." },
        { people: [{ name: "Jordan" }, { name: "Ray", doing: "bag" }], see: "Ray’s cart bumps Jordan’s leg." },
        {
          people: [
            { name: "Jordan", doing: "up", feeling: "mad" },
            { name: "Ray", doing: "shrug" }
          ],
          see: "Jordan turns around with both hands up.",
          who: "Jordan",
          say: "Hey! That hurt!"
        },
        { people: [{ name: "Jordan" }, { name: "Ray", doing: "hip" }], see: "Ray says sorry and moves his cart back. Jordan pays." }
      ],
      facts: [
        {
          name: "The cart bumped his leg",
          words: { en: "cart|bump|hit his leg", es: "carrito|peg", pt: "carrinho|bat", ht: "kabwèt|frape" }
        },
        { name: "What Jordan said", words: { en: "hurt|hey", es: "doli|oiga", pt: "doeu|ei", ht: "mal|ey" } },
        {
          name: "How it ended",
          words: { en: "sorry|apolog|paid|moved", es: "disculp|pagó|movió", pt: "desculp|pagou|puxou", ht: "eskiz|peye|bak" }
        }
      ],
      sample:
        "5:40 PM. Ray’s cart bumped Jordan’s leg in the checkout line. Jordan turned around, put up both hands and said, “Hey! That hurt!” Ray said sorry and moved his cart. Jordan paid."
    },
    {
      id: "first-shift",
      title: "A new job skill",
      setting: "cafe",
      time: "9:30 AM",
      beats: [
        { people: [{ name: "Taylor", doing: "out" }], see: "Taylor wipes two tables by herself." },
        { people: [{ name: "Taylor", doing: "phone" }], see: "She looks at the picture list on her phone." },
        {
          people: [{ name: "Taylor", doing: "cup", feeling: "excited" }],
          see: "She puts the clean cups on the shelf.",
          who: "Taylor",
          say: "I did the whole list!"
        },
        {
          people: [
            { name: "Taylor", doing: "wave", feeling: "happy" },
            { name: "Alex", doing: "up", feeling: "happy" }
          ],
          see: "Alex gives her a high five."
        }
      ],
      facts: [
        { name: "What she did by herself", words: { en: "wipe|cleaned|two tables", es: "limpi", pt: "limp", ht: "siye|netwaye" } },
        { name: "What helped her", words: { en: "list|phone|picture", es: "lista|teléfono", pt: "lista|celular", ht: "lis|telefòn|imaj" } },
        { name: "What Taylor said", words: { en: "whole list|did the", es: "toda la lista", pt: "lista toda", ht: "tout lis" } }
      ],
      sample:
        "9:30 AM. Taylor wiped two tables by herself. She looked at the picture list on her phone and put the clean cups on the shelf. She said, “I did the whole list!”"
    },
    {
      id: "loud-room",
      title: "A loud room",
      setting: "library",
      time: "2:15 PM",
      beats: [
        { people: [{ name: "Robin", doing: "book" }], see: "Robin reads a book. A fire alarm test starts." },
        { people: [{ name: "Robin", doing: "up", feeling: "worried" }], see: "Robin covers his ears and rocks." },
        {
          people: [{ name: "Robin", doing: "point", feeling: "worried" }, { name: "Lee" }],
          see: "He points to the door.",
          who: "Robin",
          say: "Out. Out."
        },
        { people: [{ name: "Robin" }, { name: "Lee", doing: "wave" }], see: "Lee walks outside with him. Robin puts his hands down." }
      ],
      facts: [
        {
          name: "He covered his ears",
          words: { en: "ears|rock", es: "oídos|orejas|mec", pt: "ouvidos|orelhas|balan", ht: "zòrèy|balanse" }
        },
        {
          name: "What was going on in the room",
          words: { en: "alarm|noise|loud", es: "alarma|ruido", pt: "alarme|barulho", ht: "alam|bri" }
        },
        {
          name: "What Robin asked for, and what helped",
          words: { en: "out|door|outside", es: "afuera|puerta|sali", pt: "fora|porta|sa(?:iu|íram)", ht: "deyò|pòt|soti" }
        }
      ],
      sample:
        "2:15 PM. A fire alarm test started. Robin covered his ears and rocked. He pointed to the door and said, “Out. Out.” Lee walked outside with him, and Robin put his hands down."
    },
    {
      id: "stairs",
      title: "On the stairs",
      setting: "home",
      time: "7:50 PM",
      beats: [
        { people: [{ name: "Rosa" }], see: "Rosa comes down the stairs in socks." },
        { people: [{ name: "Rosa", doing: "out", feeling: "worried" }], see: "She slips and sits down on the last step." },
        { people: [{ name: "Rosa", doing: "hip", feeling: "sad" }], see: "She holds her left wrist.", who: "Rosa", say: "My wrist hurts." },
        {
          people: [
            { name: "Rosa", feeling: "sad" },
            { name: "Drew", doing: "phone" }
          ],
          see: "Drew sits with her and calls the nurse."
        }
      ],
      facts: [
        {
          name: "She slipped on the stairs",
          words: { en: "slip|fell|stairs|step", es: "resbal|cay|escal", pt: "escorreg|caiu|escada", ht: "glise|tonbe|eskalye" }
        },
        { name: "Which part hurts", words: { en: "wrist", es: "muñeca", pt: "pulso", ht: "ponyèt" } },
        { name: "Who was called", words: { en: "nurse", es: "enfermer", pt: "enfermeir", ht: "enfimyè" } }
      ],
      sample:
        "7:50 PM. Rosa came down the stairs in socks. She slipped and sat down on the last step. She held her left wrist and said, “My wrist hurts.” Drew sat with her and called the nurse."
    },
    {
      id: "park-friend",
      title: "A friend at the park",
      setting: "park",
      time: "11:20 AM",
      beats: [
        { people: [{ name: "Sam" }], see: "Sam sits on a bench at the park." },
        { people: [{ name: "Sam" }, { name: "Nia", doing: "wave", feeling: "happy" }], see: "Nia walks up and waves." },
        {
          people: [
            { name: "Sam", doing: "wave", feeling: "happy" },
            { name: "Nia", feeling: "happy" }
          ],
          see: "Sam moves over to make room.",
          who: "Sam",
          say: "Sit with me!"
        },
        {
          people: [
            { name: "Sam", doing: "out", feeling: "happy" },
            { name: "Nia", doing: "up", feeling: "happy" }
          ],
          see: "They talk and laugh for 15 minutes."
        }
      ],
      facts: [
        { name: "Who came over", words: { en: "nia", es: "nia", pt: "nia", ht: "nia" } },
        { name: "What Sam said", words: { en: "sit with", es: "siéntate", pt: "senta", ht: "chita" } },
        { name: "How long they talked", words: { en: "15", es: "15", pt: "15", ht: "15" } }
      ],
      sample:
        "11:20 AM. Nia waved to Sam at the park. Sam moved over on the bench and said, “Sit with me!” They talked and laughed for 15 minutes."
    },
    {
      id: "meds-no",
      title: "“Not now”",
      setting: "kitchen",
      time: "8:00 AM",
      beats: [
        { people: [{ name: "Drew" }, { name: "Dana", doing: "cup" }], see: "Dana offers Drew his morning pills and water." },
        {
          people: [
            { name: "Drew", doing: "out" },
            { name: "Dana", doing: "cup" }
          ],
          see: "Drew shakes his head.",
          who: "Drew",
          say: "Not now. They make me sleepy."
        },
        { people: [{ name: "Drew" }, { name: "Dana" }], see: "Dana puts the pills back and locks the box." },
        { people: [{ name: "Drew" }, { name: "Dana", doing: "phone" }], see: "Dana calls the nurse. Drew eats his toast." }
      ],
      facts: [
        {
          name: "What Drew said about his pills",
          words: { en: "not now|sleepy", es: "ahora no|sueño", pt: "agora não|sono", ht: "pa kounye|dòmi" }
        },
        {
          name: "What Dana did with the pills",
          words: { en: "lock|put (?:the pills|them) back|put away", es: "guard|llave", pt: "guard|tranc", ht: "remete|kle" }
        },
        { name: "Who was called", words: { en: "nurse", es: "enfermer", pt: "enfermeir", ht: "enfimyè" } }
      ],
      sample:
        "8:00 AM. Dana offered Drew his morning pills with water. Drew shook his head and said, “Not now. They make me sleepy.” Dana put the pills back, locked the box and called the nurse."
    },
    {
      id: "quiet-girl",
      title: "A quiet evening",
      setting: "home",
      time: "6:30 PM",
      beats: [
        { people: [{ name: "Casey", doing: "phone" }], see: "Casey reads a message on her phone." },
        { people: [{ name: "Casey", feeling: "sad" }], see: "She puts the phone face down. She wipes her eyes." },
        {
          people: [
            { name: "Casey", doing: "hip", feeling: "sad" },
            { name: "Riley", doing: "wave" }
          ],
          see: "Riley asks if she wants company.",
          who: "Casey",
          say: "Not tonight. I want to be alone."
        },
        { people: [{ name: "Casey", feeling: "sad" }], see: "Casey goes to her room and closes the door." }
      ],
      facts: [
        {
          name: "What happened right before",
          words: { en: "message|phone|text", es: "mensaje|teléfono", pt: "mensagem|celular", ht: "mesaj|telefòn" }
        },
        {
          name: "What you saw her do",
          words: { en: "wiped|eyes|tears|cried|crying", es: "ojos|sec|llor", pt: "olhos|enxug|chor", ht: "je l|siye|kriye" }
        },
        {
          name: "What Casey said she wanted",
          words: { en: "alone|not tonight", es: "sola|esta noche no", pt: "sozinha|hoje não", ht: "pou kont|pa aswè" }
        }
      ],
      sample:
        "6:30 PM. Casey read a message on her phone. She put it face down and wiped her eyes. Riley asked if she wanted company. Casey said, “Not tonight. I want to be alone,” and went to her room."
    }
  ]);
  const find = id => scenes.find(s => s.id === id) || null;
  const word = p => new RegExp("(?<![\\p{L}\\p{N}])(?:" + p + ")", "iu");
  /** Words that say why someone did something. A watcher can't see a reason. */
  const guess = {
    en: "on purpose|because|wanted to|trying to|just being",
    es: "a propósito|porque|quería(?! compañía)|trataba de|intentaba",
    pt: "de propósito|porque|queria(?! companhia)|tentava|tentando",
    ht: "espre|paske|te vle(?! konpayi)|t ap eseye"
  };
  /** What a note has, what is missing, and any guess in it. `coach` is practiceDocCoach.review's answer for the same note. */
  function review(scene, text, lang, coach) {
    const value = String(text || "").slice(0, 4000),
      plain = value.replace(/“[^”]*”|"[^"]*"/g, " "),
      code = guess[lang] ? lang : "en";
    const facts = scene.facts.map(f => ({ name: f.name, found: word(f.words[code]).test(value) })),
      g = word(guess[code]).exec(plain);
    return {
      facts,
      missing: facts.filter(f => !f.found),
      guess: g ? g[0] : "",
      time: coach.hasTime,
      opinions: coach.flags.length,
      ok: Boolean(value.trim()) && facts.every(f => f.found) && !g && coach.hasTime && !coach.flags.length
    };
  }
  return { scenes, find, review };
})();
if (typeof module === "object" && module.exports) module.exports = observeScenes;
