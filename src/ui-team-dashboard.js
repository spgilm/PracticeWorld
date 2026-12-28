/** Supervisor data stays in this view. Files replace the previous batch, including demo data. */
function teamCatalog() {
  return { ...academyLink.catalog(), shifts: shiftSim.shifts };
}

/** Makes a file of someone's own training record to give to a supervisor. It carries a team code, not a name. */
function exportPracticeRecord(state) {
  const group = el("details", undefined, "team-export");
  group.append(
    el("summary", staffT("Export team record")),
    el(
      "p",
      staffT(
        "Use a unique team code, not a name. The file contains the code, state, completed courses and recent shift results. Share only with your supervisor."
      )
    )
  );
  const label = el("label", staffT("Team code"), "vs-field");
  const input = el("input");
  input.maxLength = 16;
  input.autocomplete = "off";
  label.append(input);
  const status = el("p");
  status.setAttribute("role", "status");
  /** Downloads my practice file with the team code. The code must be 2 to 16 letters, digits or hyphens. */
  const save = button(staffT("Download practice file"), () => {
    const code = input.value.trim().toUpperCase();
    if (!teamDashboard.codeOK(code)) {
      status.textContent = staffT("Use 2 to 16 letters A–Z, digits or hyphens. Start with a letter or digit.");
      input.focus();
      return;
    }
    /** Every practice shift this person has done, with its date and score. */
    const history = shiftSim.shifts.flatMap(({ id }) => {
      const entries = academyShift(id)?.history;
      return Array.isArray(entries) ? entries.map(row => ({ id, date: row?.date, right: row?.right, total: row?.total })) : [];
    });
    const record = teamDashboard.clean(
      { format: teamDashboard.format, code, state, created: Date.now(), courses: [...academyCompleted()], history },
      teamCatalog()
    );
    if (!record) {
      status.textContent = staffT("Could not export this record.");
      return;
    }
    const link = el("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(record)], { type: "application/json" }));
    link.download = "practice-" + code + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    status.textContent = staffT("Download requested. Keep the file private.");
  });
  group.append(label, save, status);
  return group;
}

/** A supervisor's view of files staff gave them. It is not saved and not sent. */
function renderTeamDashboard(page, back) {
  stopSpeech();
  const catalog = teamCatalog();
  const title = el("h3", staffT("Team dashboard"));
  title.tabIndex = -1;
  const importLabel = el("label", staffT("Import practice files"), "vs-field");
  const input = el("input");
  input.type = "file";
  input.multiple = true;
  input.accept = ".json,application/json";
  importLabel.append(input);
  const status = el("p");
  status.setAttribute("role", "status");
  const output = el("section", undefined, "team-output");
  let version = 0;
  const demo = button(staffT("View sample team"), () => display(teamDashboard.examples(), true));
  const clear = button(staffT("Clear team"), () => display([]));
  page.replaceChildren(
    title,
    el(
      "p",
      staffT("Select up to 50 files together. The newest file per code counts. Each selection replaces this view. Nothing is uploaded.")
    ),
    importLabel,
    demo,
    clear,
    status,
    output,
    button(staffT("Back to courses"), back)
  );
  title.focus();
  /** Reads the chosen practice files and adds them up. Nothing is uploaded. */
  input.onchange = async () => {
    const files = Array.from(input.files);
    input.value = "";
    if (!files.length) return;
    const request = ++version;
    if (files.length > teamDashboard.maxFiles) {
      output.replaceChildren();
      status.textContent = staffT("Choose at most 50 files.");
      return;
    }
    const records = await Promise.all(
      /** Reads one file. Files over 64 KB or that aren't JSON are skipped. */
      files.map(async file => {
        if (file.size > 65536) return null;
        try {
          return JSON.parse(await file.text());
        } catch {
          return null;
        }
      })
    );
    if (request === version && output.isConnected) display(records);
  };
  /** Shows the records from the files. `sample` marks the made-up team. */
  function display(records, sample = false) {
    version++;
    output.replaceChildren();
    const { people, counts, rejected, duplicates, unknown } = teamDashboard.combine(records, catalog);
    const source = sample ? staffT("Fictional sample team") : staffT("Imported practice");
    status.textContent = records.length
      ? source +
        " · " +
        staffT("People {n} · Skipped files {bad} · Duplicates {repeat} · Unknown courses {unknown}", {
          n: people.length,
          bad: rejected,
          repeat: duplicates,
          unknown
        })
      : staffT("No records loaded.");
    if (!people.length) return;
    const names = new Map(staffAcademy.courses.map(c => [c.id, staffT(c.title)]));
    const tables = [];
    /** A table with headings a screen reader can follow. */
    function table(caption, headers, rows) {
      const grid = el("table", undefined, "record-table");
      const head = el("thead"),
        line = el("tr"),
        body = el("tbody");
      // A column heading for each header.
      for (const text of headers) {
        const th = el("th", text);
        th.scope = "col";
        line.append(th);
      }
      head.append(line);
      // A table row for each row, the first cell as the row's heading.
      for (const cells of rows) {
        const row = el("tr");
        /** The first cell heads its row; the others are plain cells. */
        cells.forEach((value, i) => {
          const cell = el(i ? "td" : "th");
          if (!i) cell.scope = "row";
          cell.append(value);
          row.append(cell);
        });
        body.append(row);
      }
      grid.append(el("caption", caption), head, body);
      tables.push(grid);
      return grid;
    }
    const team = table(
      staffT("Practice by person"),
      [staffT("Team code"), staffT("Rules for"), staffT("Courses completed")],
      /** A row for each person: their code, state, and the courses they finished. */
      people.map(person => [
        person.code,
        staffT(stateRules.list.find(r => r.code === person.state).name),
        person.courses.map(id => names.get(id)).join(", ") || staffT("Not yet")
      ])
    );
    const topics = table(
      staffT("Course coverage"),
      [staffT("Course"), staffT("People finished")],
      /** A bar for one activity: how many people tried it. */
      counts.map(({ id, count }) => {
        const bar = el("div", undefined, "team-bar");
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 100 8");
        svg.setAttribute("aria-hidden", "true");
        const rect = document.createElementNS(svg.namespaceURI, "rect");
        rect.setAttribute("width", String((100 * count) / people.length));
        rect.setAttribute("height", "8");
        svg.append(rect);
        bar.append(svg, document.createTextNode(count + " / " + people.length));
        return [names.get(id), bar];
      })
    );
    const gap = el(
      "p",
      staffT("No completions yet · {topics}", {
        topics:
          counts
            .filter(c => !c.count)
            .map(c => names.get(c.id))
            .join(", ") || "—"
      })
    );
    const history = table(
      staffT("Recent shifts"),
      [staffT("Team code"), staffT("Practice shift"), staffT("Date practiced"), staffT("Good choices")],
      /** A row for each shift any person practiced. */
      people.flatMap(person =>
        /** One row: who, which shift, when, and how many were right. */
        person.history.map(row => [
          person.code,
          staffT(shiftSim.shifts.find(s => s.id === row.id).title),
          row.date,
          row.right + " / " + row.total
        ])
      )
    );
    const historyNote = el("p", staffT("Up to 30 recent results per person. Older summary scores are not individual attempts."));
    const content = el("div");
    const sections = [[team], [topics, gap], [historyNote, history]];
    const nav = el("div", undefined, "day-actions");
    /** Shows section i and marks its button as pressed. */
    function choose(i) {
      content.replaceChildren(...sections[i]);
      Array.from(nav.children).forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    }
    tables.forEach((t, i) => nav.append(button(t.caption.textContent, () => choose(i))));
    choose(0);
    /** Prints the team dashboard. */
    const print = button(staffT("Print team dashboard"), () => {
      const report = el("div", undefined, "team-output");
      report.append(
        el("p", status.textContent),
        el("p", staffT("Training practice only, not a certification.")),
        ...sections.flat().map(node => node.cloneNode(true))
      );
      window.addEventListener("afterprint", () => report.remove(), { once: true });
      printSheet(staffT("Team dashboard"), [report]);
    });
    output.append(
      nav,
      content,
      print,
      button(staffT("Plan training for this team"), () => renderTeamPlan(page, () => renderTeamDashboard(page, back), people))
    );
  }
  if (demoIsOn()) display(teamDashboard.examples(), true);
}
