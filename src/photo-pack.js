/** photo-pack.js — "Show real photos" (roadmap item 85): a free photo beside the drawing of a place, off by default.
 * Every photo is CC0 or public domain; media/photos/credits.json and credits.html list them all. */
const photoPack = (() => {
  "use strict";
  const FLAG = "practiceworld.real-photos.v1";
  const alt = Object.freeze({
    bus: "A bus stop shelter with a bench under autumn trees",
    laundromat: "A row of big front-loading washers in a laundromat",
    pharmacy: "A weekly pill organizer with a box for each day",
    store: "Fresh fruit and vegetables in a supermarket",
    checkout: "Hands at a card reader on a store checkout counter",
    cafe: "Cakes under glass domes on a café counter",
    kitchen: "A home kitchen with a stove, a fridge and white cabinets",
    library: "Bookshelves in a bright, open library",
    office: "A row of desks with computers in an office",
    classroom: "Rows of desks with green chairs",
    bank: "The front of a bank building with tall columns",
    salon: "Brown chairs and mirrors in a hair salon",
    gym: "Exercise machines along a wall in a gym",
    postoffice: "A wall of small post office boxes",
    restaurant: "Booths, tables and counter stools in a diner",
    theater: "A row of red seats in a dark movie theater",
    bowling: "Bowling lanes with couches and bright screens",
    hotelroom: "A made bed with pillows and lamps in a hotel room",
    carwash: "A silver car between big blue brushes in a car wash",
    warehouse: "Cardboard boxes stacked on pallets in a warehouse",
    park: "Two benches under big trees in a park",
    street: "White crosswalk stripes on a road"
  });
  const alias = Object.freeze({
    stop: "bus",
    crossing: "street",
    movie: "theater",
    haircut: "salon",
    grocery: "store",
    medication: "pharmacy",
    walk: "park",
    "hotel-room": "hotelroom",
    "car-wash-shift": "carwash",
    "pack-orders": "warehouse",
    "stock-shelves": "store"
  });
  /** The photo for a scene name or a My day routine id, or null. */
  const find = id => (Object.hasOwn(alt, id) ? id : Object.hasOwn(alias, id) ? alias[id] : null);
  const path = id => "media/photos/" + id + ".webp";
  return { FLAG, alt, alias, find, path };
})();
if (typeof module === "object" && module.exports) module.exports = photoPack;
else globalThis.photoPack = photoPack;

if (typeof window !== "undefined") {
  const on = practiceSettings.flag(photoPack.FLAG, false);
  practiceSettings.register({
    id: "real-photos",
    label: "Show real photos next to the drawings",
    type: "toggle",
    get: on.get,
    set: on.set
  });
  /** A figure with the real photo, or nothing. Tries the CDN, then this site; if both fail, a drawing of the same place takes its spot (975). */
  photoPack.figure = place => {
    const id = on.get() ? photoPack.find(place) : null;
    if (!id) return document.createDocumentFragment();
    const fig = el("figure", undefined, "real-photo"),
      img = el("img"),
      cap = el("figcaption", "Real photo. "),
      credit = el("a", "Photo credits");
    const local = photoPack.path(id);
    img.alt = photoPack.alt[id];
    img.width = 640;
    img.height = 400;
    img.decoding = "async";
    /** A photo that won't load from the file server is tried from this site. Then the drawing comes, with the same words. */
    img.onerror = () => {
      if (img.getAttribute("src") !== local) {
        img.src = local;
        return;
      }
      // Next to most photos there is a drawing of the same place already. Then only the words change.
      const near = [...(fig.closest("dialog,#screen") || document).querySelectorAll("svg[data-setting]")];
      if (near.some(svg => [place, id].includes(svg.dataset.setting))) {
        img.remove();
        cap.textContent = "The photo isn’t here right now. The drawing shows the same place.";
        return;
      }
      const drawn = sceneWithPeople(id, "real-photo-drawing");
      drawn.removeAttribute("aria-hidden");
      drawn.setAttribute("role", "img");
      drawn.setAttribute("aria-label", photoPack.alt[id]);
      img.replaceWith(drawn);
      cap.textContent = "The photo isn’t here right now. This is a drawing.";
    };
    img.src = practiceLoader.assetUrl(local);
    credit.href = "credits.html#" + id;
    credit.target = "_blank";
    credit.rel = "noopener";
    credit.setAttribute("aria-label", "Photo credits (opens a new tab)");
    cap.append(credit);
    fig.append(img, cap);
    return fig;
  };
}
