/**
 * ui-player-chip.js — Who is playing, in small. The chip on Home, the line at the top of Settings, and a check that this tab still
 * belongs to the same player: with two tabs open, one of them can change the player for both (roadmap items 944 and 945).
 */
/** The id of whoever is playing now, or nothing when the browser won't say. */
const playingNow = () => {
  try {
    return playerProfiles.active(localStorage).id;
  } catch {
    return null;
  }
};
const playingAtStart = playingNow();
/** Is it still the player this page started with? A question that was asked before a change no longer counts. */
const samePlayer = () => playingNow() === playingAtStart;
/** More than one player, or a guest: then it helps to say whose things these are. */
function severalPlay() {
  try {
    return playerProfiles.visiting(localStorage) || playerProfiles.list(localStorage).players.length > 1;
  } catch {
    return false;
  }
}
/** "Playing: 🌻 Sam" on Home once there is more than one player. For a guest, the way to end the visit is right there. */
function playerChip() {
  if (!severalPlay()) return null;
  const guest = playerProfiles.visiting(localStorage),
    chip = button("Playing: " + playerProfiles.label(playerProfiles.active(localStorage)), openWhosPlaying, "player-chip"),
    box = el("div", undefined, "player-chip-row");
  chip.dataset.secondaryScan = "true";
  box.dataset.catalog = "player-chip";
  box.append(chip, ...(guest ? [button("End the visit", openEndVisit, "player-chip")] : []));
  return box;
}
/** "These are 🌻 Sam’s." above settings or saved things, so nobody changes someone else's. Nothing when one person plays here. */
function playerTag(words = "Settings for ") {
  if (!severalPlay()) return "";
  const p = playerProfiles.active(localStorage),
    line = el("p", words + playerProfiles.label(p), "player-tag");
  return line;
}
/** A question that is too old: someone else is playing now. Says so, changes nothing, and gives back true. */
function playerChanged() {
  if (samePlayer()) return false;
  openPlayerChanged();
  return true;
}
if (typeof window !== "undefined") {
  practiceSettings.register({ id: "players", label: "Who's playing?", type: "action", run: () => openWhosPlaying() });
  /** Another tab wrote something: cover this one when it was the player. */
  addEventListener("storage", e => {
    if (e.key === playerProfiles.LIST || e.key === playerProfiles.VISIT) playerChanged();
  });
  /** A page the browser kept and shows again may be old, too. */
  addEventListener("pageshow", e => e.persisted && playerChanged());
  /** Marks a box someone typed in, so changing players can say that words may be lost. The words are never read. */
  document.addEventListener("input", e => e.target.dataset && (e.target.dataset.typed = ""), true);
}
async function openSeed(kind) {
  if (kind === "garden") {
    const s = { plots: [{ k: "tomato", g: 4, w: "" }, null, null, null, null, null], plans: ["carrot", "kale", null, null, null, null], basket: { tomato: 5, kale: 1 }, jar: 0, shared: 0, last: "" };
    localStorage.setItem("practiceworld.garden.v1", JSON.stringify(s));
    return openMyGarden();
  }
  localStorage.setItem("practiceworld.pet.v1", JSON.stringify({ kind, careDays: ["2026-12-01","2026-12-02","2026-12-03","2026-12-04"], plays: 12, bring: false, nest: kind === "turtle" ? "tree" : undefined }));
  return openMyPet();
}
