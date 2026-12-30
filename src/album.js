/**
 * album.js — The photo album saves fun moments as descriptions, not pictures: {key, setting, cast,
 * caption, date}. Photos are drawn again when the album opens, so they take almost no space.
 * The newest 200 are kept. The same moment again replaces its older photo.
 */
const photoAlbum = (() => {
  const KEY = "practiceworld.album.v1",
    MAX = 200;
  const settings = [
    "street",
    "blockparty",
    "marketbusy",
    "marketquiet",
    "park",
    "store",
    "cafe",
    "home",
    "library",
    "garden",
    "bowling",
    "bus",
    "stop",
    "busride",
    "clinic",
    "warehouse",
    "checkout",
    "kitchen",
    "pharmacy",
    "salon",
    "gym",
    "postoffice",
    "restaurant",
    "theater",
    "centerhall",
    "leasing",
    "idoffice",
    "urgentcare",
    "music",
    "bank",
    "thriftstore",
    "trainstation",
    "ward",
    "office",
    "lake",
    "gallery"
  ];
  const pad = n => String(n).padStart(2, "0");
  /** Saved album photos made safe: only entries with the fields a photo needs, copied with their text cut to size. */
  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter(
        p =>
          p &&
          typeof p === "object" &&
          typeof p.key === "string" &&
          settings.includes(p.setting) &&
          typeof p.caption === "string" &&
          (p.frame === undefined || ["left", "center", "right"].includes(p.frame)) &&
          typeof p.date === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(p.date)
      )
      .map(p => ({
        key: p.key.slice(0, 60),
        setting: p.setting,
        cast: Array.isArray(p.cast) ? p.cast.filter(n => typeof n === "string" && /^[A-Za-z]{2,12}$/.test(n)).slice(0, 3) : [],
        caption: p.caption.slice(0, 140),
        date: p.date,
        ...(p.frame === undefined ? {} : { frame: p.frame })
      }))
      .slice(0, MAX);
  }
  /** Adds a photo at the front; an older photo with the same key is replaced. */
  function add(list, photo, date = new Date()) {
    const day = date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
    const [entry] = clean([{ ...photo, date: photo.date || day }]);
    if (!entry) return clean(list);
    return [entry, ...clean(list).filter(p => p.key !== entry.key)].slice(0, MAX);
  }
  /** Which moments become photos, and how they look. Returns null for everything else. */
  function photoFor(type, detail, lookup = {}) {
    if (type === "event-joined") {
      const e = lookup.event?.(detail.id);
      return e
        ? { key: "event:" + e.id, setting: e.setting, cast: ["Player", ...e.cast].slice(0, 3), caption: "At the " + e.title.toLowerCase() }
        : null;
    }
    if (type === "chapter-done") {
      const c = lookup.chapter?.(detail.group, detail.id);
      return c
        ? {
            key: "chapter:" + detail.id,
            setting: c.setting,
            cast: ["Player", ...c.cast.filter(name => name !== "Player")].slice(0, 3),
            caption: "Finished “" + c.title + "”"
          }
        : null;
    }
    if (type === "place-visited") {
      const p = lookup.place?.(detail.id);
      return p ? { key: "place:" + detail.id, setting: p.setting, cast: ["Player"], caption: "Visited " + p.label } : null;
    }
    return null;
  }
  /** A saved date (year-month-day) written out in words, such as December 28, 2026. */
  const when = date => {
    const [y, m, d] = date.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };
  /** The photos in the album, read from this device and cleaned, or none. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Saves the album after cleaning it. Returns false when the browser won't store it. */
  const save = list => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(list)));
    } catch {}
  };
  return { KEY, MAX, settings, clean, add, photoFor, when, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = photoAlbum;
else globalThis.photoAlbum = photoAlbum;

// In the browser, listen for moments worth a photo.
if (typeof window !== "undefined" && globalThis.practiceEvents) {
  const places = {
    home: ["home", "home"],
    street: ["street", "the town square"],
    store: ["store", "the grocery store"],
    stock: ["warehouse", "the stockroom"],
    checkout: ["checkout", "the checkout"],
    bus: ["bus", "the bus stop"],
    cafe: ["cafe", "the café"],
    bowling: ["bowling", "the bowling alley"],
    apartment: ["home", "my apartment"],
    pharmacy: ["pharmacy", "the pharmacy"],
    salon: ["salon", "the hair salon"],
    gym: ["gym", "the gym"],
    postoffice: ["postoffice", "the post office"],
    restaurant: ["restaurant", "the restaurant"],
    theater: ["theater", "the movie theater"],
    communitycenter: ["centerhall", "the community center"],
    apartmentoffice: ["leasing", "the apartment office"],
    idoffice: ["idoffice", "the ID office"],
    urgentcare: ["urgentcare", "urgent care"],
    bankbranch: ["bank", "the bank"],
    thrift: ["thriftstore", "the thrift store"],
    station: ["trainstation", "the train station"],
    rides: ["leasing", "the ride service"]
  };
  const lookup = {
    event: id => globalThis.townEvents?.find(id),
    /** What a finished chapter's photo shows: the chapter's place and title, if the chapter is known. */
    chapter: (arcId, id) => {
      const arc = globalThis.storyChapters?.arcOf(arcId);
      const ch = arc?.chapters.find(c => c.id === id);
      return ch || null;
    },
    place: id => (places[id] ? { setting: places[id][0], label: places[id][1] } : null)
  };
  /** Whenever anything worth a photo happens, add its photo to the album. */
  practiceEvents.on("*", (detail, type) => {
    const photo = photoAlbum.photoFor(type, detail, lookup);
    if (photo) photoAlbum.save(photoAlbum.add(photoAlbum.load(), photo));
  });
}
