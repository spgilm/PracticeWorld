/**
 * town-people.js — Where people are at each part of the day, and what they say (roadmap item 122). Nobody is in two
 * places at once. Everyone works or lives somewhere, and goes out.
 */
const townPeople = (() => {
  "use strict";
  const phases = ["morning", "day", "evening", "night"];
  // name: [morning, day, evening, night]. "street" means out walking.
  const where = Object.freeze({
    Alex: ["store", "store", "theater", "home2"],
    Andre: ["bus", "salon", "gym", "home2"],
    Casey: ["home2", "restaurant", "restaurant", "home2"],
    Dana: ["communitycenter", "communitycenter", "street", "home2"],
    Drew: ["apartmentoffice", "apartmentoffice", "store", "apartmentoffice"],
    Jamie: ["street", "idoffice", "library", "home2"],
    Jordan: ["library", "library", "cafe", "home2"],
    Kwame: ["station", "station", "theater", "station"],
    Amina: ["library", "library", "street", "home2"],
    Harjit: ["street", "bankbranch", "restaurant", "home2"],
    Ines: ["thrift", "thrift", "center", "home2"],
    Tomas: ["cafe", "street", "communitycenter", "home2"],
    Bea: ["gym", "street", "theater", "home2"],
    Kofi: ["station", "store", "gym", "home2"],
    Lee: ["cafe", "street", "communitycenter", "home2"],
    Lena: ["gym", "gym", "theater", "home2"],
    Mei: ["pharmacy", "pharmacy", "salon", "home2"],
    Morgan: ["cafe", "cafe", "street", "home2"],
    Nia: ["postoffice", "postoffice", "center", "home2"],
    Omar: ["bankbranch", "bankbranch", "gym", "home2"],
    Pat: ["rides", "rides", "rides", "home2"],
    Priya: ["urgentcare", "urgentcare", "pharmacy", "home2"],
    Ray: ["street", "postoffice", "communitycenter", "home2"],
    Riley: ["cafe", "cafe", "center", "home2"],
    Robin: ["center", "center", "bus", "home2"],
    Rosa: ["thrift", "thrift", "restaurant", "home2"],
    Sam: ["restaurant", "restaurant", "cafe", "home2"],
    Sofia: ["salon", "street", "restaurant", "home2"],
    Taylor: ["idoffice", "idoffice", "library", "home2"],
    Walt: ["street", "store", "urgentcare", "urgentcare"]
  });
  const names = Object.freeze(Object.keys(where));
  /** What is open: nearly everything by day, places to eat and have fun in the evening, and help at night. */
  const open = Object.freeze({
    morning: [
      "store",
      "cafe",
      "library",
      "pharmacy",
      "postoffice",
      "bankbranch",
      "salon",
      "restaurant",
      "thrift",
      "communitycenter",
      "gym",
      "center",
      "idoffice",
      "apartmentoffice",
      "urgentcare",
      "rides",
      "station",
      "bus",
      "home"
    ],
    day: [
      "store",
      "cafe",
      "library",
      "pharmacy",
      "postoffice",
      "bankbranch",
      "salon",
      "restaurant",
      "thrift",
      "communitycenter",
      "gym",
      "center",
      "idoffice",
      "apartmentoffice",
      "urgentcare",
      "rides",
      "station",
      "bus",
      "home"
    ],
    evening: [
      "store",
      "cafe",
      "library",
      "pharmacy",
      "salon",
      "restaurant",
      "communitycenter",
      "gym",
      "center",
      "theater",
      "urgentcare",
      "rides",
      "bus",
      "home"
    ],
    night: ["apartmentoffice", "urgentcare", "station", "home"]
  });
  const at = (place, phase) => names.filter(n => where[n][phases.indexOf(phase)] === place);
  const placeOf = (name, phase) => where[name]?.[phases.indexOf(phase)] || null;
  const isOpen = (place, phase) => open[phase].includes(place);
  const hello = Object.freeze({
    morning: ["Good morning!", "You’re up early!", "Morning! Did you have breakfast?"],
    day: ["Hi there!", "Good to see you!", "How is your day going?"],
    evening: ["Good evening!", "How was your day?", "Nice night for a walk."],
    night: ["You’re out late! Get home safe.", "Good night!", "It’s quiet out here tonight."]
  });
  const weatherWords = Object.freeze({
    rain: "I like your umbrella.",
    snow: "Watch out for ice.",
    wind: "Hold on to your hat!",
    heat: "It’s hot. Drink some water.",
    fog: "I can hardly see the bus!",
    sun: "What a nice day."
  });
  /** Two short things a person says. The same person says the same thing for the whole part of a day. */
  function greeting(name, { phase = "day", weather = "", event = "" } = {}, day = 0) {
    const i = names.indexOf(name),
      list = hello[phase];
    return [
      list[(i + day) % list.length],
      (i + day) % 2 && event ? "Are you going to the " + event.toLowerCase() + "?" : weatherWords[weather] || "See you around!"
    ];
  }
  return { phases, names, where, open, at, placeOf, isOpen, greeting };
})();
if (typeof module === "object" && module.exports) module.exports = townPeople;
