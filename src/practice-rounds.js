/** Seeded, reversible work orders. All amounts are fictional integer cents. */
const practiceRounds = (() => {
  "use strict";

  const titles = {
    warehouse: "Shipping dock", laundry: "Linen service", housekeeping: "Guest room",
    transportation: "Bus journey", restaurant: "Dining room", cashier: "Checkout counter"
  };

  const roomCues = Object.freeze({warehouse: "📦", laundry: "🧺", housekeeping: "🚪",
    transportation: "🚌", restaurant: "🍽️", cashier: "🛒"});

  /** A voluntary list: no order is started, completed or required by planning. */
  function togglePlan(plan, room) {
    if (!Object.hasOwn(titles, room)) return plan;
    return plan.includes(room) ? plan.filter(id => id !== room) : [...plan, room];
  }

  function roomStatus(order, paused) {
    if (!order) return "Not started";
    if (paused) return "On a break";
    if (order.index === order.tasks.length) return "Order complete";
    return "Step " + (order.index + 1) + " of " + order.tasks.length;
  }

  // Participant-selected rehearsal interests are descriptive, never completion criteria.
  const rehearsalGoals = Object.freeze({
    warehouse: Object.freeze(["Match bin labels", "Choose packaging", "Follow a shipping route"]),
    laundry: Object.freeze(["Choose linens", "Follow care labels", "Put away clean items"]),
    housekeeping: Object.freeze(["Respect guest choices", "Choose cleaning tools", "Restock a room"]),
    transportation: Object.freeze(["Choose a bus route", "Use a travel pass", "Recognize my stop"]),
    restaurant: Object.freeze(["Set a table", "Match food and drinks", "Follow guest requests"]),
    cashier: Object.freeze(["Scan items", "Recognize bills", "Practice giving change"])
  });

  /** Change only the named room's optional interest; unknown choices do nothing. */
  function selectGoal(goals, room, goal) {
    if (!Object.hasOwn(rehearsalGoals, room) || (goal !== null && !rehearsalGoals[room].includes(goal))) return goals;
    if (goal === null && !Object.hasOwn(goals, room)) return goals;
    if (goals[room] === goal) return goals;
    const next = {...goals};
    if (goal === null) delete next[room];
    else next[room] = goal;
    return next;
  }

  /** Describe selected rooms only, in participant-chosen order, without scores or totals. */
  function planProgress(plan, orders = {}, pauses = {}, goals = {}) {
    return plan.filter(room => Object.hasOwn(titles, room)).map(room => ({
      room, title: titles[room], status: roomStatus(orders[room], pauses[room]),
      goal: rehearsalGoals[room].includes(goals[room]) ? goals[room] : null
    }));
  }

  /** Project successful, still-effective actions; wrong attempts and undone actions never appear. */
  function reviewActions(state) {
    return state.history.map(({index, count}) => {
      const step = state.tasks[index];
      const label = step.objects[step.target];
      return {label, cue: objectCue(label), quantity: count + 1, total: step.quantity};
    });
  }

  // These authored pictograms describe the selectable object, never its correctness.
  // Text remains authoritative for similar items, room numbers, prices and routes.
  const cueGroups = [
    [/^Pick from |carton|Packing tape|Outbound|^Return cart|^Leave cart|^Put cart/i, "📦"],
    [/mailer/i, "✉️"], [/label|shelf tag/i, "🏷️"], [/ dock$/i, "🧭"],
    [/Cotton towels|Fresh towel|Laundry cart|wash/i, "🧺"], [/Wool scarves/i, "🧣"],
    [/Linen sheets|Pillowcase|Bed shelf/i, "🛏️"], [/Tumble low/i, "🌀"],
    [/Dry flat|Line dry/i, "☀️"], [/Bath shelf|Accessory drawer|Clean shelf/i, "🗄️"],
    [/Knock|Enter now/i, "🚪"], [/Leave and reschedule|^Defer /i, "🗓️"],
    [/Waste bin/i, "🗑️"], [/Dust cloth|Glass cloth/i, "🧽"], [/Floor mop/i, "🧹"],
    [/Water glass|^Water$/i, "🥛"], [/^Route |Stay on bus|Return to depot/i, "🚌"],
    [/Tap day pass/i, "🎫"], [/Tap library card|Exit at Library/i, "📚"],
    [/Tap store card|Exit at Market/i, "🛒"], [/Request stop/i, "🛑"], [/Exit at Park/i, "🌳"],
    [/Place setting|^Table /i, "🍽️"], [/Bill folder|Bring check/i, "🧾"],
    [/Menu stand/i, "📋"], [/Apple juice|Iced tea|Refill drink/i, "🧃"],
    [/^Soup$/i, "🥣"], [/^Salad$/i, "🥗"], [/^Bread$|Scan Bread/i, "🍞"],
    [/Clear table/i, "🧽"], [/Scan Apple/i, "🍎"], [/Scan Milk/i, "🥛"],
    [/^\$|^Give \$/i, "💵"], [/receipt|Print two copies/i, "🧾"]
  ];

  function objectCue(label) {
    return cueGroups.find(([pattern]) => pattern.test(label))?.[1] || null;
  }

  /** Generate a repeatable stream independently of other town activities. */
  function generator(seed) {
    let value = seed >>> 0;
    return size => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return Math.floor(value * size / 4294967296);
    };
  }

  function shuffle(items, draw) {
    const result = items.slice();
    for (let end = result.length - 1; end > 0; end--) {
      const index = draw(end + 1);
      [result[index], result[end]] = [result[end], result[index]];
    }
    return result;
  }

  /** Each object has a stable action label. Only the current work order determines its effect. */
  function task(prompt, objects, target, hint, quantity = 1) {
    return {prompt, objects, target, hint, quantity};
  }

  function shipment(draw, extended) {
    const shelves = ["A1", "B4", "C2"];
    const packages = ["Padded mailer", "Small carton", "Large carton"];
    const docks = ["North", "West", "East"];
    const item = draw(3);
    const dock = draw(3);
    const count = extended ? 2 + draw(3) : 1;
    const product = ["Notebook", "Mug", "Cushion"][item];
    return [
      task(product + " × " + count + " · Bin " + shelves[item], shelves.map(id => "Pick from " + id),
        item, "Match both the letter and the number.", count),
      task("Packing slip · " + packages[item], packages, item, "Use the container named on the slip."),
      task("Seal the parcel", ["Packing tape", "Address label", "Shelf tag"], 0, "Tape holds the flaps shut."),
      task("Outbound route · " + docks[dock], docks.map(name => name + " dock"), dock, "Match the route to the dock sign.")
    ];
  }

  function linens(draw, extended) {
    const fabrics = ["Cotton towels", "Wool scarves", "Linen sheets"];
    const wash = ["Warm wash", "Cool gentle wash", "Cool wash"];
    const dry = ["Tumble low", "Dry flat", "Line dry"];
    const storage = ["Bath shelf", "Accessory drawer", "Bed shelf"];
    const index = draw(3);
    return [
      task("Collect " + fabrics[index], fabrics, index, "Look for the item on the linen list.", extended ? 2 + draw(2) : 1),
      task("Care tag · " + wash[index], wash, index, "Use the wash setting printed on this tag."),
      task("Care tag · " + dry[index], dry, index, "Read the drying instruction on the tag."),
      task("Put away " + fabrics[index], storage, index, "The storage guide says " + storage[index] + ".")
    ];
  }

  function guestRoom(draw, extended) {
    const rooms = ["101", "203", "315"];
    const room = draw(3);
    const knock = task("Service requested · Room " + rooms[room], rooms.map(n => "Knock at " + n), room, "Check all three digits.");
    if (draw(4) === 0) {
      return [
        knock,
        task("Guest says “Please come back later.”", ["Leave and reschedule", "Enter now", "Keep knocking"], 0,
          "Respect the request for privacy."),
        task("Update the service list for room " + rooms[room], rooms.map(n => "Defer " + n), room,
          "Mark the same room for another visit.")
      ];
    }
    const surfaces = ["Desk", "Mirror", "Floor"];
    const surface = draw(3);
    const supplies = ["Fresh towel", "Pillowcase", "Water glass"];
    const supply = draw(3);
    const count = extended ? 2 + draw(2) : 1;
    return [
      knock,
      task("Guest says come in · Collect used linen", ["Laundry cart", "Clean shelf", "Waste bin"], 0, "Keep used linen separate."),
      task("Clean the " + surfaces[surface].toLowerCase(), ["Dust cloth", "Glass cloth", "Floor mop"], surface,
        "Use the " + ["dust cloth", "glass cloth", "floor mop"][surface] + "."),
      task("Restock · " + supplies[supply] + " × " + count, supplies, supply, "Choose the requested supply once for each item.", count),
      task("Leave room " + rooms[room] + " ready", ["Return cart to closet", "Leave cart in doorway", "Put cart by bed"], 0, "Keep the doorway clear.")
    ];
  }

  function journey(draw, extended) {
    const lines = ["Route 4", "Route 8", "Route 12"];
    const places = ["Library", "Market", "Park"];
    const line = draw(3);
    const destination = draw(3);
    const stops = [destination, (destination + 1) % 3, (destination + 2) % 3];
    const travel = extended ? 2 : 1;
    return [
      task("To " + places[destination] + " · " + lines[line], lines, line, "Read the number on the bus."),
      task("Use a day pass", ["Tap day pass", "Tap library card", "Tap store card"], 0, "Find your transit pass."),
      ...stops.slice(0, travel + 1).reverse().map(stop =>
        task("Going to " + places[destination] + " · Next stop " + places[stop],
          ["Stay on bus", "Request stop", "Return to depot"], stop === destination ? 1 : 0,
          "Request a stop only when the next place matches your destination.")),
      task("Bus stopped at " + places[destination], places.map(place => "Exit at " + place), destination, "Use the exit at your destination.")
    ];
  }

  function table(draw, extended) {
    const numbers = ["Table 2", "Table 5", "Table 9"];
    const tableIndex = draw(3);
    const drinks = ["Water", "Apple juice", "Iced tea"];
    const drink = draw(3);
    const sides = ["Soup", "Salad", "Bread"];
    const side = draw(3);
    const guests = extended ? 2 + draw(2) : 1;
    return [
      task("Set places for " + guests, ["Place setting", "Bill folder", "Menu stand"], 0, "One place setting per guest.", guests),
      task("Drink order · " + drinks[drink], drinks, drink, "Check the drink on the ticket."),
      task("Guest changed the side to " + sides[side], sides, side, "Use the updated side."),
      task("Deliver to " + numbers[tableIndex], numbers, tableIndex, "Read the number on the ticket."),
      task("Guest asks for the bill", ["Bring check", "Refill drink", "Clear table"], 0, "A check lists what the meal costs.")
    ];
  }

  const money = cents => "$" + (cents / 100).toFixed(2);

  function checkout(draw, extended) {
    const items = ["Apple", "Milk", "Bread"];
    const item = draw(3);
    const price = [100, 200, 300][item] + (extended ? 25 * (1 + draw(3)) : 0);
    const count = extended ? 2 : 1;
    const total = price * count;
    const paid = total > 500 ? 1000 : 500;
    const change = paid - total;
    const receipt = draw(2);
    return [
      task(items[item] + " × " + count + " at " + money(price), items.map(name => "Scan " + name), item, "Scan each item once.", count),
      task("Payment · " + money(paid), ["$1.00 bill", "$5.00 bill", "$10.00 bill"], paid === 500 ? 1 : 2, "Match the payment to the bill."),
      task("Total " + money(total) + " · Paid " + money(paid), [change, change + 50, change >= 50 ? change - 50 : change + 100].map(n => "Give " + money(n)), 0,
        "Subtract the total from the payment. Give " + money(change) + "."),
      task(receipt ? "Customer wants a receipt" : "Customer declines a receipt",
        ["Skip receipt", "Print receipt", "Print two copies"], receipt, "Follow the customer's choice.")
    ];
  }

  const builders = {warehouse: shipment, laundry: linens, housekeeping: guestRoom,
    transportation: journey, restaurant: table, cashier: checkout};

  /** Build once per order. Changes to presentation never consume random draws. */
  function start(room, seed, extended = false) {
    if (!Object.hasOwn(builders, room)) throw new RangeError("Unknown activity");
    const draw = generator(seed);
    const tasks = builders[room](draw, extended).map(step => {
      const positions = shuffle([0, 1, 2], draw);
      const omitted = step.objects[0] === "Stay on bus" ? 2 : (step.target + 1 + draw(2)) % 3;
      const options = extended ? positions : positions.filter(id => id !== omitted);
      return {...step, options};
    });
    return {room, seed: seed >>> 0, extended, tasks, index: 0, count: 0, history: [], notice: ""};
  }

  /** Undo restores the exact prior quantity, including across a stage boundary. */
  function transition(state, action) {
    if (action.type === "restart") return start(state.room, state.seed, state.extended);
    if (action.type === "skip") return start(state.room, Math.imul(1664525, state.seed) + 1013904223, state.extended);
    const {tasks, index, count, history} = state;
    if (action.type === "undo" && history.length) {
      return {...state, ...history.at(-1), history: history.slice(0, -1), notice: "Last action undone."};
    }
    const step = tasks[index];
    if (!step || action.type !== "choose" || !step.options.includes(action.id)) return state;
    if (action.id !== step.target) return {...state, notice: "Try another object or ask for a clue."};
    const complete = count + 1 === step.quantity;
    return {...state, history: [...history, {index, count}], index: complete ? index + 1 : index,
      count: complete ? 0 : count + 1, notice: step.objects[action.id] + " ✓"};
  }

  return {titles, roomCues, togglePlan, roomStatus, rehearsalGoals, selectGoal, planProgress, reviewActions, objectCue, start, transition};
})();
if (typeof module !== "undefined") module.exports = practiceRounds;
