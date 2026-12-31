/**
 * saved-things.js — "What is saved here": every kind of thing PracticeWorld keeps in this browser, in plain words
 * (roadmap items 245, 456 and 464). A test compares this list with every key in the code, so nothing is kept without being listed.
 */
const savedThings = (() => {
  "use strict";
  const PREFIX = "practiceworld.";
  /** `type` is what sort of data it is (item 456): "private" (health, meetings, pictures, people), "yours" (written or made by
   * the person), "progress" (what was played or finished) or "choice" (a setting). scripts/data-map.js writes the full table. */
  /** `keys` are names after "practiceworld.". One that ends with "*" covers every name that starts that way. */
  const kinds = Object.freeze(
    [
      {
        id: "day",
        type: "yours",
        title: "My day and routines",
        about: "Your day, your steps, chores and your tools, with About me.",
        keys: ["myday", "myday.v2.*", "mytools.v1", "chores.v1", "suggest.v1", "daily-idea.v1"]
      },
      {
        id: "stories",
        type: "progress",
        title: "Stories",
        about: "Saved places, your list, your notes, endings you found, your journal and chapters.",
        keys: [
          "town-memory.v1",
          "story-places.v1",
          "my-stories.v1",
          "story-endings.v1",
          "story-journal.v1",
          "story-help.v1",
          "story-voice.v1",
          "chapters.v1"
        ]
      },
      {
        id: "kits",
        type: "yours",
        title: "Hands-on activities",
        about: "Cards and lists you asked to keep, such as meals and where things go.",
        keys: ["kits.v1"]
      },
      { id: "talk", type: "yours", title: "Talk board", about: "Your own boards and phrases.", keys: ["aac-boards.v1", "talk-board.v1"] },
      {
        id: "health",
        type: "private",
        title: "Health and calm",
        about: "Health cards, where it hurts, and your calm plan.",
        keys: ["health-cards.v1", "body-card.v1", "calm-plan.v1", "quiet-choice.v1", "quiet-keep.v1"]
      },
      {
        id: "rights",
        type: "private",
        title: "Choices and meetings",
        about: "Decisions, advocacy cards, goals and meeting plans.",
        keys: ["decisions.v1", "advocacy.v1", "goals.v2", "meeting.v1", "interests.v1"]
      },
      {
        id: "work",
        type: "yours",
        title: "Work and money",
        about: "Practice resume, applications, interview answers, jobs and savings.",
        keys: [
          "resume.v1",
          "application.v1",
          "interview.v1",
          "job-likes.v1",
          "saved-jobs.v1",
          "job-tasks.v1",
          "work-week.v1",
          "small-business.v1",
          "savings.v1"
        ]
      },
      {
        id: "made",
        type: "yours",
        title: "Things you made",
        about: "Paintings, mosaics, comics, pictures, songs, memory pages, your apartment, garden and pet.",
        keys: [
          "paint.v1",
          "mosaic.v1",
          "comics.v1",
          "scenes.v1",
          "songs.v1",
          "memory-pages.v1",
          "apartment.v1",
          "garden.v1",
          "pet.v1",
          "pet-school.v1",
          "avatar.v1"
        ]
      },
      {
        id: "play",
        type: "progress",
        title: "Play",
        about: "Stickers, photos, the practice phone, fish you met, and what you do most.",
        keys: [
          "stickers.v1",
          "album.v1",
          "practice-phone.v1",
          "hobbies.v1",
          "activity.v1",
          "used.v1",
          "page-order.v1",
          "celebrate.v1",
          "holidays.v1",
          "guide.v1"
        ]
      },
      {
        id: "staff",
        type: "progress",
        title: "Staff training",
        about: "Finished courses, practice shifts, notes and team plans. No real names belong here.",
        keys: [
          "academy.v1",
          "academy-dates.v1",
          "academy-refresher.v1",
          "academy-shift.v1",
          "academy-state",
          "academy-tools.v1",
          "team.v1",
          "team-plan.v1",
          "supporter-notes.v1"
        ]
      },
      {
        id: "look",
        type: "choice",
        title: "How it looks and sounds",
        about: "Colors, text size, voice, language, scanning and shortcuts.",
        keys: [
          "display.v1",
          "larger-text.v1",
          "sound-tools.v1",
          "reading.v1",
          "choices.v1",
          "simple.v1",
          "sky",
          "weather.v1",
          "real-photos.v1",
          "sounds.v1",
          "quiet-games.v1",
          "hear-first.v1",
          "speech-rate",
          "speech-voice.v1",
          "language",
          "staff-language",
          "play-access.v1",
          "homeLayout",
          "catalogOpen.*",
          "scan-mode.v1",
          "scan-rows.v1",
          "scan-first.v1",
          "scan-more.v1",
          "one-hand.v1",
          "my-tiles.v1",
          "most-used.v1",
          "by-fours.v1",
          "scan-speed.v1",
          "dwell-time.v1",
          "shortcuts.v1",
          "build-notes.v1",
          "role.v1",
          "setup-wizard.v1"
        ]
      },
      {
        id: "files",
        type: "private",
        title: "Your own pictures and videos",
        about: "Which steps have a picture or video of yours, and which interview recordings are yours.",
        // The pictures themselves are in the browser's file store, so they are taken off where they were added.
        stays: "Take these off in My day, on the step where you added them, or with Delete several at once.",
        keys: ["photos.v1", "videos.v1", "take-shelf.v1"]
      },
      {
        id: "privacy",
        type: "choice",
        title: "Privacy choices",
        about: "The setup lock, not being counted, and using your voice.",
        stays: "Change these in Settings.",
        keys: ["setup-lock", "no-count.v1", "speech-input.v1", "ai-partner.v1"]
      },
      {
        id: "device",
        type: "private",
        title: "People on this device",
        about: "The list of players, their saved things, a guest visit and demo mode.",
        // Not one player's: it is the same whoever is playing (item 946).
        everyone: true,
        stays: "Change these in Who’s playing.",
        keys: ["players.v1", "player.*", "visit.v1", "demo.v1", "demo.backup"]
      }
    ].map(kind => Object.freeze({ ...kind, keys: Object.freeze(kind.keys) }))
  );
  const fits = (pattern, name) => (pattern.endsWith("*") ? name.startsWith(pattern.slice(0, -1)) : name === pattern);
  /** The kind a stored key belongs to, or null when it isn't ours or isn't listed. */
  function kindOf(key) {
    if (typeof key !== "string" || !key.startsWith(PREFIX)) return null;
    const name = key.slice(PREFIX.length);
    return kinds.find(kind => kind.keys.some(pattern => fits(pattern, name))) || null;
  }
  /** Every PracticeWorld key in storage. */
  function keysIn(storage) {
    const out = [];
    // Go through every key in storage and keep PracticeWorld ones.
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (typeof key === "string" && key.startsWith(PREFIX)) out.push(key);
    }
    return out.sort();
  }
  /** What is here now: each kind that has something, with its keys and size in letters. Keys nobody listed come last. */
  function look(storage) {
    const all = keysIn(storage),
      size = keys => keys.reduce((sum, key) => sum + (storage.getItem(key) || "").length, 0),
      found = kinds.map(kind => ({ kind, keys: all.filter(key => kindOf(key) === kind) })),
      other = all.filter(key => !kindOf(key));
    if (other.length)
      found.push({ kind: { id: "other", title: "Other things", about: "Left from an older version.", keys: [] }, keys: other });
    return found.filter(entry => entry.keys.length).map(entry => ({ ...entry, size: size(entry.keys) }));
  }
  /** The keys of one kind, or of everything that can be deleted here with "all". */
  const keysOf = (storage, id) =>
    look(storage)
      .filter(entry => !entry.kind.stays && (id === "all" || entry.kind.id === id))
      .flatMap(entry => entry.keys);
  /** Deletes one kind, or everything that can be deleted here with "all". Gives back how many were deleted. */
  function clear(storage, id) {
    const gone = keysOf(storage, id);
    // Delete each key of the kinds chosen.
    for (const key of gone) storage.removeItem(key);
    return gone.length;
  }
  /** A size people can compare: "less than 1 KB", "12 KB". */
  const sizeWords = letters => (letters < 1024 ? "less than 1 KB" : Math.round(letters / 1024) + " KB");
  return { PREFIX, kinds, kindOf, look, keysOf, clear, sizeWords };
})();
if (typeof module === "object" && module.exports) module.exports = savedThings;
