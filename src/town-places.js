/** town-places.js — Main Street: fourteen more places in town. Each has a scene, people, stories (in
 * job-community.js, one group per place), a Gus tip and, where it fits, a My day routine. */
const townPlaces = (() => {
  const p = (id, title, setting, cast, icon, tip, routine, note) => Object.freeze({ id, title, setting, cast, icon, tip, routine, note });
  const places = Object.freeze([
    p(
      "pharmacy",
      "Pharmacy",
      "pharmacy",
      ["Priya", "Kwame"],
      "heart",
      "The pharmacist can answer questions about your medicine. Asking is free.",
      "pharmacy"
    ),
    p(
      "salon",
      "Hair salon and barber",
      "salon",
      ["Andre", "Mei"],
      "adjust",
      "A photo on your phone makes it easy to show the haircut you want.",
      "haircut"
    ),
    p("gym", "Gym", "gym", ["Lena", "Omar"], "play", "Wipe down a machine when you're done. Everyone does it.", "gym"),
    p("postoffice", "Post office", "postoffice", ["Ray", "Nia"], "note", "If a package looks strange, don't open it. Tell someone.", null),
    p(
      "restaurant",
      "Restaurant",
      "restaurant",
      ["Sofia", "Sam"],
      "cafe",
      "Tell your server about allergies before you order.",
      "restaurant"
    ),
    p("theater", "Movie theater", "theater", ["Lena", "Kwame"], "sound", "Phone on silent, and whisper only if you must.", "movie"),
    p(
      "communitycenter",
      "Community center",
      "centerhall",
      ["Gus", "Priya"],
      "town",
      "Clubs are a good way to meet people. You can visit before you join.",
      null
    ),
    p("apartmentoffice", "Apartment office", "leasing", ["Ray", "Nia"], "home", "Ask for a receipt when you pay rent, and keep it.", null),
    p("idoffice", "ID office", "idoffice", ["Omar"], "calendar", "Bring your proof of address. A checklist helps.", null),
    p(
      "urgentcare",
      "Urgent care",
      "urgentcare",
      ["Nia", "Priya"],
      "help",
      "Bring your ID, your insurance card and a list of your medicines.",
      null,
      "Practice only. For a real emergency, call 911. This is not medical advice."
    ),
    p(
      "bankbranch",
      "Bank",
      "bank",
      ["Omar", "Lena"],
      "bank",
      "A bank worker can explain any paper. You never have to sign it the same day.",
      null
    ),
    p("thrift", "Thrift store", "thriftstore", ["Rosa", "Andre"], "bag", "Try things on and check for damage before you pay.", null),
    p(
      "station",
      "Train station",
      "trainstation",
      ["Kwame", "Nia"],
      "bus",
      "Boards can change. Look one more time before you get on.",
      null
    ),
    p(
      "rides",
      "Ride service",
      "leasing",
      ["Pat"],
      "bus",
      "Be at the door when the pick-up window starts.",
      null,
      "A door-to-door ride for people with disabilities. Each city has its own rules."
    )
  ]);
  const find = id => places.find(x => x.id === id) || null;
  return { places, find };
})();
if (typeof module === "object" && module.exports) module.exports = townPlaces;
else globalThis.townPlaces = townPlaces;
