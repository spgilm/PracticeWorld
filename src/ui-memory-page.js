/** ui-memory-page.js — Memory pages: a photo and some words about someone, a pet or a place (roadmap item 149). They stay on this device. */
function openMemoryPage() {
  const KEY = "practiceworld.memory-pages.v1",
    MAX = 12,
    dialog = dayWorkspace.open("My memory pages"),
    page = el("div");
  dialog.classList.add("lessons", "memory-pages");
  dialog.append(page);
  const text = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f<>]/g, " ").slice(0, n) : "");
  /** The memory pages saved on this device, cleaned up, or none. */
  const load = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return (Array.isArray(v) ? v : [])
        .filter(x => /^m[0-9a-z]{4,10}$/.test(x?.id))
        .map(x => ({ id: x.id, name: text(x.name, 40), words: text(x.words, 400) }))
        .slice(0, MAX);
    } catch {
      return [];
    }
  };
  /** Saves the memory pages. Returns false when the browser won't store them. */
  const save = list => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch {
      announce("This browser is not saving right now.");
      return false;
    }
  };
  const slot = m => "about:memory-" + m.id;
  /** My memory pages as a shelf, each with its photo when it has one, and a new page. */
  function list(from) {
    const all = load(),
      shelf = el("div", undefined, "memory-shelf");
    // A card for each memory page, with its name and, once it loads, its photo.
    for (const m of all) {
      const b = button("", () => edit(m.id), "memory-page-card");
      b.dataset.memory = m.id;
      b.append(el("strong", m.name || "A page without a name"));
      /** Shows the page's photo on its button once it loads. */
      photoStore.url(slot(m)).then(u => {
        if (u && b.isConnected) {
          const i = el("img");
          i.src = u;
          i.alt = "";
          b.prepend(i);
        }
      });
      shelf.append(b);
    }
    page.replaceChildren(el("p", "Make a page for a person, a pet or a place you want to remember. Take as long as you like."), shelf);
    const add = button(
      "Make a new page",
      /** Makes a new empty page and opens it. */
      () => {
        const m = { id: "m" + Date.now().toString(36).slice(-7), name: "", words: "" };
        if (save([m, ...load()])) edit(m.id);
      },
      "vs-primary"
    );
    add.disabled = all.length >= MAX;
    page.append(add);
    if (from) (shelf.querySelector('[data-memory="' + from + '"]') || add).focus();
  }
  /** Edit one memory page: its name, words and photo, saved as they change. */
  function edit(id) {
    const m = load().find(x => x.id === id);
    if (!m) return list();
    const put = () => save(load().map(x => (x.id === id ? m : x))),
      h = el("h3", m.name || "A new page"),
      name = el("input"),
      nl = el("label", "Who or what is it about?", "vs-field"),
      words = el("textarea"),
      wl = el("label", "What I want to remember", "vs-field"),
      file = el("input"),
      fl = el("label", "Add a photo", "vs-field"),
      pic = el("div", undefined, "memory-photo");
    h.tabIndex = -1;
    name.maxLength = 40;
    name.value = m.name;
    /** Saves the name as it is typed and shows it as the heading. */
    name.oninput = () => {
      m.name = text(name.value, 40);
      h.textContent = m.name || "A new page";
      put();
    };
    nl.append(name);
    words.maxLength = 400;
    words.rows = 5;
    words.value = m.words;
    /** Saves the words as they are typed. */
    words.oninput = () => {
      m.words = text(words.value, 400);
      put();
    };
    wl.append(words);
    file.type = "file";
    file.accept = "image/*";
    fl.append(file);
    /** Shows the page's photo, if there is one, with a way to remove it. */
    const show = () =>
      photoStore.url(slot(m)).then(u => {
        pic.replaceChildren();
        if (!u) return;
        const i = el("img");
        i.src = u;
        i.alt = m.name ? "Photo of " + m.name : "My photo";
        pic.append(
          i,
          /** Takes the photo off the page. */
          button("Take the photo off", async () => {
            await photoStore.detach(slot(m));
            show();
            file.focus();
          })
        );
      });
    /** Saves the chosen photo for this page on this device. */
    file.onchange = async () => {
      if (!file.files[0]) return;
      try {
        await photoStore.attach(slot(m), file.files[0]);
        show();
      } catch {
        announce("That photo could not be added. Try another one.");
      }
    };
    // Words to start from, for a day when it's hard to think of any.
    const starts = el("div", undefined, "day-actions");
    // A button for each way to start a sentence.
    for (const s of ["We used to ", "I liked it when ", "It makes me laugh that ", "I miss "])
      starts.append(
        /** Adds the start of the sentence on a new line and goes on typing. */
        button(s.trim() + "…", () => {
          words.value = (words.value ? words.value.trimEnd() + "\n" : "") + s;
          words.oninput();
          words.focus();
        })
      );
    const tools = el("div", undefined, "day-actions");
    tools.append(
      button("Read aloud", () => practiceAudio.readText([m.name, m.words].filter(Boolean).join(". "))),
      /** Prints the page with its photo. */
      button("Print this page", () => {
        const img = pic.querySelector("img")?.cloneNode();
        printSheet(m.name || "My memory page", [...(img ? [img] : []), ...m.words.split("\n").map(l => el("p", l))]);
      }),
      /** Asks first before deleting the page. */
      button("Delete this page", () => {
        const sure = el("div", undefined, "day-actions");
        sure.append(
          el("p", "Delete this page and its photo?"),
          /** Deletes the page and its photo, and shows the list. */
          button("Yes, delete it", async () => {
            await photoStore.detach(slot(m)).catch(() => {});
            save(load().filter(x => x.id !== id));
            list();
            page.querySelector("button")?.focus();
            announce("The page was deleted.");
          }),
          button("No, keep it", () => sure.remove(), "vs-primary")
        );
        tools.after(sure);
        sure.querySelector("button").focus();
      }),
      button("All my pages", () => list(id), "vs-primary")
    );
    page.replaceChildren(h, pic, nl, fl, wl, el("p", "Not sure how to start?"), starts, tools);
    show();
    h.focus();
  }
  list();
}
