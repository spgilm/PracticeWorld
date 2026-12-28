/** ui-step-video.js — A how-to video on a My day step: add, watch, caption and delete (item 70). */
/** Video modeling: a short how-to video on a My day step, with captions a supporter types. */
function videoPicker(slot, onChange) {
  const box = el("div", undefined, "video-picker");
  const input = el("input");
  input.type = "file";
  input.accept = "video/*";
  input.setAttribute("capture", "environment");
  input.hidden = true;
  input.id = "video-input-" + slot.replace(/[^a-z0-9]/g, "-");
  const add = button("Add a how-to video", () => input.click(), "video-add");
  const has = !!videoStore.loadMap()[slot];
  const remove = button(
    "Delete the video",
    /** Deletes this step's video and says so. */
    async () => {
      await videoStore.detach(slot);
      onChange?.();
      announce("Video deleted.");
    },
    "video-remove"
  );
  remove.hidden = !has;
  /** Saves a video chosen from the device for this step, or says why it couldn't be added. */
  input.addEventListener("change", async () => {
    const f = input.files?.[0];
    if (!f) return;
    try {
      await videoStore.attach(slot, f, "");
      onChange?.();
      announce("Video added. It stays on this device. Only record people who agree to be filmed.");
    } catch (e) {
      announce(e.message || "That video couldn't be added.");
    }
  });
  box.append(input, add, remove);
  return box;
}
/** Shows the how-to video saved for a step, with its caption, which a supporter can edit. */
async function showStepVideo(slot, holder, label) {
  const v = videoStore.loadMap()[slot];
  holder.querySelector(".step-video")?.remove();
  if (!v) return;
  const src = await videoStore.url(slot).catch(() => null);
  if (!src) return;
  const fig = el("figure", undefined, "step-video");
  const video = el("video");
  video.src = src;
  video.controls = true;
  video.playsInline = true;
  video.setAttribute("aria-label", "How-to video: " + label);
  const cap = el("figcaption", v.caption || "No caption yet.", "video-caption");
  const edit = el("input");
  edit.id = "caption-" + slot.replace(/[^a-z0-9]/g, "-");
  edit.value = v.caption;
  edit.maxLength = 300;
  const l = el("label", "Caption (a supporter can type what happens)", "vs-field");
  l.append(edit);
  /** Saves the caption as the supporter types it, and shows it. */
  edit.addEventListener("change", () => {
    videoStore.setCaption(slot, edit.value);
    cap.textContent = edit.value || "No caption yet.";
  });
  fig.append(video, cap, l);
  holder.append(fig);
}
