/** ui-skills-tried.js — "Skills I've tried": pick what goes on the page, read it, print it (roadmap item 395). Nothing is saved or sent. */
"use strict";
/** Opens Skills I've tried, built from the work stories finished on this device. */
function openSkillsTried() {
  const S = skillsTried,
    dialog = dayWorkspace.open("Skills I’ve tried"),
    page = el("div"),
    rows = S.from(storyEndings.load(), jobCommunity.stories);
  dialog.classList.add("lessons", "skills-tried");
  dialog.addEventListener("close", stopSpeech, { once: true });
  dialog.append(page);
  let off = [];
  /** What I practiced: the skills from finished work stories, in words for an interview, each of which can be left out or put back. */
  function draw(focus) {
    stopSpeech();
    const h = el("h3", rows.length ? "What I practiced" : "Nothing here yet"),
      list = el("div", undefined, "skills-tried-list"),
      on = rows.filter(row => !off.includes(row.skill.id)),
      text = on.map(row => row.skill.say).join(" "),
      tools = el("div", undefined, "day-actions");
    h.tabIndex = -1;
    if (!rows.length) {
      page.replaceChildren(
        h,
        el("p", "Finish a story about work, and it shows up here in words you could use in an interview."),
        button("Find a work story", () => openSkillsPractice("work"), "vs-primary")
      );
      h.focus();
      return;
    }
    // A card for each skill, with the stories it came from and a button to leave it out or put it back.
    for (const { skill, titles } of rows) {
      const card = el("section", undefined, "kit-option"),
        shown = !off.includes(skill.id),
        /** Leaves this skill out of the page, or puts it back, and draws the page again. */
        flip = button(shown ? "Leave it out" : "Put it back", () => {
          off = shown ? [...off, skill.id] : off.filter(id => id !== skill.id);
          draw(skill.id);
        });
      flip.setAttribute("aria-label", flip.textContent + ": " + skill.text);
      flip.dataset.skill = skill.id;
      card.classList.toggle("is-off", !shown);
      card.append(
        el("h4", skill.pic + " " + skill.text),
        el("p", shown ? "“" + skill.say + "”" : "Not on your page."),
        el("small", "From: " + titles.join(", ")),
        flip
      );
      list.append(card);
    }
    if (on.length)
      tools.append(
        authoredLineButton("Read aloud", () => text),
        /** Prints the skills on the page, with the note on what they show. */
        button("Print", () => {
          const ul = el("ul");
          // Each skill on the page, in words for an interview.
          for (const row of on) ul.append(el("li", row.skill.say));
          printSheet("Skills I’ve practiced", [ul, el("p", S.NOTE)]);
        })
      );
    tools.append(
      button("Practice an interview", () => openInterviewStudio()),
      button("My resume", () => openResume())
    );
    page.replaceChildren(h, el("p", "You decide what goes on the page. " + S.NOTE, "place-note"), list, tools);
    ((focus && page.querySelector('[data-skill="' + focus + '"]')) || h).focus();
  }
  draw();
}
