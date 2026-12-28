/** ui-photo-picker.js — "Use my own photo" for a My day step: take one with the camera or pick a file. */
function photoPicker(slot, onChange) {
  const box = el("div", undefined, "photo-picker");
  const input = el("input");
  input.type = "file";
  input.accept = "image/*";
  input.setAttribute("capture", "environment");
  input.hidden = true;
  input.id = "photo-input-" + slot.replace(/[^a-z0-9]/g, "-");
  const add = button("Use my own photo", () => input.click(), "photo-add");
  const remove = button(
    "Remove my photo",
    /** Takes the photo off this place and says so. */
    async () => {
      await photoStore.detach(slot);
      onChange?.();
      announce("Photo removed.");
    },
    "photo-remove"
  );
  remove.hidden = !photoStore.loadMap()[slot];
  /** A photo chosen from the device is saved for this place; one that can't be read is turned down with a message. */
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      await photoStore.attach(slot, file);
      photoStore.persist();
      onChange?.();
      announce(globalThis.photoSync?.enabled() ? "Photo added. A copy goes to your account." : "Photo added. It stays on this device.");
    } catch {
      announce("That photo couldn't be added. Try a different picture.");
    }
  });
  box.append(input, add, remove);
  return box;
}
/** Shows the saved photo for a slot inside `holder`, if there is one. */
async function showOwnPhoto(slot, holder, alt) {
  const src = await photoStore.url(slot).catch(() => null);
  holder.querySelector(".own-photo")?.remove();
  if (!src) return;
  const img = el("img", undefined, "own-photo");
  img.src = src;
  img.alt = alt;
  img.onload = () => URL.revokeObjectURL(src);
  holder.prepend(img);
}
