/** branches.js — "Inside a story" (branches.html). Draws the branches of one situation and walks through them, one choice at a time. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg",
    DOWN = 62,
    ACROSS = 74;
  const $ = id => document.getElementById(id),
    make = (tag, text, cls) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (cls) node.className = cls;
      return node;
    };
  let stories = [],
    story = null,
    // The steps so far: [step, what happened on the way there].
    path = [];

  /** Adds one shape to the drawing, with its settings, and gives it back. */
  function draw(tag, attrs, into) {
    const node = document.createElementNS(NS, tag);
    // Each part of the shape, such as where it starts.
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    into.append(node);
    return node;
  }
  /** The whole tree. The words beside it say the same, so screen readers can skip the drawing. */
  function map() {
    const svg = $("map"),
      walked = path.map(step => step[0]),
      here = walked[walked.length - 1],
      at = id => [story.nodes[id].x * ACROSS + ACROSS / 2, story.nodes[id].row * DOWN + DOWN / 2];
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 0 " + story.width * ACROSS + " " + story.rows * DOWN);
    svg.style.maxWidth = story.width * ACROSS + "px";
    /** Whether the player walked along this line. Those are drawn last, so they stay on top. */
    const taken = line => walked.some((id, i) => id === line[0] && walked[i + 1] === line[1]);
    story.lines
      .slice()
      .sort((a, b) => taken(a) - taken(b))
      /** One line between two steps, curved, and marked when it is on the path walked so far. */
      .forEach(line => {
        const from = at(line[0]),
          to = at(line[1]),
          mid = (from[1] + to[1]) / 2;
        draw(
          "path",
          {
            d: "M" + from.join(" ") + "C" + from[0] + " " + mid + " " + to[0] + " " + mid + " " + to.join(" "),
            class: taken(line) ? "branch is-taken" : "branch"
          },
          svg
        );
      });
    // A dot for each step: a round one where someone chooses, a leaf where it ends, and a mark where the player is.
    for (const id in story.nodes) {
      const node = story.nodes[id],
        spot = at(id),
        cls = (node.end ? "leaf" : "fork") + (id === here ? " is-here" : walked.includes(id) ? " is-taken" : ""),
        shape = node.end
          ? draw("rect", { x: spot[0] - 14, y: spot[1] - 14, width: 28, height: 28, rx: 8, class: cls }, svg)
          : draw("circle", { cx: spot[0], cy: spot[1], r: 13, class: cls }, svg);
      const name = document.createElementNS(NS, "title");
      name.textContent = node.text;
      shape.append(name);
    }
  }
  /** Shows the current step: what it says, its choices and the ways each can go, with back one step, back to the start and a link to play it in the app. */
  function show(focus) {
    const here = path[path.length - 1],
      node = story.nodes[here[0]],
      panel = $("here"),
      title = make("h3", node.end ? "An ending" : path.length === 1 ? "The start" : "Step " + path.length),
      row = make("div", undefined, "actions");
    title.tabIndex = -1;
    panel.replaceChildren(title);
    if (here[1]) panel.append(make("p", here[1], "says"));
    if (node.time) panel.append(make("p", node.time, "when"));
    panel.append(make("p", node.text, node.end ? "says-end" : "ask"));
    if (!node.end) {
      const list = make("ul", undefined, "picks");
      /** One choice and the ways it can go. */
      node.choices.forEach(choice => {
        const item = make("li"),
          ways = make("div", undefined, "ways");
        item.append(make("strong", choice.label));
        if (choice.depends) item.append(make("p", "Only there because of something earlier.", "quiet"));
        /** One way a choice can go, as a button that walks it. */
        choice.ways.forEach((way, i) => {
          const go = make("button", undefined, "way");
          go.type = "button";
          go.append(make("span", choice.ways.length > 1 ? (i ? "Another day" : "One day") : "What happens", "day"), make("span", way[1]));
          go.addEventListener("click", () => {
            path.push(way);
            show(true);
          });
          ways.append(go);
        });
        item.append(ways);
        list.append(item);
      });
      panel.append(list);
    }
    /** Adds a button under the words of this step. */
    const act = (label, fn) => {
      const b = make("button", label, "button");
      b.type = "button";
      b.addEventListener("click", fn);
      row.append(b);
    };
    if (path.length > 1) {
      act("Back one step", () => {
        path.pop();
        show(true);
      });
      act("Back to the start", () => {
        path = [path[0]];
        show(true);
      });
    }
    if (story.link) {
      const open = make("a", "Play it in the app", "button main");
      open.href = "./" + story.link;
      row.append(open);
    }
    panel.append(row);
    map();
    if (focus) title.focus();
  }
  /** Picks a story to look inside and starts at its beginning, with how many steps and endings it has. */
  function pick(id) {
    story = stories.find(s => s.id === id) || stories[0];
    path = [[story.start, ""]];
    const nodes = Object.values(story.nodes),
      ends = nodes.filter(node => node.end).length;
    $("which").value = story.id;
    $("about-story").textContent = story.kind + ". " + (nodes.length - ends) + " decisions and " + ends + " endings.";
    show(false);
  }
  fetch("branches.json", { cache: "no-cache" })
    .then(answer => {
      if (!answer.ok) throw new Error(answer.status);
      return answer.json();
    })
    /** Fills the story menu once the branches file has loaded, then shows the first story. */
    .then(data => {
      stories = data.stories;
      const select = $("which");
      stories.forEach(s => {
        const option = make("option", s.title);
        option.value = s.id;
        select.append(option);
      });
      select.addEventListener("change", () => {
        pick(select.value);
        history.replaceState(null, "", "#" + select.value);
      });
      pick(decodeURIComponent(location.hash.slice(1)));
      $("tree").hidden = false;
      $("tree-status").textContent = "";
    })
    .catch(() => {
      $("tree-status").textContent = "The stories could not load. Check your internet and open this page again.";
    });
})();
