"use strict";
/** The guided tour overlay: highlight ring plus a small dialog with Back, Next and Skip. */
function openTour() {
  goToPage("home");
  const visible = node => !!node && node.getClientRects().length > 0 && !node.closest("[hidden]");
  /** The tour's stops, each with the first thing on screen it points at. A stop with nothing showing is left out. */
  const steps = practiceTour.steps
    .map(step => ({
      ...step,
      node: [...document.querySelectorAll(step.target)].find(visible)
    }))
    .filter(step => step.node);
  if (!steps.length) return;
  const opener = document.activeElement;
  const ring = el("div", undefined, "tour-ring");
  ring.setAttribute("aria-hidden", "true");
  const box = el("dialog", undefined, "tour-box");
  box.setAttribute("aria-labelledby", "tour-title");
  document.body.append(ring, box);
  let index = 0;
  /** Moves the highlight ring and the dialog to the current step, keeping both on screen. */
  function place() {
    const step = steps[index];
    step.node.scrollIntoView({ block: "center", behavior: "instant" });
    const r = step.node.getBoundingClientRect();
    Object.assign(ring.style, {
      top: r.top + scrollY - 6 + "px",
      left: r.left + scrollX - 6 + "px",
      width: r.width + 12 + "px",
      height: r.height + 12 + "px"
    });
    const title = el("h2", step.title);
    title.id = "tour-title";
    title.tabIndex = -1;
    const count = el("p", "Stop " + (index + 1) + " of " + steps.length, "tour-count");
    const actions = el("div", undefined, "tour-actions");
    if (index > 0)
      actions.append(
        /** Goes back one stop. */
        button("Back", () => {
          index--;
          place();
        })
      );
    actions.append(
      index < steps.length - 1
        ? button(
            "Next",
            /** Goes on to the next stop. */
            () => {
              index++;
              place();
            },
            "primary"
          )
        : button("Finish", finish, "primary")
    );
    actions.append(
      authoredLineButton("Read aloud", () => step.title + ". " + step.text),
      button("Skip tour", finish)
    );
    box.replaceChildren(count, title, el("p", step.text), actions);
    if (!box.open) box.showModal();
    title.focus();
  }
  /** Ends the tour. */
  function finish() {
    box.close();
  }
  box.addEventListener(
    "close",
    /** When the tour closes, its ring and box go away and focus goes back where it was. */
    () => {
      ring.remove();
      box.remove();
      if (opener?.isConnected) opener.focus();
    },
    { once: true }
  );
  place();
}
