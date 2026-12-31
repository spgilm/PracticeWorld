/** ui-phone-apps.js — The apps on the practice phone (roadmap items 131–137, 139 and 140). Each one gets `phone` from ui-practice-phone.js and draws inside it. */
const phoneApps = (() => {
  "use strict";
  /** A line under an app's buttons that a screen reader reads when it changes. */
  const status = () => {
    const p = el("p", undefined, "phone-say");
    p.setAttribute("role", "status");
    return p;
  };
  /** The rows of an app, one under the other. */
  const list = (...rows) => {
    const box = el("div", undefined, "phone-list");
    box.append(...rows);
    return box;
  };
  /** One line of a list in an app: a title, and a few words under it. */
  const row = (title, detail, fn, cls = "", pic = "") => {
    const b = button("", fn, "phone-row " + cls);
    b.append(pic ? pictured(el("strong"), pic, title) : el("strong", title));
    if (detail) b.append(el("span", detail));
    return b;
  };
  /** A button that reads these words aloud, and shows Stop while it does. */
  const readButton = text => authoredLineButton("Read aloud", () => text);
  /** Practice that opens in its own window, on top of the phone. */
  const opens = (title, note, label, fn) => phone => phone.go(title, s => s.append(el("p", note), button(label, fn, "vs-primary")));

  // ── Real or scam ──
  const M = () => scamCheck;
  /** The mail app: messages to sort as real, a scam or not sure, and help for someone who was tricked. */
  function mail(phone) {
    phone.go("Real or scam?", s => {
      s.append(
        el("p", "Some of these are real. Some are tricks. “Not sure” is always a good answer."),
        list(...M().messages.map(m => row(m.from, M().kinds[m.kind] + " · " + m.text, () => message(phone, m))))
      );
      s.append(button("I got tricked. What now?", () => tricked(phone)));
    });
  }
  /** One message up close: pick real, scam or not sure, then see the clues and go to the next message. */
  function message(phone, m) {
    phone.go(M().kinds[m.kind], s => {
      const card = el("div", undefined, "message-card kind-" + m.kind),
        out = el("div"),
        say = status(),
        picks = el("div", undefined, "lesson-choices");
      card.append(el("strong", "From: " + m.from), el("p", m.text));
      // Real, a scam or not sure.
      for (const [key, label] of M().choices)
        picks.append(
          button(
            label,
            /** Checks the pick, marks it pressed, and shows the clues with a way on to the next message. */
            () => {
              const r = M().check(m, key);
              say.textContent = r.message;
              // Only the button that was picked is marked.
              for (const b of picks.children) b.setAttribute("aria-pressed", String(b.textContent === label));
              const next = M().messages[(M().messages.indexOf(m) + 1) % M().messages.length];
              out.replaceChildren(
                ...(r.clues.length
                  ? [
                      el("h4", "The clues"),
                      (() => {
                        const ul = el("ul", undefined, "clue-list");
                        // What gave the scam away, one clue to a line.
                        for (const c of r.clues) ul.append(el("li", c));
                        return ul;
                      })()
                    ]
                  : []),
                button(
                  "Next message",
                  () => {
                    phone.back();
                    message(phone, next);
                  },
                  "vs-primary"
                ),
                ...(m.answer === "scam" ? [button("What if I got tricked?", () => tricked(phone))] : [])
              );
            },
            "lesson-answer"
          )
        );
      s.append(card, readButton("From " + m.from + ". " + m.text), el("h4", "What do you think?"), picks, say, out);
    });
  }
  /** What to do after being tricked, as steps that can be read aloud. It says it is not the person's fault. */
  function tricked(phone) {
    phone.go("If I got tricked", s => {
      const ol = el("ol");
      // What to do after being tricked, in order.
      for (const t of M().tricked) ol.append(el("li", t));
      s.append(
        el("p", "It happens to many people. It’s not your fault. Here is what helps."),
        ol,
        readButton(M().tricked.join(" ")),
        button("Print these steps", () => {
          const copy = ol.cloneNode(true);
          printSheet("If I got tricked", [copy]);
        })
      );
    });
  }

  // ── Passwords ──
  function passwords(phone) {
    const K = signInPractice;
    phone.go("Passwords", s =>
      s.append(
        el("p", "Practice making a password, using a code, and keeping both private."),
        list(
          row("Make a strong password", "Tap three pictures", make),
          row("Sign in with a code", "Try it with a pretend code", () => signIn([0, 3, 6])),
          row("Who may have my code?", "Four people ask", askers),
          row(phoneChanges.wayBack.title, phoneChanges.wayBack.about, () => phoneChange(phone, phoneChanges.wayBack)),
          row("Good to know", "Four short tips", () =>
            phone.go("Good to know", x => {
              const ul = el("ul");
              // Short tips for keeping passwords safe.
              for (const t of K.tips) ul.append(el("li", t));
              x.append(ul, readButton(K.tips.join(" ")));
            })
          )
        ),
        el("h4", "Stories"),
        list(
          row("A friend wants my password", "", () => openSkillsPractice("password-friend")),
          row("Someone asks for my code", "", () => openSkillsPractice("code-call"))
        )
      )
    );
    /** The grid of picture keys used for picture passwords. `onPick` gets the index of the picture pressed. */
    function pad(picks, onPick) {
      const grid = el("div", undefined, "picture-pad");
      grid.setAttribute("role", "group");
      grid.setAttribute("aria-label", "Pictures");
      K.pictures.forEach(([pic, word], i) => {
        const b = button("", () => onPick(i), "picture-key");
        b.append(el("span", pic), el("span", word));
        b.disabled = picks.length >= 3;
        grid.append(b);
      });
      return grid;
    }
    /** Make a password from three or more pictures, with a meter of what makes it stronger. */
    function make() {
      let picks = [];
      phone.go("Make a strong password", s => {
        const shown = el("p", undefined, "made-password"),
          say = status(),
          keys = el("div"),
          tools = el("div", undefined, "day-actions");
        /** The password so far, what makes it stronger, and the pictures to pick from. */
        const draw = () => {
          const r = K.strength(picks);
          shown.textContent = K.password(picks) || "Your pretend password";
          say.textContent = r.text;
          keys.replaceChildren(
            pad(picks, i => {
              const at = [...keys.querySelectorAll("button")].indexOf(document.activeElement);
              picks = [...picks, i];
              draw();
              (keys.querySelectorAll("button:not(:disabled)")[Math.max(0, at)] || tools.querySelector("button")).focus();
            })
          );
          tools.replaceChildren(
            button("Start again", () => {
              picks = [];
              draw();
              keys.querySelector("button").focus();
            }),
            ...(r.level === 3 ? [button("Sign in with it", () => signIn(picks), "vs-primary")] : [])
          );
        };
        s.append(shown, say, keys, tools);
        draw();
      });
    }
    /** Sign in with a picture password. The pictures show as dots unless the person asks to see them. */
    function signIn(secret) {
      let picks = [],
        show = false;
      phone.go("Pretend sign-in", s => {
        const box = el("p", undefined, "made-password"),
          say = status(),
          keys = el("div"),
          tools = el("div", undefined, "day-actions");
        box.setAttribute("aria-live", "polite");
        /** The code so far. It shows as dots unless the person asks to see it. */
        const draw = () => {
          box.textContent = picks.length
            ? show
              ? K.password(picks)
              : "● ".repeat(picks.length) + "(" + picks.length + " of 3)"
            : "Password";
          keys.replaceChildren(
            pad(picks, i => {
              picks = [...picks, i];
              draw();
              if (picks.length === 3) tools.querySelector("button").focus();
              else keys.querySelectorAll("button")[i].focus();
            })
          );
          tools.replaceChildren(
            button(
              "Sign in",
              () => {
                if (K.password(picks) === K.password(secret)) code();
                else {
                  say.textContent = "That’s not it. Try again, or look at the hint.";
                  picks = [];
                  draw();
                  keys.querySelector("button").focus();
                }
              },
              "vs-primary"
            ),
            button(show ? "Hide it" : "Show it", () => {
              show = !show;
              draw();
            }),
            button("Let the password manager fill it in", () => {
              picks = [...secret];
              draw();
              say.textContent = "A password manager remembers it for you. Now press “Sign in.”";
              tools.querySelector("button").focus();
            })
          );
        };
        s.append(el("p", "Hint for practice: " + K.words(secret).join(", ")), box, keys, tools, say);
        draw();
      });
    }
    /** Type a pretend six-digit code from a text message. The right code opens the pretend account. */
    function code() {
      const right = K.code();
      let typed = "";
      phone.go("Enter your code", s => {
        const box = el("p", "_ _ _  _ _ _", "made-password"),
          say = status(),
          keys = el("div", undefined, "code-keys");
        box.setAttribute("aria-live", "polite");
        /** Shows the digits typed so far, with a line for each one still to come and a space in the middle. */
        const draw = () => {
          box.textContent = (typed + "______".slice(typed.length)).replace(/(...)/, "$1 ");
        };
        // The number keys, 1 to 9 and then 0, like on a phone.
        for (const n of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"])
          keys.append(
            /** A number key: adds the digit, and checks the code once six digits are in. */
            button(n, () => {
              if (typed.length < 6) typed += n;
              draw();
              if (typed.length === 6) {
                if (typed === right) {
                  phone.back();
                  phone.go("You’re in!", x =>
                    x.append(
                      el("p", "The code shows it’s really you. It works one time and then it’s gone."),
                      el("p", "No one should ever ask you to read a code to them."),
                      button("Who may have my code?", askers, "vs-primary")
                    )
                  );
                } else {
                  typed = "";
                  draw();
                  say.textContent = "That’s not the code. Look at the text again.";
                }
              }
            })
          );
        keys.append(
          button("Delete", () => {
            typed = typed.slice(0, -1);
            draw();
          })
        );
        s.append(el("p", "New text: Your pretend code is " + K.pretty(right) + ". Don’t share it.", "phone-notice"), box, keys, say);
      });
    }
    /** Four people ask for the code in turn. Only the person themself should have it. */
    function askers() {
      let i = 0;
      phone.go("Who may have my code?", s => {
        const box = el("div");
        s.append(box);
        /** The next person who asks for the code. */
        (function next() {
          const a = K.askers[i],
            say = status(),
            picks = el("div", undefined, "lesson-choices");
          /** Share it with this one, or not? The app says why either way. */
          const pick = yes => {
            const right = yes === a.share;
            say.textContent = (right ? "Yes. " : "Look again. ") + a.why;
            if (right) {
              i++;
              more.hidden = false;
              more.focus();
            }
          };
          picks.append(
            button("Share it here", () => pick(true), "lesson-answer"),
            button("Keep it private", () => pick(false), "lesson-answer")
          );
          const more = button(i + 1 < K.askers.length ? "Next" : "Done", () => (i < K.askers.length ? next() : phone.back()), "vs-primary");
          more.hidden = true;
          const h = el("h4", i + 1 + " of " + K.askers.length + ": " + a.who);
          h.tabIndex = -1;
          box.replaceChildren(h, el("p", "“" + a.says + "”", "message-card"), picks, say, more);
          if (i) h.focus();
        })();
      });
    }
  }

  // ── Fix it ──
  function fix(phone) {
    phone.go("Fix it", s =>
      s.append(
        el("p", "What’s wrong?"),
        list(
          ...fixIt.problems.map(p => row(p.pic + " " + p.title, p.steps.length + " things to try, plus other situations", () => steps(p)))
        ),
        el("h4", "When the phone changes"),
        list(...phoneChanges.settings.map(p => row(p.title, p.about, () => phoneChange(phone, p)))),
        el("h4", "Make a phone easier"),
        list(
          ...fixIt.easier.map(([name, pic, how]) =>
            row(pic + " " + name, how, () => phone.go(name, x => x.append(el("p", pic, "fix-pic"), el("p", how), readButton(how))))
          )
        )
      )
    );
    /** Fix it: the steps for one phone problem, walked one at a time with go back, pause and add to My day. */
    function steps(p) {
      const graph = fixIt.graph(p);
      let path = [practiceEngine.begin(graph)],
        paused = false;
      /** Draws the current step of the fix. Only the path taken so far is kept, so going back forgets later choices. */
      phone.go(p.title, s => {
        const box = el("div");
        s.append(box);
        draw();

        // Only the current path is held in memory. Rewinding removes the discarded decisions.
        function go(index) {
          path.push(practiceEngine.select(graph, path.at(-1), index));
          draw(true);
        }
        /** Goes on after a break, at the same place. */
        function resume() {
          paused = false;
          draw(true);
        }
        /** Takes a break. The choices go away until someone comes back. */
        function pause() {
          paused = true;
          draw(true);
        }
        /** Starts this problem over. */
        function restart() {
          path = [practiceEngine.begin(graph)];
          draw(true);
        }
        /** Goes back to the step before, with the same choices as then. */
        function backStep() {
          path = path.slice(0, -1);
          draw(true);
        }
        /** Where the person is in this problem: what happened, and what to try. */
        function draw(focus = false) {
          stopSpeech();
          const state = path.at(-1),
            node = graph.nodes[state.node],
            view = practiceEngine.look(graph, state),
            last = state.history.at(-1),
            heading = paused ? "Practice paused" : node.heading || "Step " + (node.step + 1) + " of " + p.steps.length,
            h = el("h4", heading);
          h.tabIndex = -1;
          box.replaceChildren(h);
          if (paused) {
            box.append(
              el("p", "Take as much time as you need."),
              button("Resume when ready", resume, "vs-primary"),
              button("Choose another problem", () => phone.back())
            );
          } else {
            if (node.pic) box.append(el("p", node.pic, "fix-pic"));
            if (last && last.feedback !== view.text) box.append(el("p", last.feedback, "phone-say"));
            const lines = [last?.feedback !== view.text ? last?.feedback : null, view.text, ...view.choices.map(c => c.label)];
            box.append(el("p", view.text, "fix-text"), readButton(lines.filter(Boolean).join(" ")));
            if (view.end) {
              const recap = el("details", undefined, "step-controls"),
                summary = el("summary", "What I tried");
              recap.append(
                summary,
                pathList(),
                authoredLineButton("Read my practice path", () => state.history.map(h => h.label + ". " + h.feedback).join(" "))
              );
              if (state.node === "help" || state.node.endsWith("-open")) {
                const message = "I need help with: " + p.title + ". Please ask before changing anything. I can show you what I tried.",
                  helpCard = el("details", undefined, "step-controls");
                helpCard.append(el("summary", "My help message"), el("p", message), authoredLineButton("Read my help message", message));
                box.append(helpCard);
              }
              box.append(
                recap,
                button("Start again", restart, "vs-primary"),
                ...(state.node === "deferred" ? [] : [scenarioFollowupButton(graph.id, view.text)]),
                button("Choose another problem", () => phone.back()),
                button("Print my practice path", () => printSheet("Fix it: " + p.title, [pathList(), el("p", view.text)])),
                ...extras()
              );
            } else {
              if (node.step !== undefined) box.append(el("p", "Did that fix it?"));
              // These answers are sentences, so each gets a row to itself.
              const picks = el("div", undefined, "phone-list"),
                support = el("div", undefined, "phone-list");
              // What to try goes first. Getting help and stopping for now are always there, in a group of their own.
              for (const c of view.choices) {
                const voluntary = c.next === "help" || c.next === "deferred";
                (voluntary ? support : picks).append(button(c.label, () => go(c.index), c.index === 0 ? "vs-primary" : undefined));
              }
              box.append(picks, support);
            }
            const nav = el("div", undefined, "day-actions");
            if (path.length > 1) nav.append(button("Go back one step", backStep));
            if (!view.end) nav.append(button("Pause practice", pause));
            box.append(nav);
          }
          if (focus) h.focus();
        }

        /** What was tried and what happened, in order, for the end and for paper. */
        function pathList() {
          const list = el("ol");
          // One line for each choice made.
          for (const entry of path.at(-1).history) list.append(el("li", entry.label + " — " + entry.feedback));
          return list;
        }

        // Existing explicit save/print actions remain the general troubleshooting checklist, not a saved practice transcript.
        function extras() {
          return [
            el("p", "Keep the general checklist only if you want.", "place-note"),
            button("Add these steps to My day", () => {
              try {
                dayWorkspace.addCustom("Fix: " + p.title, p.pic, fixIt.checklist(p));
                phone.tell("“Fix: " + p.title + "” is on your day.");
              } catch (error) {
                phone.tell(error.message);
              }
            }),
            button("Print these steps", () => {
              const ol = el("ol");
              // The usual things to try, one to a line, and then who can help.
              for (const [t] of p.steps) ol.append(el("li", t));
              ol.append(el("li", fixIt.help));
              printSheet("Fix it: " + p.title, [ol]);
            })
          ];
        }
      });
    }
  }

  // ── Shop ──
  function shop(phone) {
    const S = onlineShop;
    let cart = [],
      limit = 4000;
    /** Leaves the shop without buying anything, from any page. */
    const leave = () =>
      button("Not today", () => {
        cart = [];
        phone.home();
        phone.tell("You didn’t buy anything. That’s always okay.");
      });
    phone.go("Shop", front);
    /** The pretend shop's front page: what there is and the money to spend. Buying nothing is fine. */
    function front(s) {
      s.append(
        el("p", "You have " + S.fmt(limit) + " of pretend money. Look around. You don’t have to buy anything."),
        list(
          ...S.items.map(x =>
            row(x.name, S.fmt(x.price) + " · " + x.stars + " out of 5 stars", () => phone.go(x.name, y => item(y, x)), "", x.pic)
          )
        ),
        button("Compare the two headphones", () => phone.go("Compare", compare)),
        ...(cart.length ? [button("Cart (" + cart.length + ")", () => phone.go("Cart", basket), "vs-primary")] : []),
        leave()
      );
    }
    /** A short list of facts about a product: price, stars, what the shop says and what buyers said. */
    function facts(x) {
      const dl = el("dl", undefined, "shop-facts");
      // Each fact about the thing: its price, its stars and what people say.
      for (const [a, b] of [
        ["Price", S.fmt(x.price)],
        ["Stars", x.stars + " out of 5"],
        ["The shop says", x.about],
        ["A buyer liked", x.good],
        ["A buyer didn’t like", x.bad]
      ])
        dl.append(el("dt", a), el("dd", b));
      return dl;
    }
    /** One product: its facts and a button to put it in the cart. */
    function item(s, x) {
      s.append(
        el("p", x.pic, "fix-pic"),
        facts(x),
        button(
          "Put it in my cart",
          () => {
            if (!cart.includes(x.id)) cart = [...cart, x.id];
            phone.go("Cart", basket);
          },
          "vs-primary"
        ),
        leave()
      );
    }
    /** Two pairs of headphones side by side, so the facts can be compared. */
    function compare(s) {
      const two = el("div", undefined, "shop-compare");
      // The soft headphones and the cheap ones, side by side.
      for (const id of ["phones-soft", "phones-cheap"]) {
        const x = S.find(id),
          c = el("section");
        c.append(el("h4", x.name), facts(x));
        two.append(c);
      }
      s.append(two, el("p", "One costs less. Which one would last?"), leave());
    }
    /** The cart: each thing with a way to take it out, shipping, the total, and buying with pretend money. */
    function basket(s) {
      const t = S.total(cart),
        ul = el("ul", undefined, "phone-lines");
      // Each thing in the cart, with its price and a button to take it out.
      for (const id of cart) {
        const x = S.find(id),
          li = el("li");
        li.append(
          pictured(el("span"), x.pic, x.name),
          el("strong", S.fmt(x.price)),
          button("Take out " + x.name, () => {
            cart = cart.filter(i => i !== id);
            phone.again();
          })
        );
        ul.append(li);
      }
      if (!cart.length) {
        s.append(
          el("p", "Your cart is empty."),
          button("Back to the shop", () => phone.back())
        );
        return;
      }
      const ship = el("li");
      ship.append(el("span", "Shipping"), el("strong", t.shipping ? S.fmt(t.shipping) : "Free"));
      const sum = el("li", undefined, "is-total");
      sum.append(el("span", "Total"), el("strong", S.fmt(t.total)));
      ul.append(ship, sum);
      const ask = el("ul");
      // Questions to ask before buying.
      for (const c of S.checks) ask.append(el("li", c));
      const b = S.budget(cart, limit),
        buy = button("Buy with pretend money", () => phone.go("Your order", done), "vs-primary");
      buy.disabled = !b.ok;
      s.append(ul, el("p", b.text), el("h4", "Before I buy"), ask, buy, leave());
    }
    /** The order arrives wrong: pick why to send it back and read the shop’s answer, or keep it. */
    function done(s) {
      const wrong = S.find(cart[0]),
        say = status(),
        out = el("div");
      s.append(
        el("p", "Three days later, a box comes. You open it. It’s the wrong color, and there’s a crack."),
        el("h4", "Why do you want to send it back?"),
        out,
        say
      );
      const picks = el("div", undefined, "lesson-choices");
      // Each reason to send something back.
      for (const [, label, mistake] of S.reasons)
        picks.append(
          button(
            label,
            () => {
              say.textContent =
                "The shop writes: “We’re sorry. We will send back " +
                S.fmt(S.refund(cart, wrong.id, mistake)) +
                ".”" +
                (mistake ? " It was their mistake." : " You can change your mind, but you may pay for shipping.");
            },
            "lesson-answer"
          )
        );
      picks.append(
        button(
          "Keep it",
          () => {
            say.textContent = "That’s up to you. Keep the paper for 30 days in case you change your mind.";
          },
          "lesson-answer"
        )
      );
      out.append(
        picks,
        button("Go to the home screen", () => phone.home())
      );
    }
  }

  // ── What I pay for ──
  function bills(phone) {
    const L = payList;
    let kept = L.list.map(x => x.id);
    phone.go("What I pay for", s => {
      const t = L.totals(kept),
        ul = el("ul", undefined, "phone-lines");
      // Each subscription: what it costs a month, when it was last used, and a button to cancel it or start it again.
      for (const x of L.list) {
        const on = kept.includes(x.id),
          li = el("li", undefined, on ? "" : "is-off");
        li.append(
          pictured(el("span"), x.pic, x.name),
          el("strong", on ? L.fmt(x.month) + " a month" : "Canceled"),
          el("span", x.used, "phone-small"),
          button((on ? "Cancel " : "Start again ") + x.name, () => {
            kept = on ? kept.filter(i => i !== x.id) : [...kept, x.id];
            phone.again();
            phone.tell(x.name + (on ? " is canceled. You save " + L.fmt(x.month * 12) + " a year." : " is on again."));
          })
        );
        ul.append(li);
      }
      s.append(
        el("p", "You pay " + L.fmt(t.month) + " a month. That is " + L.fmt(t.year) + " a year.", "phone-total"),
        ul,
        button("Read the small print", () => phone.go("The small print", small)),
        button("Remind me before the free week ends", () => {
          const d = L.remindOn(new Date(), 7);
          phone.go("My reminder", x =>
            x.append(
              el("p", "🔔", "fix-pic"),
              el(
                "p",
                "If your free week starts today, set your reminder for " +
                  d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) +
                  ". That is one day before you have to pay."
              )
            )
          );
        }),
        el("h4", "Stories"),
        list(
          row("The free week", "", () => openSkillsPractice("free-trial")),
          row("Buying gems in a game", "", () => openSkillsPractice("in-game")),
          row("A charge I don’t know", "", () => openSkillsPractice("wrong-charge"))
        )
      );
    });
    /** A free-trial ad: questions whose answers are only in the small print. */
    function small(s) {
      const ad = el("div", undefined, "trial-ad");
      ad.append(el("strong", L.small.big), el("span", L.small.print));
      s.append(ad);
      // Questions about the small print. The answers are buttons, and each says what the small print means.
      for (const [question, answers, right] of L.small.questions) {
        const say = status(),
          box = el("div", undefined, "lesson-choices");
        /** One answer button for a small-print question. */
        answers.forEach((a, i) =>
          box.append(
            button(
              a,
              () => {
                say.textContent = i === right ? "Yes. It’s in the small print." : "Look at the tiny words again.";
              },
              "lesson-answer"
            )
          )
        );
        s.append(el("h4", question), box, say);
      }
    }
  }

  // ── Bank ──
  let account = null;
  /** The pretend bank app: the account lines, a charge to report and money to send to a friend. */
  function bank(phone) {
    const B = bankApp;
    account ??= B.first();
    phone.go("Pretend bank", s => {
      const ul = el("ul", undefined, "phone-lines");
      // What came in and went out, the newest first.
      for (const x of [...account.lines].reverse()) {
        const li = el("li");
        li.append(
          el("span", x.name),
          el("strong", (x.amount > 0 ? "+" : "") + B.fmt(x.amount)),
          ...(x.note ? [el("span", x.note, "phone-small")] : [])
        );
        if (x.id === "odd" && !account.reported) li.append(button("I don’t know this charge", () => phone.go("Report a charge", report)));
        ul.append(li);
      }
      s.append(
        el("p", "You have " + B.fmt(B.balance(account)), "phone-total"),
        list(
          row("Send money to a friend", "Check the name first", () => phone.go("Send money", send)),
          row("Debit or credit?", "What’s the difference?", () =>
            phone.go("Debit or credit?", x => {
              // What a debit card does and what a credit card does.
              for (const [name, text] of B.cards) x.append(el("h4", name), el("p", text));
            })
          )
        ),
        el("h4", "What came in and went out"),
        ul,
        button("Start this practice again", () => {
          account = B.first();
          phone.again();
        })
      );
    });
    /** A charge nobody remembers: report it, and the bank puts the money back and sends a new card. Or remember it was me. */
    function report(s) {
      s.append(
        el("p", "ZZ GAMES 4 U took $29.99. You don’t remember it."),
        el("p", "First, ask yourself: did I buy a game? Did someone use my card?"),
        button(
          "I didn’t buy this. Report it",
          () => {
            account = B.report(account);
            phone.back();
            phone.tell("Reported. The bank put $29.99 back while it checks. It will send you a new card.");
          },
          "vs-primary"
        ),
        button("Wait, I remember. It was me", () => phone.back())
      );
    }
    /** Send Sam $12 for pizza: pick who gets it, read about that person, and send only to the right Sam. */
    function send(s) {
      const box = el("div"),
        say = status();
      s.append(el("p", "You owe your friend Sam $12 for pizza."), box, say);
      let who = null;
      /** Who gets the money. */
      (function people() {
        box.replaceChildren(
          el("h4", "Who gets it?"),
          list(
            ...B.people.map(p =>
              row(p.name, "", () => {
                who = p;
                confirm();
              })
            )
          )
        );
      })();
      /** A last look at the name and the amount before the pretend money goes. */
      function confirm() {
        const r = B.checkSend(account, 1200),
          h = el("h4", "Send $12.00 to " + who.name + "?");
        h.tabIndex = -1;
        box.replaceChildren(
          h,
          el("p", "About this person: " + who.hint),
          el("p", r.message),
          button(
            "Yes, send it",
            () => {
              if (who.id !== "sam-r") {
                say.textContent = "Stop and look. Is this your friend Sam? You can’t take money back easily.";
                return;
              }
              account = B.send(account, who.id, 1200);
              phone.back();
              phone.tell("You sent $12.00 to Sam Rivera. You checked the name first.");
            },
            "vs-primary"
          ),
          button("No, pick someone else", () => {
            say.textContent = "";
            phone.again();
          })
        );
        h.focus();
      }
    }
  }

  // ── Who sees it ──
  function sharing(phone) {
    phone.go("Who sees it", s => {
      const board = el("div");
      s.append(
        el("p", "Pick a thing. Then pick who can see it."),
        board,
        el("h4", "Stories"),
        list(
          row("May I post this picture?", "", () => openSkillsPractice("photo-ask")),
          row("A picture of me is online", "", () => openSkillsPractice("photo-of-me")),
          row("Who can see where I am", "", () => openSkillsPractice("location"))
        )
      );
      sortBoard(board, sharingCircles.set, {
        itemsLabel: "Things to share",
        binsLabel: "Who can see it",
        done: "All done. You can change who sees things at any time."
      });
    });
  }

  // ── AI helper ──
  function helper(phone) {
    const A = aiSmarts;
    phone.go("AI helper", s => {
      s.append(
        el("p", "AI is a computer that writes and draws. It can help. It can also be wrong and sound sure."),
        list(
          row("Chat with a pretend helper", "It makes a mistake. Can you find it?", () =>
            phone.go("Pretend helper", x => {
              const box = el("div");
              x.append(el("p", "This helper is pretend. Its words were written by a person.", "vs-note"), box);
              chatPlayer(box, A.chat, { onEnd: () => box.append(button("Try it again", () => phone.again())) });
            })
          )
        )
      );
      s.append(
        el("h4", "Check it"),
        list(
          /** One AI example: what it said and how to check it. */
          ...A.examples.map(x =>
            row(x.pic + " " + x.title, x.text, () =>
              phone.go(x.title, y =>
                y.append(
                  el("p", x.pic, "fix-pic"),
                  el("p", x.text),
                  el("h4", "How to check"),
                  el("p", x.check),
                  readButton(x.text + " " + x.check)
                )
              )
            )
          )
        ),
        el("h4", "Story"),
        list(row("Is that really my cousin?", "", () => openSkillsPractice("ai-voice")))
      );
    });
  }

  return {
    calls: opens("Calls", "Answer a call, make one, or listen to a voicemail.", "Practice phone calls", () => openPhoneCalls()),
    texts: opens("Texts", "Write back, or don’t. It’s okay to take your time.", "Practice texting", () => openTexting()),
    video: opens("Video", "Mute, turn the camera on or off, and say goodbye.", "Practice video calls", () => openVideoCall()),
    maps: opens("Maps", "Type a place, follow the steps, and see what to do after a wrong turn.", "Open the pretend map", () =>
      openMapApp()
    ),
    mail,
    message,
    passwords,
    fix,
    shop,
    bills,
    bank,
    sharing,
    helper
  };
})();
if (typeof module === "object" && module.exports) module.exports = phoneApps;
