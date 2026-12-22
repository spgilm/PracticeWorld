/** ui-event-banner.js — "This week in town" on Home. The event itself opens from ui-chapters.js. */
function townEventBanner() {
  const event = townEvents.eventFor(new Date());
  const box = el("section", undefined, "town-event-banner");
  box.dataset.catalog = "town-event";
  box.setAttribute("aria-label", "This week in town");
  const text = el("div");
  text.append(el("p", "This week in town", "event-kicker"), el("strong", event.title), el("p", event.blurb, "event-blurb"));
  const go = button("Go to the " + event.title.toLowerCase(), () => openTownEvent(event.id), "vs-primary town-event-go");
  go.dataset.secondaryScan = "true";
  const gift = button("Today’s surprise", () => openSurprise(), "town-event-gift");
  gift.dataset.secondaryScan = "true";
  box.append(
    pictureTiles.figure([event.setting, "Gus/wave"], { wide: true, phase: event.id === "lights" ? "evening" : "day" }),
    text,
    go,
    gift
  );
  return box;
}
