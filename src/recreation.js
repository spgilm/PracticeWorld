/**
 * Fictional recreation state: transit, golf, fishing, music, photography,
 * gallery and access preferences. Nothing is persisted outside the session.
 */
(() => {
  "use strict";

  const melodyLimit = 16;
  const melodyCollectionLimit = 8;
  const musicPaces = Object.freeze({gentle: 0.40, standard: 0.24});
  const stops = ["Town square", "Garden", "Lakeside", "Arts center"];
  const colors = ["teal", "blue", "plum", "gold", "green"];
  const views = ["Town square", "Lakeside", "Garden", "Arts center"];
  const notes = ["C", "D", "E", "G", "A"];
  const puttDistances = Object.freeze({short: 1, medium: 2, long: 3});
  const fishSpecies = ["Perch", "Trout", "Bluegill"];

  /** Create independent collections and default access preferences. */
  function start() {
    return {
      destination: null,
      stop: 0,
      riding: false,
      golf: 0,
      cast: false,
      fish: [],
      catchCount: 0,
      music: [],
      melodies: [],
      musicPace: "standard",
      accessory: "none",
      photos: [],
      art: [],
      access: {motion: true, density: "full", help: true, contrast: false}
    };
  }

  /** Check a collection index before accessing or removing a saved melody. */
  function validMelodyIndex(state, index) {
    return Number.isInteger(index) && index >= 0 && index < state.melodies.length;
  }

  /**
   * Apply one recreation action without mutating the previous state.
   * Blocked actions return the original state; invalid authored identifiers throw.
   * @param {object} state Current recreation state.
   * @param {object} action Action type and any required authored values.
   * @returns {object} Next recreation state.
   */
  function transition(state, action) {
    switch (action.type) {
      case "destination":
        if (!stops.includes(action.id)) throw Error("Unknown stop");
        if (state.riding) return state;
        return {...state, destination: action.id};

      case "board":
        if (state.riding || state.destination === null ||
            state.destination === stops[state.stop]) return state;
        return {...state, riding: true};

      case "advance": {
        if (!state.riding) return state;
        const stop = (state.stop + 1) % stops.length;
        return {...state, stop, riding: stops[stop] !== state.destination};
      }

      case "leave":
        return {...state, riding: false, destination: null};

      case "putt":
        if (!["short", "medium", "long"].includes(action.id)) throw Error("Unknown putt");
        return {...state, golf: Math.min(6, state.golf + puttDistances[action.id])};

      case "resetGolf":
        return {...state, golf: 0};

      case "cast":
        return {...state, cast: true};

      case "reel": {
        if (!state.cast) return state;
        const fish = fishSpecies[state.catchCount % 3];
        return {
          ...state,
          cast: false,
          catchCount: state.catchCount + 1,
          fish: [...state.fish.slice(-19), fish]
        };
      }

      case "release":
        return {...state, cast: false};

      case "note":
        if (!notes.includes(action.id)) throw Error("Unknown note");
        return {...state, music: [...state.music.slice(-(melodyLimit - 1)), action.id]};

      case "clearMusic":
        return {...state, music: []};

      case "musicPace":
        if (!Object.hasOwn(musicPaces, action.id)) throw Error("Unknown music pace");
        return {...state, musicPace: action.id};

      case "undoNote":
        return state.music.length ? {...state, music: state.music.slice(0, -1)} : state;

      case "saveMelody":
        if (!state.music.length || state.melodies.length >= melodyCollectionLimit) return state;
        return {...state, melodies: [...state.melodies, [...state.music]]};

      case "loadMelody":
        // Do not overwrite a composition that the player has not cleared.
        if (state.music.length || !validMelodyIndex(state, action.index)) return state;
        return {...state, music: [...state.melodies[action.index]]};

      case "removeMelody":
        if (!validMelodyIndex(state, action.index)) return state;
        return {...state, melodies: state.melodies.filter((_, index) => index !== action.index)};

      case "accessory":
        if (!["none", "hat", "scarf", "bag", "headphones"].includes(action.id)) {
          throw Error("Unknown accessory");
        }
        return {...state, accessory: action.id};

      case "photo":
        if (!views.includes(action.id)) throw Error("Unknown view");
        return state.photos.includes(action.id)
          ? state : {...state, photos: [...state.photos, action.id]};

      case "removePhoto":
        return {...state, photos: state.photos.filter(photo => photo !== action.id)};

      case "saveArt":
        if (!Array.isArray(action.tiles) || action.tiles.length !== 12 ||
            action.tiles.some(color => !["cream", ...colors].includes(color))) {
          throw Error("Invalid painting");
        }
        return {...state, art: [...state.art.slice(-7), [...action.tiles]]};

      case "removeArt":
        if (!Number.isInteger(action.index) || action.index < 0 || action.index >= state.art.length) {
          return state;
        }
        return {...state, art: state.art.filter((_, index) => index !== action.index)};

      case "access": {
        const validKey = Object.hasOwn(state.access, action.key);
        const validValue = action.key === "density"
          ? ["full", "simple"].includes(action.value)
          : typeof action.value === "boolean";
        if (!validKey || !validValue) throw Error("Invalid preference");
        return {...state, access: {...state.access, [action.key]: action.value}};
      }

      default:
        throw Error("Unknown recreation action");
    }
  }

  const api = {start, transition, stops, views, notes, melodyLimit, melodyCollectionLimit, musicPaces};
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.recreation = api;
})();
