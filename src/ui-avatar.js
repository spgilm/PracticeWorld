/**
 * ui-avatar.js — How the player looks, ready from the start: reads the saved look, wears it everywhere, and gives the
 * hands in small pictures the same skin tone. The studio where it is changed loads when it opens (ui-avatar-studio.js).
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
let avatarProfile = (() => {
  try {
    return avatarKit.load(localStorage);
  } catch {
    return avatarKit.start();
  }
})();
globalThis.practiceAvatarProfile = avatarProfile;
/**
 * Gives the hands in the small pictures the player's own skin tone, such as the hand for "stop" and the person for "I".
 * Faces and other people keep their colors, because they aren't the player.
 */
function wearPictureTones() {
  const [skin, line, hair] = avatarKit.pictureColors(avatarProfile),
    tones = document.getElementById("picture-tones") || document.createElement("style"),
    set = (name, base) =>
      `@font-palette-values ${name}{font-family:"PracticeWorld Pictures";base-palette:${base};override-colors:0 ${skin},1 ${line},2 ${hair}}`;
  tones.id = "picture-tones";
  // The second set starts from the font's colors for dark pages.
  tones.textContent = set("--mine", 0) + set("--mine-dark", 1) + "html{font-palette:--mine}html:root.theme-dark{font-palette:--mine-dark}";
  document.head.append(tones);
}
wearPictureTones();
// What the studio has open. It is kept here, because pausing and stopping (session.js, app.js) use it too.
let avatarDraft = null,
  avatarPaused = false;
/** Makes this look the person's look everywhere: town, rooms, hobbies and stories. */
function syncAvatar(profile) {
  avatarProfile = avatarKit.sanitize(profile);
  globalThis.practiceAvatarProfile = avatarProfile;
  globalThis.practiceAvatarAccessory = avatarProfile.accessory;
  personal = { ...personal, outfit: avatarProfile.outfit };
  rec = { ...rec, accessory: avatarProfile.accessory };
  if (roomGame) roomGame = { ...roomGame, avatar: avatarProfile.outfit };
  wearPictureTones();
}
