/**
 * day-changes.js — What someone changes in My day just for today, and the order they plan for tomorrow (roadmap items
 * 701–707, 710 and 720). Pure rules: each function takes a day (src/day.js) and gives back the parts of it that are new.
 * The usual day is kept in `usual` the first time today becomes different, so tomorrow is as always.
 */
const dayChanges = (() => {
  "use strict";
  const kit = typeof module === "object" && module.exports ? require("./day.js") : globalThis.dayKit;
  const MAX_GAPS = 3;
  const has = (rows, id) => rows.some(row => row.id === id);
  /** Today's new rows, with the usual day put aside the first time. */
  const today = (day, rows, more = {}) => ({ rows, usual: day.usual || day.rows, ...more });
  /** The first free number for a row that isn't an activity: gap-1, gap-2 … Null when all are in use. */
  const free = (rows, name, max) => {
    for (let n = 1; n <= max; n++) if (!has(rows, name + "-" + n)) return name + "-" + n;
    return null;
  };
  const isKept = (day, id) => (day.keep || []).includes(id);
  /** What can still change today: activities that aren't done and don't have to stay where they are. */
  const open = day => day.rows.filter(row => !row.completed && !row.kind && !isKept(day, row.id));
  /** Activities that could go on today: not there yet, not set aside and not one of two to pick from. */
  const others = day => {
    const taken = [
      ...kit.idsOf(day.rows),
      ...(day.aside || []).map(a => a.row.id),
      ...day.rows.flatMap(row => row.options || []),
      ...day.rows.map(row => row.instead)
    ];
    return [...day.custom, ...kit.library].filter(item => !taken.includes(item.id));
  };

  /** 701. Another activity in the place of this one, once. */
  function swap(day, id, other) {
    const item = kit.find(other, day.custom),
      row = open(day).find(r => r.id === id);
    if (!row || !item || !others(day).includes(item)) throw Error("Pick something that isn’t on your day yet.");
    return today(
      day,
      day.rows.map(r => (r === row ? { ...kit.rowFor(item), instead: row.instead || row.id } : r))
    );
  }
  /** The usual activity is back in its place. */
  function unswap(day, id) {
    const row = day.rows.find(r => r.id === id),
      usual = row?.instead && kit.find(row.instead, day.custom);
    if (!usual || has(day.rows, usual.id)) return {};
    return { rows: day.rows.map(r => (r === row ? kit.rowFor(usual) : r)) };
  }

  /** 702. Not today: it leaves the day without being done. What was around it is kept, to put it back there. */
  function setAside(day, id) {
    const at = day.rows.findIndex(r => r.id === id),
      row = day.rows[at];
    if (!row || !open(day).includes(row)) return {};
    const note = { row, prev: day.rows[at - 1]?.id ?? null, next: day.rows[at + 1]?.id ?? null };
    return today(
      day,
      day.rows.filter(r => r !== row),
      { aside: [...(day.aside || []), note] }
    );
  }
  /**
   * 703. Back between the two it was between. When one of them has moved, it goes after the one that came before it, or
   * before the one that came after it, or to the end. `where` says which: "between", "after", "before" or "end".
   */
  function putBack(day, id) {
    const note = (day.aside || []).find(a => a.row.id === id);
    if (!note) return {};
    const { row, prev, next } = note,
      at = other => day.rows.findIndex(r => r.id === other),
      before = prev === null ? -1 : at(prev),
      after = next === null ? day.rows.length : at(next),
      whole = (prev === null || before >= 0) && after === before + 1,
      [index, where] = whole
        ? [after, "between"]
        : prev !== null && before >= 0
          ? [before + 1, "after"]
          : next !== null && after >= 0
            ? [after, "before"]
            : [day.rows.length, "end"];
    return {
      rows: [...day.rows.slice(0, index), row, ...day.rows.slice(index)],
      aside: day.aside.filter(a => a !== note),
      where,
      near: where === "before" ? next : where === "after" ? prev : null
    };
  }

  /** 704. Two activities for one place in the day. Neither is on the day until someone picks. */
  function offer(day, id, other) {
    const row = open(day).find(r => r.id === id),
      name = free(day.rows, "choice", 9),
      item = kit.find(other, day.custom);
    if (!row || !name || !item || !others(day).includes(item)) throw Error("Pick something that isn’t on your day yet.");
    const choice = { ...kit.special(name, [id, other], day.custom), instead: row.instead };
    return today(
      day,
      day.rows.map(r => (r === row ? choice : r))
    );
  }
  /** The one that was picked takes the place. The other one doesn't join the day. */
  function pick(day, choiceId, id) {
    const choice = day.rows.find(r => r.id === choiceId);
    if (!choice?.options?.includes(id)) return {};
    // The first of the two was on the day before, so picking it brings back the day as it was.
    const usual = choice.instead || (id === choice.options[0] ? null : choice.options[0]),
      row = { ...kit.rowFor(kit.find(id, day.custom)), ...(usual && usual !== id ? { instead: usual } : {}) };
    return { rows: day.rows.map(r => (r === choice ? row : r)) };
  }

  /** 710. Open time after an activity. It is only there to be there. */
  function leaveOpen(day, after) {
    const name = free(day.rows, "gap", MAX_GAPS),
      at = day.rows.findIndex(r => r.id === after);
    if (!name || at < 0) return {};
    return today(day, [...day.rows.slice(0, at + 1), kit.special(name), ...day.rows.slice(at + 1)]);
  }
  /** Takes open time off the day again. */
  const closeOpen = (day, id) => ({ rows: day.rows.filter(r => !(r.kind === "gap" && r.id === id)) });

  /** The two breaks in the library. */
  const breaks = ["break", "work-break"];
  /** A break offered as one of two choices or set aside is still spoken for. */
  const freeBreak = day => breaks.find(id => others(day).some(item => item.id === id));
  /** 705. A break after an activity that stays there: it has no Later and nothing takes its place. */
  function addBreak(day, after) {
    const id = freeBreak(day),
      at = day.rows.findIndex(r => r.id === after);
    if (!id || at < 0) return {};
    return today(day, [...day.rows.slice(0, at + 1), kit.rowFor(kit.find(id)), ...day.rows.slice(at + 1)], {
      keep: [...(day.keep || []), id]
    });
  }
  /** Keeps a break where it is, or lets it move again. For every day. */
  const keepBreak = (day, id, on) => ({
    keep: on
      ? [...new Set([...(day.keep || []), ...(breaks.includes(id) && has(day.rows, id) ? [id] : [])])]
      : day.keep.filter(k => k !== id)
  });

  /* ---- Several moves at once (706, 707) ---- */
  /** The longest run of ids that are in the same order in both lists. What isn't in it has moved. */
  function still(before, after) {
    const best = after.map(() => []);
    after.forEach((id, i) => {
      const at = before.indexOf(id);
      // The longest run so far that this one can follow.
      for (let j = 0; j < i; j++) if (best[j].length > best[i].length && before.indexOf(best[j].at(-1)) < at) best[i] = best[j];
      best[i] = [...best[i], id];
    });
    return best.reduce((a, b) => (b.length > a.length ? b : a), []);
  }
  /** Each activity that moved: where it was, where it goes, and what comes before it there. */
  function moves(before, after) {
    const same = still(before, after);
    return after
      .filter(id => !same.includes(id))
      .map(id => ({ id, from: before.indexOf(id) + 1, to: after.indexOf(id) + 1, after: after[after.indexOf(id) - 1] ?? null }));
  }
  /** The order with only the moves someone said yes to. The others stay beside what they were beside. */
  function withMoves(before, after, yes) {
    const all = moves(before, after).map(m => m.id),
      no = all.filter(id => !yes.includes(id)),
      row = id => ({ id });
    let rows = before.map(row);
    // Each move that was kept, first to last, goes after the nearest one that is already in its place.
    for (const id of after.filter(other => all.includes(other) && yes.includes(other)))
      rows = kit.placeLike(rows, after.filter(other => !no.includes(other)).map(row), id);
    return rows.map(r => r.id);
  }
  /** The ids that can be put in another order today. Done activities, open time and a kept break hold their places. */
  const movable = day => day.rows.filter(row => !row.completed && !isKept(day, row.id)).map(row => row.id);
  /** Today's rows with those ids in another order. */
  function reorder(day, ids) {
    const can = movable(day);
    if (ids.length !== can.length || !can.every(id => ids.includes(id))) throw Error("Each activity goes in the order once.");
    // The places of the activities that can move, filled one after another in the new order.
    const next = ids.map(id => day.rows.find(r => r.id === id));
    return day.rows.map(row => (can.includes(row.id) ? next.shift() : row));
  }
  /** The new order just for today, or for every day. */
  function applyOrder(day, ids, everyDay) {
    const rows = reorder(day, ids);
    if (!everyDay) return today(day, rows);
    if (!day.usual) return { rows };
    let usual = day.usual;
    // The usual day follows, one moved activity at a time, and keeps what is only there on usual days.
    for (const m of moves(movable(day), ids)) if (has(usual, m.id)) usual = kit.placeLike(usual, rows, m.id);
    return { rows, usual };
  }

  /* ---- Tomorrow (720) ---- */
  /** The day after this one, as a date. */
  const dayAfter = date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  /** The usual activities, or what is planned for tomorrow already. */
  function tomorrow(day, date) {
    const usual = kit.idsOf(day.usual || day.rows),
      planned = day.next?.date === kit.dateKey(dayAfter(date)) ? day.next.ids : null;
    return { usual, ids: planned || usual, planned: !!planned };
  }
  /** Keeps an order for tomorrow only. Today and the usual day don't change. */
  const planTomorrow = (day, ids, date) => ({ next: ids.length ? { date: kit.dateKey(dayAfter(date)), ids: [...ids] } : null });

  /** Today is a usual day again. What is done stays done. */
  function usualAgain(day) {
    if (!day.usual) return {};
    return {
      rows: day.usual.map(row => ({ ...row, completed: !!day.rows.find(r => r.id === row.id)?.completed })),
      usual: null,
      planned: false,
      aside: []
    };
  }
  /** Whether today is the usual day after all: the same activities in the same order, and nothing set aside. */
  const isUsual = day => !day.usual || (!day.aside?.length && kit.idsOf(day.usual).join() === kit.idsOf(day.rows).join());

  return {
    MAX_GAPS,
    breaks,
    open,
    others,
    swap,
    unswap,
    setAside,
    putBack,
    offer,
    pick,
    leaveOpen,
    closeOpen,
    freeBreak,
    addBreak,
    keepBreak,
    isKept,
    moves,
    withMoves,
    movable,
    reorder,
    applyOrder,
    tomorrow,
    planTomorrow,
    dayAfter,
    usualAgain,
    isUsual
  };
})();
if (typeof module === "object" && module.exports) module.exports = dayChanges;
