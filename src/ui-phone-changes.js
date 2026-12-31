/**
 * ui-phone-changes.js — When the practice phone changes (phone-changes.js): menus next to each other, pictures an app can see, a lock, a
 * question that is too old, and a sample of a new look. They open from Fix it and from Passwords on the practice phone.
 */
/**
 * Opens one of them on the practice phone.
 * @param {object} phone From ui-practice-phone.js.
 * @param {object} practice From phone-changes.js.
 */
function phoneChange(phone, practice) {
  /** A menu as it looks on the phone. The line someone looks for is marked, with a word as well as a color. */
  const menu = ([title, lines, mark, word]) => {
    const box = el("div", undefined, "change-menu"),
      list = el("ul");
    // One line of the menu for each setting.
    for (const line of lines) {
      const li = el("li", line, line === mark ? "is-here" : "");
      if (line === mark) li.append(el("small", word));
      list.append(li);
    }
    box.append(el("h4", title), list);
    return box;
  };
  /** The pretend pictures. Each one says whether the app can see it. */
  const album = ({ pictures, sees }) => {
    const list = el("ul", undefined, "change-album");
    for (const [id, pic, name] of pictures) {
      const li = pictured(el("li", undefined, sees.includes(id) ? "is-seen" : ""), pic, name);
      li.append(el("small", sees.includes(id) ? "The app sees it" : "Only you see it"));
      list.append(li);
    }
    return list;
  };
  /** A few words in the look that is being tried. */
  const sample = ({ size, strong }) => {
    const box = el("div", undefined, "change-sample" + (size === "large" ? " is-large" : "") + (strong ? " is-strong" : ""));
    box.append(el("strong", "Bus 12"), el("span", "Your bus comes in 5 minutes."));
    return box;
  };
  phone.go(practice.title, s => {
    const box = el("div");
    s.append(box);
    stepPractice(
      box,
      practice,
      view => {
        const parts = [];
        if (view.menus) {
          const both = el("div", undefined, "change-menus");
          both.append(...view.menus.map(menu));
          parts.push(both);
        }
        if (view.pictures) parts.push(album(view));
        if (view.setting) {
          const row = el("p", undefined, "change-setting");
          row.append(el("span", view.setting[0]), el("strong", view.setting[1]));
          parts.push(row);
        }
        if (view.ask) {
          const card = el("div", undefined, "change-ask" + (view.old ? " is-old" : ""));
          card.append(el("strong", view.ask), el("small", view.old ? "This question is too old" : "Waiting for your answer"));
          parts.push(card);
        }
        if (view.lock)
          parts.push(
            pictured(
              el("p", undefined, "change-lock"),
              view.lock === "open" ? "🔓" : "🔒",
              view.lock === "open" ? "Practice mail is open" : "Practice mail is locked"
            )
          );
        if (view.sample) parts.push(sample(view.sample));
        return parts;
      },
      button("Back to the list", () => phone.back())
    );
  });
}
