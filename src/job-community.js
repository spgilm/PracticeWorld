/** Work and community practice: short branching scenarios for adults with IDD. Every story has a
 * repair route and a supported route, no score and no wrong person. Pure data; validated by engine.js. */
const jobCommunity = (() => {
  "use strict";
  const groups = [
    ["job", "Getting a job", "Find a job that fits, fill out forms and interview."],
    ["work", "On the job", "First days, directions, mistakes, coworkers and customers."],
    ["money", "Money and errands", "Pay, banking and picking up medicine."],
    ["health", "Health", "Doctors, dentists, medicine and allergies."],
    ["travel", "Getting around", "Buses, rides and finding your way."],
    ["emergency", "Emergencies", "911, fire alarms, getting lost and storms. Practice only: never call 911 to test it."],
    ["friends", "Friends and dating", "Making friends, asking someone out, first dates and fixing problems."],
    ["town", "Around town", "Shopping, paying, laundry and the library."],
    ["rights", "Rights at work", "Breaks, pay, asking for what you need and being treated fairly."],
    ["coworkers", "Getting along at work", "Small talk, lunch, shared spaces, feedback and disagreements."],
    ["people", "Staying safe with people", "Scams, strangers and personal space."]
  ];
  const choice = ([label, next, feedback]) => ({ label, next, feedback });
  const q = (text, ...choices) => ({ text, choices: choices.map(choice) });
  const end = text => ({ text, end: true });
  const stories = [];
  /** Shape: start → (good step | repair) → outcomes; the repair offers a supported ending. */
  function add(id, group, title, setting, cast, card, nodes) {
    stories.push({ id: "skill-" + id, group, title, setting, cast, card, start: "start", nodes });
  }

  add(
    "find",
    "job",
    "Find a job that fits me",
    "office",
    ["Robin"],
    "Job board · Grocery stocker, 6 am. Café cashier, evenings. Dog walker, weekends.",
    {
      start: q(
        "Robin, your job coach, shows you the job board. You like animals and you are free on weekends. Which job do you look at first?",
        ["Dog walker, weekends", "ask", "It matches what you like and when you are free."],
        ["The first job on the list", "fix", "The grocery job starts at 6 am. Your bus does not run until 7."]
      ),
      ask: q(
        "Robin asks what you want to know before you apply.",
        ["How many dogs at a time?", "done", "Robin finds out: two small dogs at a time."],
        ["Can someone show me the route first?", "shown", "Robin sets up a practice walk before your first day."]
      ),
      fix: q(
        "The first job starts before your bus runs. What now?",
        ["Look at the other jobs again", "ask", "You find the dog walker job. It fits your weekends."],
        ["Ask Robin to help me compare", "help", "Robin makes a chart: what you like, when you are free and how you get there."]
      ),
      done: end("You chose a job that fits you and asked a useful question about the work."),
      shown: end("Asking to try the route first is a smart way to get ready for a new job."),
      help: end("You compared jobs with support and found one that fits your interests, your time and your ride.")
    }
  );

  add(
    "application",
    "job",
    "Fill out a job application",
    "office",
    ["Jamie"],
    "Application · Name, phone, past work, references, when you can work.",
    {
      start: q(
        "The form asks when you can work. You can work weekdays after 10 am. What do you write?",
        ["Weekdays after 10 am", "reference", "Honest times help the manager plan your shifts."],
        ["Any time", "fix", "The manager might schedule you at 7 am."]
      ),
      reference: q(
        "The form asks for a reference. Who could you list?",
        ["My job coach or a past supervisor", "done", "A reference is someone who knows how you work."],
        ["Ask Jamie what a reference means", "explained", "Jamie explains. You list the leader from your volunteer job."]
      ),
      fix: q(
        "You wrote any time, but you cannot work before 10. What can you do?",
        ["Change it to weekdays after 10 am", "reference", "Now the form matches your real schedule."],
        ["Ask someone to check the form with me", "help", "Jamie reads each part with you before you hand it in."]
      ),
      done: end("Your application is complete and honest."),
      explained: end("Asking what a word means is how you fill out a form correctly."),
      help: end("You handed in a correct form. Many people ask someone to check before they apply.")
    }
  );

  add(
    "interview",
    "job",
    "Answer interview questions",
    "office",
    ["Pat"],
    "Interview · Pat is the store manager. The job is stocking shelves.",
    {
      start: q(
        "Pat says, “Tell me about yourself.” What do you share?",
        ["Something I like about working", "questions", "You say you like keeping things neat. Pat nods."],
        ["Everything about my week", "fix", "Pat glances at the clock. Interview answers are short."]
      ),
      questions: q(
        "Pat asks, “Do you have any questions for me?”",
        ["What does a normal day look like?", "done", "Pat explains the tasks. You know what to expect."],
        [
          "Can I have written steps when I start?",
          "asked",
          "Pat says yes. Asking for what helps you is called asking for an accommodation."
        ]
      ),
      fix: q(
        "Pat asks, “What do you enjoy about work?”",
        ["Give one short answer", "questions", "You say you like finishing a task. Pat writes it down."],
        ["Ask for a moment to think", "help", "Pat waits. You take a breath and say you like organizing."]
      ),
      done: end("You answered clearly and asked a good question about the job."),
      asked: end("You told Pat what helps you work well. That is a strong way to end an interview."),
      help: end("Taking a moment to think is fine in an interview. A short, clear answer works well.")
    }
  );

  add(
    "first-day",
    "work",
    "My first day at work",
    "store",
    ["Walt", "Lee"],
    "First day · Start 9 am. Supervisor: Walt. Break room in the back.",
    {
      start: q(
        "You arrive at 8:55. Where do you go first?",
        ["Find Walt and say hello", "tour", "Walt says, “Welcome! Let me show you around.”"],
        ["Start stocking a shelf on my own", "fix", "A coworker asks who you are. Nobody knew you had started."]
      ),
      tour: q(
        "Walt shows you the break room. You don’t know where to put your coat.",
        ["Ask where my things go", "done", "Walt shows you a locker for your coat and bag."],
        ["Keep my coat on", "warm", "It gets warm. Tomorrow you can ask where coats go."]
      ),
      fix: q(
        "What do you do now?",
        ["Introduce myself and ask for Walt", "tour", "The coworker walks you to Walt."],
        ["Wait by the door", "help", "Walt finds you and explains: check in with him first each day."]
      ),
      done: end("You checked in and asked a question early. That makes the first day easier."),
      warm: end("You got through the day. Asking questions early helps next time."),
      help: end("Now you know the routine: check in with your supervisor before you start.")
    }
  );

  add(
    "directions",
    "work",
    "Follow three-step directions",
    "warehouse",
    ["Pat"],
    "Task · Fold the towels. Stack them by color. Put the stacks on the cart.",
    {
      start: q(
        "Pat gives three steps quickly. You only remember the first one. What do you do?",
        ["Ask Pat to say the steps again", "remember", "Pat repeats the steps more slowly."],
        ["Start folding and guess the rest", "fix", "You fold the towels but put every color in one pile."]
      ),
      remember: q(
        "How will you remember all three steps?",
        ["Ask for the steps written down", "done", "Pat writes a short list. You check off each step."],
        ["Repeat the steps back to Pat", "said", "You say them back. Pat says you have it."]
      ),
      fix: q(
        "Pat sees the mixed pile. What do you do?",
        ["Ask which step I missed", "remember", "Pat says: stack by color. Now you know all the steps."],
        ["Ask Pat to show me one stack", "help", "Pat makes one stack. You copy it."]
      ),
      done: end("A written list helps you finish every step on your own."),
      said: end("Repeating directions back is a quick way to check you understood."),
      help: end("Watching one example and copying it is a good way to learn a new task.")
    }
  );

  add(
    "early",
    "work",
    "I finished my task early",
    "store",
    ["Walt"],
    "Task list · 1 Face the cereal shelf. 2 Wipe the counter. 3 Check with Walt.",
    {
      start: q(
        "You finish your task 20 minutes early. What do you do?",
        ["Tell Walt I finished and ask what is next", "shelf", "Walt says, “Thanks! Can you face the cereal shelf?”"],
        ["Sit in the break room", "fix", "Walt looks for you. It is not your break time yet."]
      ),
      shelf: q(
        "You are not sure what “face the shelf” means.",
        ["Ask Walt to show me", "done", "Walt pulls boxes to the front edge so the shelf looks full. You do the next one."],
        ["Look at a shelf that is already done", "copied", "You see the boxes lined up at the front and copy it."]
      ),
      fix: q(
        "Walt asks if you are finished. What do you say?",
        ["Yes. What should I do next?", "shelf", "Walt gives you a new task."],
        ["I wasn’t sure what to do", "help", "Walt says, “When you finish, check the task list or ask me.”"]
      ),
      done: end("You told your supervisor you were done and learned a new task."),
      copied: end("Looking at a finished example is a good way to work out a new task."),
      help: end("Now you have a plan for extra time: check the list, then check with your supervisor.")
    }
  );

  add("mistake", "work", "I made a mistake at work", "store", ["Morgan"], "Price labels · Soup $2. You put $20 on six cans.", {
    start: q(
      "You notice you put the wrong price label on six cans. What do you do?",
      ["Tell my supervisor", "fix-it", "Morgan says, “Thanks for telling me. Let’s fix it.”"],
      ["Hide the cans in the back", "fix", "A customer finds a can with the wrong price."]
    ),
    "fix-it": q(
      "How do you fix it?",
      ["Peel off the labels and put on new ones", "done", "All six cans now show $2."],
      ["Ask Morgan to check the first one", "checked", "Morgan says it looks right. You do the other five."]
    ),
    fix: q(
      "The customer is confused about the price. What now?",
      ["Get my supervisor", "help", "Morgan helps the customer. Later you fix the labels together."],
      ["Say I made a mistake and ask Morgan for help", "fix-it", "Morgan thanks you for being honest."]
    ),
    done: end("You told someone and fixed it. Everyone makes mistakes at work."),
    checked: end("Checking the first one before doing the rest saves time."),
    help: end("Getting help quickly fixed the problem for the customer and for you.")
  });

  add("coworker", "work", "A coworker keeps teasing me", "warehouse", ["Casey"], "Break room · Casey jokes about how slowly you work.", {
    start: q(
      "Casey keeps joking about how slowly you work. It bothers you. What do you do?",
      ["Calmly ask Casey to stop", "again", "You say, “Please stop. I don’t like that.” Casey shrugs."],
      ["Yell at Casey", "fix", "Other people stare. Now the problem is bigger."]
    ),
    again: q(
      "The next day Casey does it again.",
      ["Tell my supervisor what happened", "done", "Your supervisor says they will talk to Casey. That is their job."],
      ["Write down what happened and when", "notes", "Notes help you explain it clearly to your supervisor."]
    ),
    fix: q(
      "You feel upset. What can you do now?",
      ["Take a short break to calm down", "help", "After a break, you tell your supervisor what happened."],
      ["Say sorry for yelling and say what bothered me", "again", "Casey says sorry too, but later teases you again."]
    ),
    done: end("You stood up for yourself and got the right person involved."),
    notes: end("Writing down what happened helps a supervisor understand and act."),
    help: end("A break helped you calm down. Then you told your supervisor. That keeps you safe and professional.")
  });

  add("customer", "work", "Help a customer", "store", ["Rosa"], "Store map · Bread is in aisle 4.", {
    start: q(
      "Rosa, a customer, asks where the bread is. You know it is in aisle 4.",
      ["Say “Aisle 4” and point", "walk", "Rosa thanks you and looks toward aisle 4."],
      ["Keep working and don’t answer", "fix", "Rosa asks again, a little louder."]
    ),
    walk: q(
      "Rosa uses a cane and says the aisle is far. What do you do?",
      ["Walk with her to aisle 4", "done", "Rosa finds her bread. Showing the way is good customer service."],
      ["Ask if she would like me to bring it", "brought", "Rosa says yes, please. You bring her the bread."]
    ),
    fix: q(
      "What now?",
      ["Say sorry and tell her aisle 4", "walk", "Rosa smiles and says thank you."],
      ["Say “Let me get someone to help you”", "help", "A coworker helps Rosa right away."]
    ),
    done: end("You helped a customer find what she needed."),
    brought: end("Asking how someone wants help is respectful and helpful."),
    help: end("Getting someone else to help is fine. Next time you can answer or get help right away.")
  });

  add("sick", "work", "Call in sick", "home", ["Walt"], "Schedule · Shift today 10 am. Call Walt if you can’t work.", {
    start: q(
      "You wake up with a fever. Your shift starts at 10. What do you do?",
      ["Call my supervisor before my shift", "call", "Walt answers the phone."],
      ["Just don’t go", "fix", "At 10:15 Walt calls you. He was worried."]
    ),
    call: q(
      "What do you tell Walt?",
      ["I’m sick and can’t work today", "done", "Walt says to feel better. He finds someone to cover."],
      ["Ask if I need a doctor’s note", "note", "Walt says to bring one if you are out more than two days."]
    ),
    fix: q(
      "Walt asks what happened. What do you say?",
      ["I’m sick. Sorry I didn’t call", "help", "Walt says, “Next time, call before your shift starts.”"],
      ["Ask who I should call next time", "help", "Walt gives you the number to call."]
    ),
    done: end("You called before your shift. Your team could plan."),
    note: end("You know the rule for doctor’s notes. Rest and get well."),
    help: end("If you can’t work, call before your shift. Now you know who to call.")
  });

  add("safety", "work", "Stay safe at work", "warehouse", ["Drew"], "Safety sign · Ask for help with anything over 30 pounds.", {
    start: q(
      "A heavy box needs to go on a high shelf. What do you do?",
      ["Ask Drew to help me", "stool", "Drew says, “Good call. Let’s use the step stool.”"],
      ["Lift it over my head alone", "fix", "The box slips. You catch it, but your back hurts."]
    ),
    stool: q(
      "The step stool wobbles.",
      ["Tell Drew the stool is wobbly", "done", "Drew gets a safe stool and reports the broken one."],
      ["Put the box on a lower shelf for now", "lower", "Drew agrees and finds a safe way later."]
    ),
    fix: q(
      "Your back hurts. What do you do?",
      ["Tell my supervisor I got hurt", "help", "Your supervisor helps you rest and fills out an injury report."],
      ["Keep working and say nothing", "help", "The pain gets worse. Telling your supervisor is the safe choice."]
    ),
    done: end("You asked for help and spoke up about broken equipment. That keeps everyone safe."),
    lower: end("Choosing a safer spot until help comes is a good decision."),
    help: end("Always tell your supervisor if you get hurt at work, even if it seems small.")
  });

  add("paystub", "money", "Check my pay", "office", ["Jamie"], "Pay stub · Hours: 20. Rate: $16 an hour. Before taxes: $320.", {
    start: q(
      "Your schedule says you worked 22 hours. Your pay stub says 20. What do you do?",
      ["Ask payroll to check my hours", "found", "Jamie in payroll looks at your timesheet."],
      ["Ignore it", "fix", "You get paid for fewer hours than you worked."]
    ),
    found: q(
      "Jamie sees you clocked out twice but it didn’t save.",
      ["Ask how it will be fixed", "done", "Jamie adds the 2 hours. It will be on your next check."],
      ["Ask how to check my hours each week", "learned", "Jamie shows you where to see your hours."]
    ),
    fix: q(
      "Later you notice your money is short. What now?",
      ["Bring my schedule to my supervisor", "found", "Your supervisor sends you to Jamie in payroll."],
      ["Ask my job coach to help me check", "help", "Your job coach helps you compare your hours and talk to payroll."]
    ),
    done: end("You noticed a problem with your pay and got it fixed."),
    learned: end("Checking your hours each week helps you catch mistakes early."),
    help: end("With support, you checked your hours and got paid for all of your work.")
  });

  add("bank", "money", "Deposit my paycheck", "bank", ["Jordan"], "Bank window · Bring your check, bank card and ID.", {
    start: q(
      "You want to put your paycheck in the bank. What do you bring?",
      ["My check, bank card and ID", "cash", "Jordan, the teller, says you have everything."],
      ["Just the check", "fix", "Jordan asks for your ID."]
    ),
    cash: q(
      "Jordan asks, “Would you like any cash back?”",
      ["No, all of it in my account", "done", "Jordan gives you a receipt that shows the deposit."],
      ["Yes, $20 please", "twenty", "Jordan gives you $20 and a receipt. You put the money away before leaving the window."]
    ),
    fix: q(
      "You don’t have your ID. What now?",
      ["Ask what else I can use", "help", "Jordan says you can use the ATM with your card, or come back with your ID."],
      ["Come back later with my ID", "help", "Jordan says the bank is open until 5."]
    ),
    done: end("Your paycheck is in your account and you have a receipt."),
    twenty: end("You took out only what you need and kept your money safe."),
    help: end("Now you know what to bring to the bank next time.")
  });

  add("pharmacy", "money", "Pick up my medicine", "store", ["Pat"], "Pharmacy · Check the name on the bag before you leave.", {
    start: q(
      "The pharmacy bag has a different name on it. What do you do?",
      ["Tell the pharmacist the name is wrong", "questions", "Pat finds your bag. Good catch."],
      ["Take it anyway", "fix", "That medicine is for someone else. It could hurt you."]
    ),
    questions: q(
      "Pat asks if you have questions about your medicine.",
      ["Ask when I should take it", "done", "Pat says once a day with food and writes it on the label."],
      ["Ask what to do if it makes me feel sick", "asked", "Pat says to call the pharmacy or your doctor."]
    ),
    fix: q(
      "At home you notice the wrong name. What now?",
      ["Don’t take it. Call the pharmacy", "help", "The pharmacy fixes it and you get your own medicine."],
      ["Ask my support person to help", "help", "Your support person calls the pharmacy with you."]
    ),
    done: end("You checked the name and know how to take your medicine."),
    asked: end("You know who to call if your medicine causes a problem."),
    help: end("Never take medicine with someone else’s name. You handled it safely.")
  });

  add("doctor", "health", "Tell the doctor how I feel", "clinic", ["Riley", "Lee"], "Clinic · Your stomach has hurt for three days.", {
    start: q(
      "The doctor asks why you came in today.",
      ["Say my stomach has hurt for three days", "words", "The doctor asks a few more questions."],
      ["Say I’m fine", "fix", "The doctor can’t help if they don’t know what is wrong."]
    ),
    words: q(
      "The doctor uses a word you don’t know.",
      ["Ask the doctor to explain another way", "done", "The doctor explains with simple words and a picture."],
      ["Ask for it written down", "written", "The doctor writes it down so you can read it again later."]
    ),
    fix: q(
      "The doctor asks again kindly. What do you do?",
      ["Point to where it hurts", "words", "The doctor understands where the pain is."],
      ["Ask my support person to help me explain", "help", "Your support person helps, and you still answer for yourself."]
    ),
    done: end("You told the doctor what was wrong and made sure you understood."),
    written: end("Having it written down helps you remember what the doctor said."),
    help: end("You can use pointing, pictures or a support person to tell a doctor how you feel.")
  });

  add("allergy", "health", "Order food with an allergy", "cafe", ["Morgan"], "Menu · Cookie $2. Ingredients not listed.", {
    start: q(
      "You are allergic to peanuts. The menu doesn’t say what is in the cookie.",
      ["Ask if it has peanuts", "unsure", "Morgan says, “Let me check.”"],
      ["Order it and hope", "fix", "You take a bite. Your lips start to tingle."]
    ),
    unsure: q(
      "Morgan is still not sure.",
      ["Choose something else", "done", "You choose the fruit cup. It is safe for you."],
      ["Ask to see the ingredient list", "label", "The label says “may contain peanuts.” You choose something else."]
    ),
    fix: q(
      "Your lips are tingling. What do you do?",
      ["Tell someone right away and follow my allergy plan", "help", "Staff call 911 and help you follow your plan."],
      ["Wait to see if it gets better", "help", "Allergy signs can get worse fast. Tell someone and follow your plan now."]
    ),
    done: end("You asked first and chose food that is safe for you."),
    label: end("Reading the label helped you stay safe."),
    help: end("With an allergy, ask before you eat. If you feel signs, tell someone and follow your plan right away.")
  });

  add("missed-stop", "travel", "I missed my bus stop", "bus", ["Drew"], "Bus 8 · Your stop: Main Street.", {
    start: q(
      "You look up and see you passed your stop. What do you do?",
      ["Ring the bell and get off at the next stop", "new-stop", "You get off one stop past Main Street."],
      ["Stay on and hope it turns back", "fix", "The bus keeps going away from home."]
    ),
    "new-stop": q(
      "You are at a stop you don’t know.",
      ["Check the map on my phone", "done", "Main Street is a five-minute walk back."],
      ["Call my trusted person", "called", "You stay at the stop while you make a plan together."]
    ),
    fix: q(
      "What now?",
      ["Ask the driver for help", "help", "Drew tells you which bus goes back to Main Street."],
      ["Get off at the next stop and call someone", "new-stop", "You get off and call your trusted person."]
    ),
    done: end("You noticed, got off safely and found your way."),
    called: end("Calling someone you trust from a safe place is a good plan."),
    help: end("Bus drivers can help you get back on track.")
  });

  add(
    "scam",
    "people",
    "A message asks for my card number",
    "home",
    ["Taylor"],
    "Text message · “You won $500! Send your bank card number to claim it.”",
    {
      start: q(
        "You get this message from a number you don’t know. What do you do?",
        ["Don’t reply. Show someone I trust", "block", "Taylor says, “That is a scam. Real prizes don’t ask for your card number.”"],
        ["Send my card number", "fix", "Now a stranger has your card number."]
      ),
      block: q(
        "What else can you do?",
        ["Block the number", "done", "You won’t get messages from that number again."],
        ["Delete the message", "deleted", "The message is gone. You did not share anything."]
      ),
      fix: q(
        "What do you do now?",
        ["Call my bank right away", "help", "The bank stops the card and sends you a new one."],
        ["Tell my support person", "help", "Your support person helps you call the bank."]
      ),
      done: end("You spotted a scam and protected your money."),
      deleted: end("Never share your card number in a message. You kept it private."),
      help: end("Acting fast protected your money. Next time, check with someone before replying.")
    }
  );

  add("stranger", "people", "Someone at my door", "home", ["Casey"], "Apartment · Front desk phone: on the fridge.", {
    start: q(
      "Someone you don’t know knocks. They say they need to check your water.",
      ["Ask for ID through the door", "id", "They hold up a card."],
      ["Let them in", "fix", "They walk around your apartment. You feel unsure."]
    ),
    id: q(
      "You are still not sure the card is real.",
      ["Call the front desk to check", "done", "The desk says no one was sent today. You keep the door closed."],
      ["Ask them to come back when my staff are here", "later", "They say okay and leave."]
    ),
    fix: q(
      "You feel unsure. What do you do?",
      ["Ask them to leave and call the front desk", "help", "The desk sends someone to check."],
      ["Call someone I trust", "help", "Your trusted person stays on the phone and calls the desk."]
    ),
    done: end("You checked before opening the door. Your home stayed safe."),
    later: end("You can ask people to come back when you have support."),
    help: end("If you feel unsafe, ask the person to leave and get help. You can always say no.")
  });

  add("space", "people", "Someone wants a hug", "warehouse", ["Alex"], "Work · You like high fives, not hugs.", {
    start: q(
      "Alex from work goes to hug you. You don’t like hugs. What do you do?",
      ["Say “I’d rather do a high five”", "later", "Alex says okay and gives you a high five."],
      ["Hug even though I don’t want to", "fix", "You feel uncomfortable."]
    ),
    later: q(
      "Later, Alex starts to hug you again.",
      ["Remind Alex: no hugs, please", "done", "Alex says sorry and remembers."],
      ["Tell my supervisor if it keeps happening", "told", "Your supervisor helps everyone respect your choice."]
    ),
    fix: q(
      "You felt uncomfortable. What can you do next time?",
      ["Say no thanks before it happens", "help", "Alex respects your choice the next day."],
      ["Tell someone I trust how I felt", "help", "Your trusted person helps you plan what to say."]
    ),
    done: end("Your body, your choice. You told Alex what you are comfortable with."),
    told: end("If someone keeps ignoring your choice, telling a supervisor is the right step."),
    help: end("You can say no to touch at any time, even with friends and coworkers.")
  });

  add(
    "heavy-box",
    "work",
    "A box is too heavy",
    "warehouse",
    ["Drew"],
    "Stockroom · Move the boxes to the back shelf. The cart is by the door.",
    {
      start: q(
        "Drew asks you to move boxes to the back shelf. One box is very heavy. What do you do?",
        ["Get the cart by the door", "cart", "The cart rolls the heavy box easily."],
        ["Lift it fast with my back bent", "fix", "Your back hurts when you lift it."]
      ),
      cart: q(
        "The last box goes on a high shelf. What next?",
        ["Ask Drew where heavy boxes go", "low", "Drew says heavy boxes go on the bottom shelf."],
        ["Ask a coworker to lift it with me", "team", "You lift it together, slowly and safely."]
      ),
      fix: q(
        "Your back hurts. What now?",
        ["Stop and tell Drew", "help", "Drew thanks you for telling him and gets the cart."],
        ["Ask what the safe way is", "help", "Drew shows you: use the cart, or bend your knees and keep the box close."]
      ),
      low: end("Heavy things go low. You used the cart and asked. That is working safely."),
      team: end("Two people made a heavy job safe. Asking for help is part of the job."),
      help: end("Telling someone right away when you get hurt keeps you and others safe.")
    }
  );

  add("high-shelf", "town", "I can’t reach the shelf", "store", ["Casey"], "Grocery store · The cereal you want is on the top shelf.", {
    start: q(
      "The cereal you want is on the top shelf. You can’t reach it. What do you do?",
      ["Ask a store worker for help", "asked", "Casey says, “Sure, I can get that for you.”"],
      ["Climb on the bottom shelf", "fix", "The shelf wobbles. It isn’t safe."]
    ),
    asked: q(
      "Casey hands you the cereal. You also need rice.",
      ["Ask where the rice is", "aisle", "Casey says, “Aisle 4, by the beans.”"],
      ["Say thank you and look for it myself", "look", "You find the rice and check off your list."]
    ),
    fix: q(
      "The shelf wobbled. What now?",
      ["Step down and ask a worker", "asked", "Casey gets the cereal down for you."],
      ["Pick a cereal I can reach", "reach", "You choose another cereal you like on a lower shelf."]
    ),
    aisle: end("Store workers are there to help. Asking saved you time."),
    look: end("You asked for help when you needed it and did the rest yourself."),
    reach: end("Choosing what you can reach safely is a good plan too.")
  });

  add("checkout", "town", "Pay at the checkout", "checkout", ["Casey"], "Checkout · Your total is $12.50. You have a $20 bill.", {
    start: q(
      "Casey scans your food. “That’s $12.50,” she says. You have a $20 bill. What do you do?",
      ["Hand over the $20 and wait for change", "change", "Casey gives you $7.50 and a receipt."],
      ["Pay and walk away right away", "fix", "Casey calls out, “Wait, your change!”"]
    ),
    change: q(
      "You have your change and receipt. What next?",
      ["Count my change and say thanks", "counted", "$5 and $2.50 makes $7.50. It is all there."],
      ["Ask for a bag", "bag", "Casey puts your food in a bag."]
    ),
    fix: q(
      "Casey is holding your change. What now?",
      ["Go back and get my change", "change", "Casey hands you $7.50 and a receipt."],
      ["Ask Casey to help me count it", "helped", "Casey counts it with you: $7.50."]
    ),
    counted: end("You paid, waited and checked your change."),
    bag: end("You paid, got your change and asked for what you needed."),
    helped: end("Asking for help counting your change is always okay.")
  });

  add(
    "laundromat",
    "town",
    "Someone’s clothes are in the washer",
    "laundromat",
    ["Dana"],
    "Laundromat · Every washer is busy. One has finished, but clothes are still inside.",
    {
      start: q(
        "Every washer is busy. One has finished, but someone’s clothes are still inside. What do you do?",
        ["Wait a few minutes or ask the attendant", "wait", "Dana, the attendant, says a washer will open in 5 minutes."],
        ["Pull their clothes out onto the floor", "fix", "The owner comes back and is upset."]
      ),
      wait: q(
        "A washer opens. How much soap do you use?",
        ["Read the line on the cap and use that much", "right", "Your clothes wash clean."],
        ["Ask Dana how much to use", "asked", "Dana shows you the line on the cap."]
      ),
      fix: q(
        "The owner is upset. What now?",
        ["Say sorry and help pick up the clothes", "wait", "The owner says thanks. A washer opens soon after."],
        ["Ask Dana what to do next time", "learn", "Dana says to wait or ask her. She can help."]
      ),
      right: end("You waited your turn and used the right amount of soap."),
      asked: end("Asking how much soap to use is a smart move. Too much soap makes a mess."),
      learn: end("Other people’s things stay where they are. Wait or ask the attendant.")
    }
  );

  add(
    "library-card",
    "town",
    "Get a library card",
    "library",
    ["Pat"],
    "Library desk · Bring an ID and something with your address on it.",
    {
      start: q(
        "You want a library card. Pat, the librarian, asks for an ID and something with your address. What do you show?",
        ["My ID and a letter with my address", "pin", "Pat says that works and starts your card."],
        ["I don’t have anything with my address", "fix", "Pat says there are other ways."]
      ),
      pin: q(
        "Pat asks you to make a 4-number PIN for your card.",
        ["Pick numbers I can remember and keep them private", "done", "Your card is ready to use."],
        ["Ask Pat what a PIN is for", "explained", "Pat says the PIN keeps your account safe."]
      ),
      fix: q(
        "You don’t have mail with your address. What now?",
        ["Ask what else I can use", "other", "Pat says a bill, a bank statement or your lease works."],
        ["Ask if I can come back later", "later", "Pat says yes, and writes down what to bring."]
      ),
      done: end("You have a library card. You can borrow books, movies and use the computers."),
      explained: end("Now you know why the PIN matters. Keep it private, like a bank PIN."),
      other: end("There is usually more than one way. Asking found it."),
      later: end("Coming back with the right papers is a good plan.")
    }
  );

  add(
    "elevator",
    "town",
    "The elevator is out of order",
    "library",
    ["Pat", "Lee"],
    "Library · Your class is on the second floor. The elevator has an “Out of order” sign.",
    {
      start: q(
        "Your class is on the second floor. The elevator has an “Out of order” sign. Stairs are not safe for you. What do you do?",
        ["Ask the librarian for another way", "asked", "Pat says there is another elevator at the back."],
        ["Try the stairs anyway", "fix", "Halfway up, you don’t feel safe."]
      ),
      asked: q(
        "Lee also needs the elevator. Lee looks unsure.",
        ["Tell Lee about the back elevator", "together", "You and Lee go up together."],
        ["Ask Pat to tell the class you are coming", "told", "Pat calls upstairs. The class waits for you."]
      ),
      fix: q(
        "You don’t feel safe on the stairs. What now?",
        ["Go back down and ask for help", "asked", "Pat tells you about the back elevator."],
        ["Call the class leader", "moved", "The class leader moves the class to a room downstairs."]
      ),
      together: end("You asked for access and shared what you learned with Lee."),
      told: end("Telling people what you need helps them plan for you."),
      moved: end("Speaking up got the class moved. You have a right to get in.")
    }
  );

  // ── Job tracks: each track has a work routine in My day and three on-the-job stories. ──
  const tracks = [
    ["food", "Food service", "Wash dishes, prep food and stay safe in a busy kitchen.", "dish-station", "kitchen", ["Morgan"]],
    ["retail", "Retail and stocking", "Stock shelves, help shoppers and keep aisles safe.", "stock-shelves", "store", ["Casey"]],
    ["custodial", "Custodial", "Clean safely, follow the checklist and use the right supplies.", "clean-restroom", "hallway", ["Walt"]],
    ["office", "Office and mailroom", "Sort mail, answer the phone and use office machines.", "sort-mail", "mailroom", ["Pat"]],
    ["landscaping", "Landscaping", "Mow, rake and work safely outside.", "mow-lawn", "yard", ["Drew"]]
  ];
  add(
    "food-gloves",
    "food",
    "Clean hands, clean gloves",
    "kitchen",
    ["Morgan"],
    "Kitchen · You are making sandwiches for the lunch line.",
    {
      start: q(
        "You stop to check a text on your phone. Now you need to go back to making sandwiches. What do you do?",
        ["Wash my hands and put on new gloves", "clean", "Clean hands and new gloves keep the food safe."],
        ["Keep the same gloves on", "fix", "Morgan says, “Phones carry germs. Please change your gloves.”"]
      ),
      clean: q(
        "Morgan asks if you can work faster.",
        ["Say, “Sure. Should I skip anything?”", "ask", "Morgan says, “Never skip hand washing. Just keep going.”"],
        ["Speed up but keep the steps in order", "steady", "Your sandwiches are fast and safe."]
      ),
      fix: q(
        "Morgan asked you to change your gloves. What now?",
        ["Wash my hands and change gloves", "clean", "Morgan says thanks."],
        ["Ask when I need to change them", "learn", "Morgan says: after your phone, your face, trash or raw meat."]
      ),
      ask: end("Asking what matters most helped you work faster without skipping safety."),
      steady: end("Fast and safe is the goal. Keeping the steps in order did both."),
      learn: end("Now you know when to change gloves. That keeps customers safe.")
    }
  );
  add("food-hot", "food", "A hot pan", "kitchen", ["Morgan"], "Kitchen · A pan just came out of the oven.", {
    start: q(
      "You need to move a pan that just came out of the oven. What do you do?",
      ["Use an oven mitt or dry towel", "mitt", "You move the pan safely."],
      ["Grab it with my bare hand", "fix", "Ouch! The handle is hot."]
    ),
    mitt: q(
      "Morgan is standing right behind you. You are carrying the hot pan.",
      ["Say “Behind you, hot!”", "warn", "Morgan steps aside."],
      ["Walk past without saying anything", "bump", "Morgan turns and almost bumps into you."]
    ),
    fix: q(
      "Your hand hurts. What now?",
      ["Run it under cool water and tell Morgan", "report", "Morgan checks your hand and writes it down."],
      ["Hide it and keep working", "report", "Morgan sees your face and asks what happened. You tell her."]
    ),
    warn: end("Saying “Behind you, hot!” is how kitchen workers keep each other safe."),
    bump: end("Close call. Next time, say “Behind you, hot!” before you walk past."),
    report: end("Tell your supervisor about any burn or cut, even a small one.")
  });
  add("food-rush", "food", "The lunch rush", "cafe", ["Morgan"], "Café · Lunch orders are piling up.", {
    start: q(
      "Lunch orders are piling up and you feel stressed. What do you do?",
      ["Take a slow breath and do one order at a time", "calm", "You finish the first order."],
      ["Try to do three orders at once", "fix", "You mix up two orders."]
    ),
    calm: q(
      "Morgan asks you to stock cups while you wait for the next order.",
      ["Stock the cups", "help", "The cups are full when the next customer needs one."],
      ["Ask which job comes first", "first", "Morgan says, “Orders first, cups when you have a minute.”"]
    ),
    fix: q(
      "Two orders got mixed up. What now?",
      ["Tell Morgan and fix them together", "help", "Morgan helps you sort them out."],
      ["Ask for a break to calm down", "break", "Morgan says, “Take two minutes, then come back.”"]
    ),
    help: end("Doing one thing at a time and telling your team when something goes wrong gets you through a rush."),
    first: end("Asking which job comes first is smart when everything feels urgent."),
    break: end("A short break to calm down is okay. You came back ready to work.")
  });

  add("retail-find", "retail", "A shopper can’t find something", "store", ["Casey"], "Grocery store · You are stocking shelves.", {
    start: q(
      "A shopper asks you, “Where is the peanut butter?” What do you do?",
      ["Say “Follow me” and walk them there", "walk", "You take them to aisle 5."],
      ["Keep stocking and say “I don’t know”", "fix", "The shopper looks frustrated."]
    ),
    walk: q(
      "The shopper also asks if you have a bigger jar.",
      ["Check the shelf and the stockroom list", "check", "You find a big jar on the top shelf."],
      ["Ask Casey to help", "casey", "Casey says the big jars come in on Friday."]
    ),
    fix: q(
      "The shopper is still looking. What now?",
      ["Say “Sorry, let me find out” and ask Casey", "casey", "Casey tells you it’s in aisle 5."],
      ["Point to the sign above the aisles", "sign", "The shopper finds it."]
    ),
    check: end("Helping a shopper is part of the job, even when you are busy stocking."),
    casey: end("If you don’t know, asking a coworker is the right move."),
    sign: end("The aisle signs help shoppers. Next time, you could walk them there.")
  });
  add("retail-spill", "retail", "A spill in the aisle", "store", ["Casey"], "Grocery store · A jar of sauce broke in aisle 3.", {
    start: q(
      "A jar of sauce broke in aisle 3. Glass and sauce are on the floor. What do you do?",
      ["Stay by the spill and call for help", "stay", "Casey brings a wet floor sign and the cleanup kit."],
      ["Walk away and keep stocking", "fix", "A shopper almost slips."]
    ),
    stay: q(
      "A shopper wants to walk through the mess.",
      ["Say, “Please go around. It’s slippery.”", "warn", "The shopper goes around."],
      ["Pick up the glass with my hands", "glass", "Casey says, “Stop. Use the broom and dustpan, never your hands.”"]
    ),
    fix: q(
      "A shopper almost slipped. What now?",
      ["Go back, stay by the spill and call for help", "stay", "Casey comes with the sign."],
      ["Tell Casey right away", "told", "Casey thanks you and gets the sign."]
    ),
    told: end("Telling a coworker about a spill right away gets it cleaned before anyone falls."),
    warn: end("Keeping people away from a spill until it is cleaned stops falls."),
    glass: end("Never pick up broken glass with your hands. Use a broom, a dustpan and gloves.")
  });
  add("retail-dates", "retail", "Old milk in the back", "store", ["Casey"], "Grocery store · You are filling the milk cooler.", {
    start: q(
      "You are filling the milk cooler. Where do the new cartons go?",
      ["Behind the older ones", "rotate", "The older milk will sell first."],
      ["In front of the older ones", "fix", "Casey says the older milk will go bad in the back."]
    ),
    rotate: q(
      "You find a carton with yesterday’s date on it.",
      ["Take it out and tell Casey", "pulled", "Casey thanks you and marks it as waste."],
      ["Ask Casey what to do with it", "asked", "Casey says out-of-date items go in the waste bin and get written down."]
    ),
    asked: end("When you’re not sure what to do with old food, asking is the safe choice."),
    fix: q(
      "Casey explains: oldest in front, newest in back. What now?",
      ["Move the old cartons to the front", "rotate", "Now the oldest milk is in front."],
      ["Ask Casey to show me once", "shown", "Casey shows you one row, then you do the rest."]
    ),
    pulled: end("Checking dates and moving old items to the front keeps shoppers safe."),
    shown: end("Asking to see it once is a great way to learn a new task.")
  });

  add("cust-chemicals", "custodial", "Two cleaners", "hallway", ["Walt"], "Supply closet · You have bleach and a glass cleaner.", {
    start: q(
      "You think mixing two cleaners would make them stronger. What do you do?",
      ["Never mix cleaners. Use one at a time", "safe", "Mixing cleaners can make a dangerous gas."],
      ["Pour them together in one bucket", "fix", "Walt says, “Stop! That can make a gas that hurts your lungs.”"]
    ),
    safe: q(
      "You aren’t sure which cleaner is for the mirrors.",
      ["Read the label", "label", "The label says “glass and mirrors.”"],
      ["Ask Walt", "asked", "Walt shows you the glass cleaner and its label."]
    ),
    asked: end("Asking which cleaner to use is always okay. Walt would rather you ask."),
    fix: q(
      "Walt stopped you. What now?",
      ["Open a window, leave the closet and tell Walt", "air", "Walt airs out the room and shows you the right way."],
      ["Ask Walt which cleaner to use", "label", "Walt says, “One cleaner at a time. Read the label.”"]
    ),
    label: end("Reading the label tells you what a cleaner is for and how to use it safely."),
    air: end("Getting fresh air and telling your supervisor right away was the safe choice.")
  });
  add("cust-wet-floor", "custodial", "Mopping the hallway", "hallway", ["Walt"], "Hallway · You are about to mop.", {
    start: q(
      "You are about to mop the hallway. What do you do first?",
      ["Put up the wet floor sign", "sign", "People can see the floor is wet."],
      ["Start mopping right away", "fix", "Someone walks through and slips a little."]
    ),
    sign: q(
      "You finish mopping. The floor is still wet.",
      ["Leave the sign until it is dry", "dry", "Nobody slips."],
      ["Take the sign with me now", "early", "Walt says, “Leave it until the floor is dry.”"]
    ),
    fix: q(
      "Someone slipped a little. What now?",
      ["Ask if they are okay and tell Walt", "told", "They are okay. Walt writes it down."],
      ["Put up the sign now", "sign", "Now people can see the floor is wet."]
    ),
    dry: end("The sign stays until the floor is dry. That prevents falls."),
    early: end("Wet floors are slippery until they dry. Leave the sign up."),
    told: end("Telling your supervisor when someone slips is important, even if they are okay.")
  });
  add("cust-checklist", "custodial", "I ran out of time", "hallway", ["Walt"], "Hallway · Your shift ends in 10 minutes.", {
    start: q(
      "Your shift ends in 10 minutes. You haven’t cleaned room 3 yet. What do you do?",
      ["Tell Walt what is not done", "tell", "Walt says he will put it first on tomorrow’s list."],
      ["Check it off anyway", "fix", "The next day, Walt sees room 3 was not cleaned."]
    ),
    tell: q(
      "Walt asks what slowed you down.",
      ["Explain the spill that took extra time", "explain", "Walt says that makes sense."],
      ["Ask how to plan my time better", "plan", "Walt suggests doing the biggest rooms first."]
    ),
    fix: q(
      "Walt asks why room 3 was checked off. What do you say?",
      ["Tell the truth and say sorry", "honest", "Walt thanks you for being honest."],
      ["Blame someone else", "blame", "Walt says it’s better to be honest, even when it’s hard."]
    ),
    explain: end("Telling your supervisor what isn’t done is honest and helps the team plan."),
    plan: end("Asking how to plan better shows you want to grow at your job."),
    honest: end("Honesty builds trust at work, even after a mistake."),
    blame: end("Blaming others hurts trust. Owning a mistake is always better.")
  });

  add("office-phone", "office", "Answer the work phone", "mailroom", ["Pat"], "Front desk · The phone rings.", {
    start: q(
      "The work phone rings. What do you say?",
      ["“Good morning, Riverside Office. This is me. How can I help?”", "greet", "The caller asks for Pat."],
      ["“What?”", "fix", "The caller sounds confused."]
    ),
    greet: q(
      "Pat is in a meeting. What do you do?",
      ["Take a message: name, number and reason", "message", "You write it down and read the number back."],
      ["Say “She’s busy” and hang up", "rude", "The caller has to call back."]
    ),
    fix: q(
      "The caller sounds confused. What now?",
      ["Start again with a friendly greeting", "greet", "The caller asks for Pat."],
      ["Ask Pat for a phone script", "script", "Pat gives you a card with what to say."]
    ),
    message: end("A good message has a name, a phone number and why they called. Reading it back checks it is right."),
    rude: end("Taking a message is polite and helps Pat call back."),
    script: end("A phone script makes answering easier every time.")
  });
  add("office-mail", "office", "Mail for someone else", "mailroom", ["Pat"], "Mailroom · You are sorting today’s mail.", {
    start: q(
      "You find a letter for someone who doesn’t work in your office. What do you do?",
      ["Put it in the “wrong address” bin", "bin", "It will go back to the post office."],
      ["Open it to see who it is for", "fix", "Pat says, “Never open other people’s mail.”"]
    ),
    bin: q(
      "A package is too big for the mailbox.",
      ["Bring it to the front desk and leave a note", "note", "The person picks it up later."],
      ["Leave it on the floor", "floor", "Someone trips on it."]
    ),
    fix: q(
      "Pat reminded you about private mail. What now?",
      ["Say sorry and put it in the right bin", "bin", "Pat says thanks."],
      ["Ask Pat what to do with wrong mail", "shown", "Pat shows you the “wrong address” bin."]
    ),
    shown: end("Other people’s mail is private. Wrong mail goes in its own bin."),
    note: end("Packages go to the front desk with a note. That keeps them safe."),
    floor: end("Packages on the floor are a trip hazard. Bring them to the front desk.")
  });
  add("office-copier", "office", "The copier jams", "mailroom", ["Pat"], "Mailroom · You are copying 50 pages.", {
    start: q(
      "The copier stops and beeps. The screen says “Paper jam.” What do you do?",
      ["Read the screen. It shows which door to open", "screen", "You open door B and see the paper."],
      ["Hit the copier", "fix", "Nothing happens. Now it beeps louder."]
    ),
    screen: q(
      "Door B is open. Some paper is easy to reach, but a piece is stuck deep inside.",
      [
        "Pull the easy piece out gently, then ask Pat about the rest",
        "cleared",
        "Pat helps with the deep piece and the copier starts again."
      ],
      ["Pull it out hard", "torn", "The paper tears and a piece stays inside."]
    ),
    fix: q(
      "The copier is still jammed. What now?",
      ["Read the screen", "screen", "It shows door B. You open it."],
      ["Ask Pat for help", "help", "Pat helps you clear it."]
    ),
    cleared: end("Reading the screen told you where to look. Gentle hands and asking for help fixed it."),
    help: end("Asking for help with machines keeps them working and keeps you safe."),
    torn: end("Pulling hard can tear the paper. Next time, ask for help.")
  });

  add("land-gear", "landscaping", "Safety gear", "yard", ["Drew"], "Yard · You are about to mow the lawn.", {
    start: q(
      "You are about to start the mower. What do you put on first?",
      ["Safety glasses and ear protection", "gear", "Drew gives you a thumbs up."],
      ["Nothing. It’s just mowing", "fix", "Drew says, “Mowers throw rocks and they are loud.”"]
    ),
    gear: q(
      "You see a toy and some rocks in the grass.",
      ["Pick them up before mowing", "clear", "Now nothing will get thrown by the mower."],
      ["Mow over them", "rock", "A rock flies out and hits the fence."]
    ),
    fix: q(
      "Drew told you why gear matters. What now?",
      ["Put on glasses and ear protection", "gear", "Now you are ready."],
      ["Ask where the gear is kept", "kept", "Drew shows you the gear box in the truck."]
    ),
    kept: end("Now you know where the safety gear is. Put it on every time, before the mower starts."),
    clear: end("Checking the yard first keeps everyone safe."),
    rock: end("Mowers can throw rocks hard. Always clear the yard first.")
  });
  add("land-heat", "landscaping", "A hot day", "yard", ["Drew"], "Yard · It is very hot and sunny today.", {
    start: q(
      "It is very hot. You have been working for an hour. What do you do?",
      ["Drink water and rest in the shade for a few minutes", "water", "You feel better."],
      ["Keep working without a break", "fix", "You start to feel dizzy."]
    ),
    water: q(
      "Drew asks how you are feeling.",
      ["Say “I’m okay, the water helped”", "ok", "Drew reminds you to drink water every 20 minutes."],
      ["Say “I have a headache”", "tell", "Drew has you rest longer in the shade."]
    ),
    fix: q(
      "You feel dizzy. What now?",
      ["Stop, sit in the shade and tell Drew", "tell", "Drew brings you water and watches how you feel."],
      ["Keep going so I don’t look lazy", "worse", "You feel worse. Drew sees you and makes you stop."]
    ),
    ok: end("Water and shade breaks are part of working safely in the heat."),
    tell: end("Telling your supervisor when you don’t feel well is the right thing to do. If you feel very sick or confused, call 911."),
    worse: end("Taking care of yourself is not lazy. Heat sickness is serious.")
  });
  add("land-bees", "landscaping", "Bees in the bushes", "yard", ["Drew"], "Yard · You are trimming the bushes.", {
    start: q(
      "You are trimming bushes and see lots of bees around a nest. What do you do?",
      ["Step away slowly and tell Drew", "away", "Drew marks the bush to skip today."],
      ["Swat at the bees", "fix", "The bees get angry."]
    ),
    away: q(
      "Drew asks if you are allergic to bee stings.",
      ["Tell Drew the truth", "truth", "Drew notes it and keeps your work away from the nest."],
      ["Ask what to do if I get stung", "sting", "Drew says to tell him right away and get away from the bees."]
    ),
    fix: q(
      "The bees are angry. What now?",
      ["Walk away calmly and tell Drew", "away", "You get away without a sting."],
      ["Run around waving my arms", "stung", "You get one sting. Drew checks on you."]
    ),
    truth: end("Telling your supervisor about allergies helps keep you safe at work."),
    sting: end("Knowing what to do before something happens is smart planning."),
    stung: end("Walking away calmly is safer. Tell your supervisor about any sting.")
  });

  // ── Rights at work ──
  add("rights-break", "rights", "My meal break", "warehouse", ["Drew"], "Stockroom · You are working an 8-hour shift.", {
    start: q(
      "You have worked 6 hours with no meal break. In Massachusetts, if you work more than 6 hours, you get at least a 30-minute meal break. What do you do?",
      ["Ask Drew politely when I can take my meal break", "asked", "Drew says, “Sorry, I lost track. Go now.”"],
      ["Say nothing and keep working", "fix", "You get very hungry and tired."]
    ),
    asked: q(
      "During your meal break, Drew asks you to help with a box.",
      ["Say, “I’m on my break. Can I help when I’m back?”", "boundary", "Drew says, “Of course.”"],
      ["Help and ask to make up the time", "made", "Drew agrees. Your break starts again after."]
    ),
    fix: q(
      "You are hungry and tired. What now?",
      ["Ask Drew for my meal break", "asked", "Drew says to go now."],
      ["Tell my job coach", "coach", "Your job coach helps you plan how to ask."]
    ),
    boundary: end("Your meal break is your time. Saying so politely is okay."),
    made: end("If you work during your break, you should get that time or be paid for it."),
    coach: end("A job coach can help you speak up for your rights.")
  });
  add("rights-paystub", "rights", "My paycheck looks wrong", "office", ["Pat"], "Payday · You worked 20 hours this week.", {
    start: q(
      "You worked 20 hours, but your paystub says 16 hours. What do you do?",
      ["Check my timecard and ask payroll", "check", "Your timecard shows 20 hours."],
      ["Say nothing. Maybe I’m wrong", "fix", "You get paid less than you earned."]
    ),
    check: q(
      "Pat in payroll looks it up.",
      ["Show Pat my timecard", "fixed", "Pat finds the mistake and fixes your pay."],
      ["Ask Pat to explain my paystub", "explained", "Pat shows you hours, pay before taxes and take-home pay."]
    ),
    fix: q(
      "You were paid for 16 hours, not 20. What now?",
      ["Ask payroll to check", "check", "Pat looks it up."],
      ["Ask my job coach for help", "coach", "Your job coach helps you ask payroll."]
    ),
    fixed: end("Checking your paystub against your hours makes sure you get paid for every hour."),
    explained: end("Understanding your paystub helps you spot mistakes."),
    coach: end("Your job coach or a trusted person can help you ask about pay.")
  });
  add("rights-accommodation", "rights", "Asking for what I need", "office", ["Pat"], "Office · The room is very loud.", {
    start: q(
      "The office is loud, and it is hard for you to focus. What do you do?",
      ["Ask my supervisor if I can use headphones", "ask", "Pat says she will check."],
      ["Leave without telling anyone", "fix", "Pat looks for you and is worried."]
    ),
    ask: q(
      "Pat asks you to write down what would help.",
      ["Write: “Noise-blocking headphones or a quieter desk”", "written", "Pat says yes to headphones."],
      ["Ask my job coach to help me write it", "coach", "Your job coach helps you write a clear request."]
    ),
    fix: q(
      "Pat finds you and asks what happened. What do you say?",
      ["Explain the noise and ask for headphones", "ask", "Pat says she will check."],
      ["Say “Nothing”", "nothing", "Pat says you can always tell her what you need."]
    ),
    written: end("Asking for a change that helps you do your job is called an accommodation. You have the right to ask."),
    coach: end("A job coach can help you ask for an accommodation in writing."),
    nothing: end("Telling your supervisor what you need is how things get better.")
  });
  add("rights-unfair", "rights", "Teased again and again", "warehouse", ["Drew"], "Stockroom · A coworker makes fun of how you talk.", {
    start: q(
      "A coworker keeps making fun of how you talk. It has happened three times. What do you do?",
      ["Tell my supervisor", "tell", "Drew listens and says he will talk to the coworker."],
      ["Yell at the coworker", "fix", "Now you both get in trouble."]
    ),
    tell: q(
      "Drew asks you what happened and when.",
      ["Tell him what was said and on which days", "details", "Drew writes it down."],
      ["Ask if my job coach can come too", "coach", "Drew says yes."]
    ),
    fix: q(
      "You both got in trouble. What now?",
      ["Calm down, then tell Drew about the teasing", "tell", "Drew listens."],
      ["Write down what happened so I remember", "notes", "You write the days and what was said."]
    ),
    notes: end("Writing it down helps you remember when you talk to your supervisor, HR or job coach."),
    details: end(
      "Writing down what happened and when helps your supervisor or HR fix it. Being treated badly because of a disability is not okay."
    ),
    coach: end("You can bring a support person to talk about a problem at work.")
  });
  add("rights-disclose", "rights", "Should I tell my boss?", "office", ["Pat"], "New job · You have a disability.", {
    start: q(
      "You started a new job. Do you have to tell your boss about your disability?",
      ["It’s my choice. I can tell if it helps me", "choice", "That’s right. You choose what to share."],
      ["Yes, I have to tell everyone", "fix", "Not true. It is your choice."]
    ),
    choice: q(
      "You decide to share one thing that helps you work.",
      ["“I learn best when you show me first.”", "share", "Pat says, “Great, I’ll show you.”"],
      ["Share everything about my health", "much", "Pat says you only need to share what helps you at work."]
    ),
    fix: q(
      "It’s your choice to share. What do you do?",
      ["Share only what helps me work", "share", "Pat thanks you."],
      ["Keep it private for now", "private", "That’s okay. You can share later if you want."]
    ),
    share: end("You chose what to share and asked for what helps. That is self-advocacy."),
    much: end("You only need to share what helps you at work. The rest is private."),
    private: end("Keeping it private is your right. You can ask for help later.")
  });

  // ── Getting along with coworkers ──
  add("co-smalltalk", "coworkers", "Small talk", "warehouse", ["Drew", "Lee"], "Start of shift · Lee says hi.", {
    start: q(
      "Lee says, “Hi! How was your weekend?” What do you say?",
      ["“Good! I went to the movies. How was yours?”", "back", "Lee tells you about a soccer game."],
      ["Say nothing and walk away", "fix", "Lee looks confused."]
    ),
    back: q(
      "Lee talks about soccer for a while. It’s time to start work.",
      ["“That sounds fun. I’d better start my tasks.”", "end", "Lee says, “See you at lunch!”"],
      ["Keep talking for 20 minutes", "long", "Drew reminds you both to start working."]
    ),
    fix: q(
      "Lee looks confused. What now?",
      ["Go back and say “Sorry, hi! My weekend was good.”", "back", "Lee smiles and tells you about soccer."],
      ["Wave and smile", "wave", "Lee waves back."]
    ),
    end: end("Small talk is short: answer, ask back, then get to work."),
    long: end("Small talk should be short at work. You can talk more at lunch."),
    wave: end("A wave is friendly. Next time you can add a few words.")
  });
  add("co-lunch", "coworkers", "Where do I sit at lunch?", "cafe", ["Lee", "Riley"], "Break room · You have your lunch.", {
    start: q(
      "You have your lunch. Lee and Riley are at a table with an empty chair. What do you do?",
      ["Ask, “Can I sit here?”", "sit", "Lee says, “Sure!”"],
      ["Sit down without asking", "fix", "Riley says, “Oh, we were saving that for Dana.”"]
    ),
    sit: q(
      "Lee and Riley are talking about a TV show you don’t know.",
      ["Ask, “What’s it about?”", "join", "They tell you, and you all laugh."],
      ["Eat quietly and listen", "listen", "That’s okay too. You enjoy your lunch."]
    ),
    fix: q(
      "The seat was saved. What now?",
      ["Say “No problem” and find another seat", "another", "You sit at the next table."],
      ["Ask if I can bring a chair over", "sit", "Lee says, “Sure!”"]
    ),
    join: end("Asking a question is an easy way to join a conversation."),
    listen: end("Listening is a fine way to be part of the group."),
    another: end("Staying calm when a seat is taken keeps things friendly.")
  });
  add("co-microwave", "coworkers", "Waiting for the microwave", "cafe", ["Riley"], "Break room · Riley is using the microwave.", {
    start: q(
      "You want to heat your lunch. Riley is using the microwave. What do you do?",
      ["Wait my turn", "wait", "Riley finishes and says, “All yours.”"],
      ["Take Riley’s food out", "fix", "Riley says, “Hey! That was still heating.”"]
    ),
    wait: q(
      "Your soup splatters inside the microwave.",
      ["Wipe it clean", "clean", "The microwave is clean for the next person."],
      ["Leave it", "messy", "The next person finds a mess."]
    ),
    fix: q(
      "Riley is upset. What now?",
      ["Say sorry and put it back", "wait", "Riley says it’s okay."],
      ["Ask how long Riley needs", "minute", "Riley says, “One more minute.” You wait."]
    ),
    minute: end("Asking “How long do you need?” is a polite way to share."),
    clean: end("Waiting your turn and cleaning up after yourself makes shared spaces work."),
    messy: end("Shared spaces need everyone to clean up. Wipe up spills.")
  });
  add("co-feedback", "coworkers", "My supervisor gives me feedback", "warehouse", ["Drew"], "Stockroom · Drew checks your work.", {
    start: q(
      "Drew says, “The boxes need to face forward so people can read the labels.” What do you do?",
      ["Say “Okay, thanks” and fix them", "fix-boxes", "Drew says, “Nice work.”"],
      ["Say “I did it right!”", "fix", "Drew explains again."]
    ),
    "fix-boxes": q(
      "Drew says you are getting faster.",
      ["Say “Thank you!”", "thanks", "Drew smiles."],
      ["Ask what I can do even better", "better", "Drew says to check the top shelf too."]
    ),
    fix: q(
      "Drew explained again. What now?",
      ["Take a breath and fix the boxes", "fix-boxes", "Drew says, “Thanks.”"],
      ["Ask Drew to show me one", "shown", "Drew shows you, and you do the rest."]
    ),
    thanks: end("Feedback helps you learn. Saying thanks shows you heard it."),
    better: end("Asking how to do better shows you care about your job."),
    shown: end("Asking to see an example is a good way to take feedback.")
  });
  add("co-conflict", "coworkers", "A coworker takes my task", "warehouse", ["Lee", "Drew"], "Stockroom · Lee starts doing your task.", {
    start: q(
      "Drew gave you the job of labeling boxes. Now Lee is doing it. What do you do?",
      ["Ask Lee calmly, “Drew asked me to do labels. Can we check?”", "calm", "Lee says, “Oh! I thought it was mine.”"],
      ["Grab the labels from Lee", "fix", "Lee gets upset."]
    ),
    calm: q(
      "You and Lee both think it’s your job.",
      ["Ask Drew together", "drew", "Drew says you can split it."],
      ["Let Lee do it and find another task", "another", "Drew thanks you for being flexible."]
    ),
    fix: q(
      "Lee is upset. What now?",
      ["Say sorry and ask Drew to help", "drew", "Drew helps you both."],
      ["Take a short break to calm down", "cooled", "You come back calm and talk to Lee."]
    ),
    cooled: end("Taking a break before talking helps you say what you mean calmly."),
    drew: end("When two people disagree about a task, asking the supervisor is fair."),
    another: end("Being flexible helps a team. You can still tell Drew what happened.")
  });

  // ── Emergencies (practice only: never call 911 to test it) ──
  add("call-911", "emergency", "Practice a 911 call", "home", ["Jordan"], "Home · This is practice. Never call 911 to test it.", {
    start: q(
      "Your roommate Jordan fell and is not waking up. What do you do first?",
      ["Call 911", "dispatch", "A calm voice says, “911, what is your emergency?”"],
      ["Wait to see if Jordan wakes up", "fix", "Jordan still isn’t waking up. Waiting can be dangerous."]
    ),
    dispatch: q(
      "“911, what is your emergency?”",
      ["“My roommate fell and is not waking up.”", "address", "“What is the address of your emergency?”"],
      ["Hang up because I feel nervous", "hangup", "Hanging up delays help. If you hang up by mistake, call back."]
    ),
    address: q(
      "“What is the address of your emergency?”",
      ["Say my full address, then stay on the line", "stay", "“Help is on the way. Stay on the line with me.”"],
      ["Say “I don’t know”", "card", "Check the address card on your fridge or in your wallet."]
    ),
    fix: q(
      "Jordan still isn’t waking up. What now?",
      ["Call 911 now", "dispatch", "“911, what is your emergency?”"],
      ["Call my support person first", "support", "Your support person says, “Hang up and call 911 right now.”"]
    ),
    stay: end("You called, said what happened, gave your address and stayed on the line. That is exactly right."),
    hangup: end("Calling back right away is okay. Stay on the line until they say you can hang up."),
    card: end("Keep your address on a card by the phone and in your wallet. It helps in an emergency."),
    support: end("In an emergency, call 911 first. Call your support person after.")
  });
  add("fire-alarm", "emergency", "The fire alarm goes off", "office", ["Pat"], "Work · A loud alarm starts beeping and lights flash.", {
    start: q(
      "The fire alarm goes off at work. What do you do?",
      ["Stop working and walk to the nearest exit", "exit", "You walk out with your coworkers."],
      ["Finish my task first", "fix", "Pat says, “Leave now. Your task can wait.”"]
    ),
    exit: q(
      "The elevator is right there.",
      ["Take the stairs", "stairs", "You walk down the stairs and outside."],
      ["Take the elevator", "elevator", "Pat says, “Never use the elevator in a fire alarm.”"]
    ),
    fix: q(
      "Pat told you to leave now. What now?",
      ["Walk to the nearest exit", "exit", "You head to the exit."],
      ["Grab my bag and coat first", "bag", "Pat says, “Leave your things. Just go.”"]
    ),
    stairs: q(
      "You are outside. You remember your lunch is still inside.",
      ["Wait at the meeting spot until we are told it is safe", "meet", "Pat counts everyone. You are all safe."],
      ["Go back in to get it", "back", "Pat stops you. Nobody goes back in until it is safe."]
    ),
    elevator: end("In a fire alarm, always use the stairs. Elevators can stop working."),
    bag: end("Your things can be replaced. Leave right away."),
    meet: end("Going to the meeting spot lets your supervisor know everyone is safe."),
    back: end("Never go back inside until someone in charge says it is safe.")
  });
  add("lost-phone", "emergency", "I lost my phone", "street", ["Riley"], "Town square · You can’t find your phone.", {
    start: q(
      "You reach for your phone and it’s gone. What do you do?",
      ["Stay calm and think about where I last had it", "think", "You remember using it at the café."],
      ["Panic and run around", "fix", "You feel more upset and still can’t find it."]
    ),
    think: q(
      "You go back to the café.",
      ["Ask the staff if anyone found a phone", "found", "Riley at the counter says, “Is this yours?”"],
      ["Look under the table where I sat", "found", "You find it under the chair."]
    ),
    fix: q(
      "You feel upset. What now?",
      ["Take three slow breaths", "calm", "You feel calmer and remember you last used it at the café. You find it there."],
      ["Ask someone to call my phone", "ring", "You hear it ringing in your bag!"]
    ),
    calm: end("Slow breaths help you think clearly when something goes wrong."),
    found: end("Staying calm and retracing your steps helped you find your phone."),
    ring: end("Asking someone to call your phone is a smart way to find it. Keep a trusted number on a card in your wallet too.")
  });
  add("lost-place", "emergency", "I’m lost", "street", ["Casey"], "A new part of town · Nothing looks familiar.", {
    start: q(
      "You got off the bus and nothing looks familiar. You are lost. What do you do?",
      ["Stop, take a breath and look for a safe place", "safe", "You see a grocery store with people inside."],
      ["Keep walking in any direction", "fix", "Now you are even farther away."]
    ),
    safe: q(
      "You go into the grocery store.",
      ["Ask a worker for help", "worker", "Casey helps you find where you are on a map."],
      ["Call my support person", "call", "Your support person asks what store you are in and comes to get you."]
    ),
    fix: q(
      "You are farther away. What now?",
      ["Go into a store or library and ask a worker", "worker", "A worker helps you."],
      ["Ask a stranger to drive me home", "ride", "Getting in a car with a stranger is not safe."]
    ),
    worker: end("Workers in stores, libraries and banks are good people to ask when you are lost."),
    call: end("Calling your support person and telling them where you are gets you help."),
    ride: end("Never get in a car with a stranger. Go into a store and ask a worker or call your support person.")
  });
  add("storm", "emergency", "A storm warning", "home", ["Jordan"], "Home · Your phone buzzes: “Severe thunderstorm warning.”", {
    start: q(
      "A severe thunderstorm warning comes on your phone. You were about to walk to the store. What do you do?",
      ["Stay inside until the storm passes", "inside", "You hear thunder a few minutes later."],
      ["Go anyway. It’s not raining yet", "fix", "Lightning flashes as you walk out the door."]
    ),
    inside: q(
      "The lights flicker.",
      ["Get the flashlight and stay away from windows", "ready", "The power goes out, but you have light."],
      ["Light candles", "candles", "Jordan says flashlights are safer than candles."]
    ),
    fix: q(
      "Lightning flashes. What now?",
      ["Go back inside right away", "inside", "You are safe inside."],
      ["Stand under a tree", "tree", "Trees are dangerous in lightning. Go indoors."]
    ),
    ready: end("Staying inside, away from windows, with a flashlight ready is how you stay safe in a storm."),
    candles: end("Candles can start fires. A flashlight is safer when the power goes out."),
    tree: end("When thunder roars, go indoors. Trees and open fields are not safe.")
  });

  // ── Getting around ──
  add("bus-late", "travel", "The bus is late", "bus", ["Riley"], "Bus stop · Your bus was supposed to come 10 minutes ago.", {
    start: q(
      "Your bus is 10 minutes late. You start work soon. What do you do?",
      ["Check the bus app or sign for updates", "check", "It says the bus is coming in 5 minutes."],
      ["Walk away and go home", "fix", "Now you will miss work."]
    ),
    check: q(
      "You will be about 10 minutes late to work.",
      ["Call or text my supervisor", "tell", "Your supervisor says, “Thanks for letting me know.”"],
      ["Say nothing and hope it’s okay", "quiet", "Your supervisor was worried about you."]
    ),
    fix: q(
      "You will miss work. What now?",
      [
        "Go back to the stop and check the bus app",
        "recheck",
        "The bus is coming in 5 minutes. You text your supervisor that you will be a little late."
      ],
      ["Call my supervisor", "tell", "Your supervisor helps you plan."]
    ),
    recheck: end("Checking for updates before giving up can save your day. Let your supervisor know too."),
    tell: end("Telling your supervisor when you will be late is the respectful thing to do."),
    quiet: end("Next time, call or text your supervisor as soon as you know you will be late.")
  });
  add("rideshare", "travel", "Getting in a ride-share car", "street", ["Drew"], "Town square · You ordered a ride on an app.", {
    start: q(
      "A car pulls up. The driver says, “Ride for you?” What do you check first?",
      ["The license plate, car and driver’s name match the app", "match", "They all match."],
      ["Just get in", "fix", "You aren’t sure it is your car."]
    ),
    match: q(
      "Where do you sit?",
      ["In the back seat", "back", "You buckle up."],
      ["In the front seat next to the driver", "front", "The back seat gives you more space and is safer."]
    ),
    fix: q(
      "You aren’t sure this is your ride. What now?",
      ["Ask, “Who are you here to pick up?”", "match", "The driver says your name and the plate matches."],
      ["Get out and check the app", "checked", "You check: it does not match. You wait for your real ride."]
    ),
    checked: end("If the car, plate or name don’t match, don’t get in. Wait for your ride."),
    back: end(
      "Checking the plate, car and name, then sitting in back, is how to ride safely. You can share your trip with someone in the app."
    ),
    front: end("Sitting in the back seat is the safer choice in a ride-share.")
  });

  // ── Health self-advocacy ──
  add("telehealth", "health", "A video visit with my doctor", "home", ["Riley"], "Home · Your doctor visit is on video today.", {
    start: q(
      "Your video visit starts in 10 minutes. What do you do to get ready?",
      ["Charge my device and find a quiet, private spot", "ready", "You sit in your room with the door closed."],
      ["Join from the noisy kitchen", "fix", "Your roommate is talking loudly."]
    ),
    ready: q(
      "The doctor asks, “How have you been feeling?”",
      ["Read the questions I wrote down before", "list", "The doctor answers each one."],
      ["Say “Fine” even though my knee hurts", "hide", "The doctor can’t help with something she doesn’t know."]
    ),
    fix: q(
      "It is too loud. What now?",
      ["Move to a quiet room", "ready", "Now the doctor can hear you."],
      ["Ask my roommate to be quiet for a bit", "quiet", "Your roommate says, “Sure,” and the visit goes well."]
    ),
    quiet: end("Asking for quiet so you can talk to your doctor is reasonable."),
    list: end("Writing your questions down before a visit helps you remember everything."),
    hide: end("Tell your doctor what is really going on. That is how they can help.")
  });
  add("refill", "health", "Refill my medicine", "home", ["Pat"], "Home · You have 3 pills left.", {
    start: q(
      "You only have 3 days of medicine left. What do you do?",
      ["Call the pharmacy to ask for a refill", "call", "The pharmacy asks for the refill number on your label."],
      ["Wait until it runs out", "fix", "You run out on Sunday."]
    ),
    call: q(
      "The pharmacy says there are no refills left.",
      [
        "Ask the pharmacy to contact my doctor",
        "request",
        "The pharmacy sends a request to your doctor. Your medicine is ready in two days."
      ],
      ["Call my doctor’s office", "doctor", "The doctor’s office sends a new prescription."]
    ),
    request: end("Pharmacies can ask your doctor for a new prescription. Ask early so you don’t run out."),
    fix: q(
      "You ran out. What now?",
      ["Call the pharmacy right away", "call", "The pharmacy helps you."],
      ["Tell my support person", "support", "Your support person helps you call."]
    ),
    doctor: end("Calling a few days early gives everyone time to get your medicine ready."),
    support: end("Asking for help is okay. Next time, call when you have about a week left.")
  });
  add("dentist", "health", "At the dentist", "clinic", ["Riley"], "Dentist office · You are in the dentist’s chair.", {
    start: q(
      "The dentist says, “Raise your hand if anything hurts.” Something starts to hurt. What do you do?",
      ["Raise my hand", "hand", "The dentist stops and asks what’s wrong."],
      ["Hold still and say nothing", "fix", "It keeps hurting."]
    ),
    hand: q(
      "The dentist asks what is wrong.",
      ["Say “That spot hurts”", "spot", "The dentist is more gentle there."],
      ["Ask for a short break", "pause", "The dentist says, “Sure, take a minute.”"]
    ),
    fix: q(
      "It still hurts. What now?",
      ["Raise my hand", "hand", "The dentist stops."],
      ["Make a sound to get their attention", "sound", "The dentist stops and asks what’s wrong. You point to the spot."]
    ),
    sound: end("Any clear signal works. Agree on one with the dentist before they start."),
    spot: end("Telling the dentist when something hurts helps them be gentle."),
    pause: end("You can always ask for a break. Agree on a signal before they start.")
  });
  add("show-pain", "health", "Show where it hurts", "clinic", ["Riley", "Lee"], "Clinic · The nurse asks about your pain.", {
    start: q(
      "The nurse asks, “Where does it hurt?” It’s hard to explain. What do you do?",
      ["Point to the spot or use the body picture in My tools", "point", "The nurse says, “Your stomach. Thank you.”"],
      ["Say “Everywhere”", "fix", "The nurse isn’t sure how to help."]
    ),
    point: q(
      "The nurse asks, “How bad is it, from 1 to 10?”",
      ["Pick a number or say “a little” or “a lot”", "number", "The nurse writes it down."],
      ["Say “It feels sharp”", "feel", "The nurse writes down “sharp pain.”"]
    ),
    fix: q(
      "The nurse isn’t sure how to help. What now?",
      ["Point to where it hurts most", "point", "The nurse understands."],
      ["Show the pain message from My tools", "message", "The nurse reads “My stomach feels sharp. A lot.” and understands."]
    ),
    message: end("My tools can make a pain message for you to show. Try it under My tools, then Pain."),
    number: end("Saying where it hurts and how much helps the nurse help you."),
    feel: end("Words like sharp, dull or burning help the nurse understand your pain.")
  });

  // ── Friends and dating ──
  add("new-friend", "friends", "Making a new friend", "cafe", ["Lee"], "Café · You often see Lee at the art class.", {
    start: q(
      "You like talking with Lee at art class. How could you become friends?",
      ["Invite Lee to get coffee after class", "invite", "Lee says, “Sure, I’d like that!”"],
      ["Call Lee ten times tonight", "fix", "Lee doesn’t answer. That is too many calls."]
    ),
    invite: q(
      "At coffee, you want to get to know Lee.",
      ["Ask what Lee likes to do", "ask", "Lee likes music and board games, like you."],
      ["Talk only about myself", "self", "Lee gets quiet."]
    ),
    fix: q(
      "Lee didn’t answer. What now?",
      ["Wait and say hi at the next class", "invite", "Lee says hi. You ask about getting coffee."],
      ["Send one friendly message and wait", "wait", "Lee writes back the next day: “Want to get coffee after class?”"]
    ),
    wait: end("One message and some patience is friendly. People are busy and answer when they can."),
    ask: end("Asking questions and sharing turns is how friendships grow."),
    self: end("Friendship goes both ways. Ask questions too.")
  });
  add("ask-out", "friends", "Asking someone out", "cafe", ["Dana"], "Café · You like Dana and want to ask her on a date.", {
    start: q(
      "You want to ask Dana on a date. What do you say?",
      ["“Would you like to see a movie with me on Saturday?”", "asked", "Dana says, “Thank you for asking, but no.”"],
      ["Ask in front of a big group", "fix", "Dana looks embarrassed."]
    ),
    asked: q(
      "Dana said no. What do you do?",
      ["Say “Okay, thanks for telling me” and stay friendly", "respect", "Dana smiles. You are still friends."],
      ["Keep asking every day", "pressure", "Dana starts avoiding you."]
    ),
    fix: q(
      "Dana looks embarrassed. What now?",
      ["Say sorry and ask her later, in private", "asked", "Dana says, “Thank you for asking, but no.”"],
      ["Drop it and say hi like normal", "normal", "Things feel normal again. You are still friends."]
    ),
    normal: end("Asking in private is kinder. Staying friendly keeps the friendship."),
    respect: end("When someone says no, accept it and be kind. No means no."),
    pressure: end("Asking again and again makes people uncomfortable. Accept a no the first time.")
  });
  add("first-date", "friends", "A first date", "cafe", ["Lee"], "You are meeting someone from a dating app for the first time.", {
    start: q(
      "You are meeting someone from a dating app for the first time. Where do you meet?",
      ["A busy café or public place", "public", "You pick a café downtown."],
      ["Their home", "fix", "Meeting at a stranger’s home is not safe the first time."]
    ),
    public: q(
      "Before you go, what else do you do?",
      ["Tell a trusted person where I’ll be and when I’ll be home", "told", "Your friend says, “Text me when you’re home.”"],
      ["Plan my own ride there and back", "ride", "You plan to take the bus home."]
    ),
    fix: q(
      "Meeting at their home isn’t safe. What now?",
      ["Suggest a café instead", "public", "They agree to meet at a café."],
      ["Cancel the date", "cancel", "That’s okay. Your safety comes first."]
    ),
    told: end("Telling someone your plans keeps you safe when meeting someone new."),
    ride: end("Having your own way home means you can leave whenever you want."),
    cancel: end("It is always okay to cancel if something doesn’t feel right.")
  });
  add("friend-upset", "friends", "A friend is upset with me", "street", ["Riley"], "Town square · Riley seems upset with you.", {
    start: q(
      "Riley says, “You forgot to meet me yesterday.” What do you do?",
      ["Say sorry and listen", "listen", "Riley says, “I waited for an hour.”"],
      ["Say “It’s not a big deal”", "fix", "Riley looks more upset."]
    ),
    listen: q(
      "Riley still looks sad.",
      ["Ask, “Can we plan another time?”", "plan", "Riley says, “Okay. How about Friday?”"],
      ["Explain what happened", "explain", "Riley says, “Thanks for telling me.”"]
    ),
    fix: q(
      "Riley is more upset. What now?",
      ["Say sorry for hurting Riley’s feelings", "listen", "Riley says, “Thank you.”"],
      ["Give Riley some space and say sorry later", "space", "Later, you apologize and Riley forgives you."]
    ),
    plan: end("Saying sorry, listening and making a plan helps fix a friendship."),
    explain: end("Explaining after you apologize helps your friend understand."),
    space: end("Sometimes a little space helps. Saying sorry later still matters.")
  });

  // ── Online safety (Staying safe with people) ──
  add("posting", "people", "Posting online", "home", ["Jordan"], "Home · You want to post a photo online.", {
    start: q(
      "You want to post a photo of your new apartment. The street sign shows in the picture. What do you do?",
      ["Pick a photo that doesn’t show my address", "safe", "You post a photo of your plant instead."],
      ["Post it with “Home alone all weekend!”", "fix", "Strangers can see where you live and that you are alone."]
    ),
    safe: q(
      "A stranger comments, “Where do you live?”",
      ["Don’t answer and block them", "block", "They can’t contact you anymore."],
      ["Tell a trusted person", "told", "Your support person helps you change your privacy settings."]
    ),
    fix: q(
      "Strangers can see where you live. What now?",
      ["Delete the post", "safe", "The post is gone."],
      ["Ask my support person for help", "help", "Your support person helps you delete it and set your account to private."]
    ),
    help: end("A private account means only people you choose can see your posts."),
    block: end("You never have to answer strangers online. Blocking is a good tool."),
    told: end("Asking a trusted person for help with privacy settings keeps you safer online.")
  });
  add(
    "online-friend",
    "people",
    "An online friend asks for money",
    "home",
    ["Jordan"],
    "Home · You have been chatting with someone online for a month.",
    {
      start: q(
        "Your online friend says, “I need $200 for an emergency. Can you send a gift card?” What do you do?",
        ["Say no and tell someone I trust", "no", "Your support person says this is a common scam."],
        ["Send the gift card", "fix", "Now your money is gone. They ask for more."]
      ),
      no: q(
        "They say, “If you were my real friend, you would help.”",
        ["Stop chatting and block them", "block", "They can’t message you anymore."],
        ["Ask to meet in person first", "meet", "They make excuses. Scammers often won’t meet."]
      ),
      fix: q(
        "Your money is gone. What now?",
        ["Tell my support person and stop sending money", "told", "Your support person helps you report it."],
        ["Send more so they will pay me back", "more", "They won’t pay it back. Stop sending money."]
      ),
      block: end("Real friends don’t pressure you for money or gift cards. Block and tell someone."),
      meet: end("Someone who always has excuses not to meet, but asks for money, is likely a scammer."),
      told: end("It is not your fault. Telling someone right away helps stop it."),
      more: end("Never send more money to get money back. Tell someone you trust.")
    }
  );

  // Phase 4: more of the town. Four stories for each new place (five at the gym). Each has a good
  // step, a repair route and a supported ending.
  groups.push(
    ["pharmacy", "Pharmacy", "Picking up medicine, asking the pharmacist and waiting your turn."],
    ["salon", "Hair salon and barber", "Saying what you want, small talk, and paying with a tip."],
    ["gym", "Gym", "Signing in, using machines, sharing and keeping things clean."],
    ["postoffice", "Post office", "Mailing packages, stamps, pickups and suspicious mail."],
    ["restaurant", "Restaurant", "Getting seated, ordering, fixing a wrong order and paying with a tip."],
    ["theater", "Movie theater", "Tickets, seats, snacks and movie manners."],
    ["communitycenter", "Community center", "Clubs, sign-up sheets, classes and meeting people safely."],
    ["apartmentoffice", "Apartment office", "Rent, repairs, notices and your rights as a renter."],
    ["idoffice", "ID office", "Taking a number, forms, photos and missing papers."],
    [
      "urgentcare",
      "Urgent care",
      "Checking in, saying what's wrong, waiting and care instructions. Practice only: for a real emergency, call 911."
    ]
  );

  add("rx-pickup", "pharmacy", "Pick up a prescription", "pharmacy", ["Priya"], "Pharmacy · Pick up counter · Bring your ID.", {
    start: q(
      "You're at the pick-up counter. Priya asks, “What's your date of birth?”",
      ["Say my date of birth", "check", "Priya finds your medicine on the shelf."],
      ["Say “Why do you need that?”", "why", "Priya says it makes sure the medicine is yours."]
    ),
    check: q(
      "Priya asks if you have any questions about the medicine.",
      ["Ask when to take it", "when", "Priya shows you the label: once a day with food."],
      ["Say no thanks", "nothanks", "Priya says you can call if a question comes up later."]
    ),
    why: q(
      "Now you understand why she asks.",
      ["Say my date of birth", "understood", "Priya finds your medicine."],
      ["Show my ID instead", "id", "Priya checks your ID and finds your medicine."]
    ),
    when: end("You know when to take it. The label says the same thing."),
    nothanks: end("You have your medicine and the pharmacy's phone number on the bag."),
    understood: end("Your date of birth keeps your medicine safe. You got it."),
    id: end("Your ID works too. You have your medicine.")
  });
  add(
    "rx-question",
    "pharmacy",
    "Ask the pharmacist a question",
    "pharmacy",
    ["Priya"],
    "Pharmacy · Ask a pharmacist · Questions are free.",
    {
      start: q(
        "You're not sure if you can take your new medicine with your vitamins.",
        ["Ask Priya at the counter", "ask", "Priya says, “Good question. Let me check.”"],
        ["Guess and take them together", "guess", "You feel unsure all afternoon."]
      ),
      ask: q(
        "Priya says to take them at different times of day.",
        ["Ask her to write it down", "write", "Priya writes it on a sticky note."],
        ["Say it back to check", "repeat", "“Vitamins in the morning, medicine at night?” “Exactly.”"]
      ),
      guess: q(
        "You decide to call the pharmacy.",
        ["Call and ask", "call", "The pharmacist answers your question."],
        ["Ask your support person to call with you", "support", "Together you get the answer."]
      ),
      write: end("You put the note on your fridge."),
      repeat: end("Saying it back helped you remember."),
      call: end("It's never too late to ask. Now you know."),
      support: end("Asking for help to call is a good plan.")
    }
  );
  add(
    "rx-not-ready",
    "pharmacy",
    "My prescription isn't ready",
    "pharmacy",
    ["Priya", "Kwame"],
    "Pharmacy · Ready in 30 minutes · Text alerts available.",
    {
      start: q(
        "Priya says your prescription won't be ready for 30 minutes.",
        ["Ask, “Should I wait or come back?”", "plan", "Priya says you can wait or come back after 4."],
        ["Say “But I need it now!” loudly", "loud", "People look over. Priya stays calm."]
      ),
      plan: q(
        "What do you do?",
        ["Wait in the chairs", "wait", "You read a magazine while you wait."],
        ["Sign up for a text when it's ready", "text", "Priya adds your phone number."]
      ),
      loud: q(
        "You take a breath.",
        ["Say sorry and ask how long", "sorry", "Priya says, “That's okay. About 30 minutes.”"],
        ["Walk out", "leave", "You don't have your medicine yet."]
      ),
      wait: end("Kwame calls your name. Your medicine is ready."),
      text: end("Your phone buzzes at 4:10. You pick it up."),
      sorry: end("Saying sorry helped. You wait and get your medicine."),
      leave: end("Later you call the pharmacy, and they hold it for you.")
    }
  );
  add("rx-line", "pharmacy", "The line is long", "pharmacy", ["Kwame", "Nia"], "Pharmacy · Line starts here · Please wait your turn.", {
    start: q(
      "The pharmacy line is long. You're in a hurry.",
      ["Wait my turn", "turn", "The line moves slowly, but it moves."],
      ["Go to the front", "front", "Nia says, “Excuse me, the line is back there.”"]
    ),
    turn: q(
      "Someone cuts in front of you.",
      ["Say kindly, “The line starts back here”", "kind", "They say sorry and move back."],
      ["Let it go", "let", "You wait one more minute."]
    ),
    front: q(
      "Everyone is looking at you.",
      ["Say sorry and go to the back", "back", "Nia smiles. “No problem.”"],
      ["Ask Kwame if there's a faster way", "faster", "Kwame says the drive-up window is open."]
    ),
    kind: end("Speaking up kindly worked."),
    let: end("You let it go and still got your turn soon."),
    back: end("You wait your turn. It's fair to everyone."),
    faster: end("You use the drive-up window next time you're in a hurry.")
  });

  add("salon-what", "salon", "Say what I want", "salon", ["Andre"], "Hair salon · Walk-ins welcome · Haircut $20.", {
    start: q(
      "Andre asks, “What are we doing today?”",
      ["Say “Just a trim, about an inch”", "clear", "Andre nods. “Got it.”"],
      ["Say “Whatever you think”", "whatever", "Andre starts cutting. It's shorter than you wanted."]
    ),
    clear: q(
      "Andre asks if you want the sides shorter too.",
      ["Show him a photo on my phone", "photo", "“Oh, like this. Easy,” Andre says."],
      ["Say “Leave the sides”", "sides", "Andre only trims the top."]
    ),
    whatever: q(
      "You see it getting short.",
      ["Say “Please stop, that's short enough”", "stop", "Andre stops right away."],
      ["Say nothing", "quiet", "It ends up very short."]
    ),
    photo: end("A photo makes it easy to get the haircut you want."),
    sides: end("You got exactly the haircut you asked for."),
    stop: end("Speaking up in time kept the length you wanted."),
    quiet: end("It will grow back. Next time, you'll say what you want first.")
  });
  add("salon-talk", "salon", "Small talk in the chair", "salon", ["Mei"], "Hair salon · Mei is cutting your hair.", {
    start: q(
      "Mei asks, “Any plans this weekend?”",
      ["Tell her about your plans", "plans", "Mei says, “That sounds fun.”"],
      ["Say “I'd rather just relax”", "relax", "Mei smiles and works quietly."]
    ),
    plans: q(
      "Mei tells you about her dog.",
      ["Ask the dog's name", "dog", "“Biscuit,” she laughs."],
      ["Nod and listen", "listen", "Mei keeps talking while she cuts."]
    ),
    relax: q(
      "Mei turns the music up a little.",
      ["Close my eyes and relax", "eyes", "The haircut feels calm."],
      ["Ask about the music", "music", "Mei says it's her favorite band."]
    ),
    dog: end("Asking a question back keeps a chat going."),
    listen: end("Listening is part of small talk too."),
    eyes: end("It's okay to want quiet. Mei was happy to work quietly."),
    music: end("A short chat about music. Nice.")
  });
  add("salon-dislike", "salon", "I don't like how it looks", "salon", ["Andre"], "Hair salon · Andre finished your cut.", {
    start: q(
      "Andre shows you the mirror. One side looks longer than the other.",
      ["Say kindly, “Could you even out the left side?”", "kind", "Andre fixes it right away."],
      ["Say “This is terrible!”", "harsh", "Andre looks hurt."]
    ),
    kind: q(
      "Now it looks even.",
      ["Say thank you", "thanks", "Andre says, “Thanks for telling me.”"],
      ["Ask for a little more off the top", "more", "Andre takes a little more off."]
    ),
    harsh: q(
      "You take a breath.",
      ["Say sorry and explain what's wrong", "explain", "Andre says, “Okay, I can fix that.”"],
      ["Leave without saying anything", "leave", "You go home unhappy."]
    ),
    thanks: end("Kind words got you the haircut you wanted."),
    more: end("You asked for what you wanted and got it."),
    explain: end("Saying sorry and explaining fixed it."),
    leave: end("You call the salon later, and they offer a free fix.")
  });
  add("salon-pay", "salon", "Pay and tip", "salon", ["Andre"], "Hair salon · Haircut $20 · Tips are welcome.", {
    start: q(
      "The haircut is $20. You'd like to leave a tip.",
      ["Pay $20 and tip $4", "tip", "Andre says, “Thank you!”"],
      ["Pay $20 and ask how tipping works", "ask", "Andre says most people tip about 15 to 20 percent."]
    ),
    tip: q(
      "Andre hands you a card for your next visit.",
      ["Book a time now", "book", "You book a time in six weeks."],
      ["Say I'll call later", "later", "You put the card in your wallet."]
    ),
    ask: q("For $20, that's about $3 or $4.", ["Tip $3", "three", "Andre says thanks."], ["Tip $4", "four", "Andre says thanks."]),
    book: end("Your next haircut is booked."),
    later: end("You have the card to call when you're ready."),
    three: end("You tipped about 15 percent. Nice."),
    four: end("You tipped about 20 percent. Nice.")
  });

  add("gym-desk", "gym", "Sign in at the desk", "gym", ["Lena"], "Gym · Front desk · Members scan their card.", {
    start: q(
      "You arrive at the gym. Lena is at the front desk.",
      ["Scan my card and say hi", "scan", "The screen says “Welcome!”"],
      ["Walk past the desk", "past", "Lena calls, “Excuse me, please sign in.”"]
    ),
    scan: q(
      "Lena asks if you need a towel.",
      ["Say yes, please", "towel", "Lena hands you a towel."],
      ["Say no thanks, I brought one", "own", "Lena says, “Have a good workout.”"]
    ),
    past: q(
      "You come back to the desk.",
      ["Say sorry and scan my card", "sorry", "Lena says, “No problem.”"],
      ["Say I forgot my card", "forgot", "Lena looks you up by name."]
    ),
    towel: end("You're signed in and ready."),
    own: end("Signed in. Time to warm up."),
    sorry: end("Everyone signs in. Now you know."),
    forgot: end("Lena signs you in. You put your card back in your bag.")
  });
  add("gym-machine", "gym", "How does this machine work?", "gym", ["Omar"], "Gym · Ask staff for help with any machine.", {
    start: q(
      "You want to use a rowing machine, but you don't know how.",
      ["Ask Omar, who works here", "ask", "Omar shows you how to set the feet straps."],
      ["Try it anyway", "try", "The seat slides too fast and you almost fall."]
    ),
    ask: q(
      "Omar asks how hard you want it.",
      ["Start easy", "easy", "Omar sets it to level 2."],
      ["Ask him to watch me try", "watch", "Omar watches and gives you one tip."]
    ),
    try: q(
      "You stop the machine.",
      ["Ask Omar for help now", "late", "Omar shows you the right way."],
      ["Pick a different machine", "other", "You try the bike instead."]
    ),
    easy: end("You row for 10 minutes. It feels good."),
    watch: end("One tip made it much easier."),
    late: end("Asking after a mistake is still smart."),
    other: end("The bike is easy to use. You'll ask about the rower next time.")
  });
  add("gym-share", "gym", "Someone is on the machine I want", "gym", ["Kwame"], "Gym · Please share equipment.", {
    start: q(
      "Kwame is using the treadmill you want.",
      ["Ask, “How much longer?”", "ask", "“About ten minutes,” Kwame says."],
      ["Stand right next to him and stare", "stare", "Kwame looks uncomfortable."]
    ),
    ask: q(
      "Ten minutes is a while.",
      ["Use the bike while I wait", "bike", "You warm up on the bike."],
      ["Say “Can I have it after you?”", "after", "Kwame says, “Sure, it's yours next.”"]
    ),
    stare: q(
      "Kwame asks, “Can I help you?”",
      ["Say sorry and ask how long", "sorry", "Kwame says, “About ten minutes.”"],
      ["Walk away", "walk", "You find another treadmill across the room."]
    ),
    bike: end("The wait went fast. Then you used the treadmill."),
    after: end("Asking to go next is a fair way to share."),
    sorry: end("Saying sorry and asking worked."),
    walk: end("There was another treadmill free.")
  });
  add("gym-wipe", "gym", "Wipe down the equipment", "gym", ["Lena"], "Gym · Please wipe equipment after use.", {
    start: q(
      "You finished on the weight bench. It's sweaty.",
      ["Spray and wipe it down", "wipe", "The bench is clean for the next person."],
      ["Leave it", "leave", "Lena asks, “Could you wipe that down, please?”"]
    ),
    wipe: q(
      "The spray bottle is empty.",
      ["Tell Lena it's empty", "tell", "Lena refills it."],
      ["Use a wipe from the dispenser", "dispenser", "That works too."]
    ),
    leave: q(
      "Lena points to the spray station.",
      ["Go back and wipe it", "back", "Lena says thanks."],
      ["Say I didn't know", "know", "Lena shows you where the spray is."]
    ),
    tell: end("Telling staff helps everyone."),
    dispenser: end("Clean bench, happy gym."),
    back: end("Now you know: wipe it when you're done."),
    know: end("Now you know where the spray is.")
  });
  add("gym-locker", "gym", "Privacy in the locker room", "gym", ["Omar"], "Gym · Locker room · No phones or photos.", {
    start: q(
      "In the locker room, someone is changing near your locker.",
      ["Look away and give them space", "space", "You keep your eyes on your own locker."],
      ["Watch them", "watch", "They look uncomfortable and turn away."]
    ),
    space: q(
      "You want to change too.",
      ["Use a changing stall", "stall", "The stall has a curtain."],
      ["Change quickly at my locker", "quick", "You change and pack up."]
    ),
    watch: q(
      "Omar, who works here, reminds everyone about privacy.",
      ["Look away and say sorry", "sorry", "The person nods."],
      ["Ask Omar where the stalls are", "stalls", "Omar points to the changing stalls."]
    ),
    stall: end("Everyone gets privacy. Good choice."),
    quick: end("You respected their space and changed quickly."),
    sorry: end("Saying sorry and giving space is the right fix."),
    stalls: end("The stalls give you and others privacy.")
  });

  add("post-package", "postoffice", "Mail a package", "postoffice", ["Ray"], "Post office · Take a number · Packages at window 2.", {
    start: q(
      "You want to mail a box to your sister.",
      ["Take a number and wait", "number", "Your number is 42."],
      ["Go straight to the window", "window", "Ray says, “Please take a number first.”"]
    ),
    number: q(
      "Ray weighs the box and asks if it's going fast or regular.",
      ["Ask what each costs", "cost", "Fast is $12, regular is $8."],
      ["Say regular", "regular", "Ray prints a label."]
    ),
    window: q(
      "You go back and take a number.",
      ["Wait my turn", "wait", "Your number is called soon."],
      ["Ask if I can use the self-service kiosk", "kiosk", "Ray shows you the kiosk."]
    ),
    cost: end("You pick regular. Ray gives you a tracking number."),
    regular: end("Your package is on its way."),
    wait: end("Waiting your turn worked fine."),
    kiosk: end("The kiosk prints your label. Package mailed.")
  });
  add("post-stamps", "postoffice", "Buy stamps", "postoffice", ["Ray"], "Post office · Stamps sold at any window.", {
    start: q(
      "You need stamps for birthday cards.",
      ["Ask for a book of stamps", "book", "Ray says a book of 20 costs about $14."],
      ["Ask for one stamp", "one", "Ray sells you one stamp."]
    ),
    book: q(
      "You only have $10.",
      ["Ask if there's a smaller pack", "small", "Ray says you can buy just the stamps you need."],
      ["Pay with my card", "card", "The card works."]
    ),
    one: q(
      "You have three cards to mail.",
      ["Ask for two more", "more", "Ray adds two more stamps."],
      ["Come back later", "later", "You mail one card today."]
    ),
    small: end("You buy three stamps. Your cards go out today."),
    card: end("You have a book of stamps for the whole year."),
    more: end("All three cards are mailed."),
    later: end("You'll get the other stamps next time.")
  });
  add("post-pickup", "postoffice", "Pick up a package", "postoffice", ["Nia"], "Delivery slip · We missed you · Pick up at the counter.", {
    start: q(
      "You found a slip on your door. A package is waiting at the post office.",
      ["Bring the slip and my ID", "bring", "Nia checks your slip and ID."],
      ["Go without the slip", "noslip", "Nia asks for the slip."]
    ),
    bring: q(
      "Nia brings out a big box.",
      ["Ask for help carrying it", "help", "Nia gives you a little cart to borrow."],
      ["Carry it myself", "carry", "It's heavy, but you manage."]
    ),
    noslip: q(
      "You don't have it.",
      ["Show my ID and ask if that works", "id", "Nia looks it up by your address."],
      ["Go home and get the slip", "home", "You come back with it."]
    ),
    help: end("Asking for help made it easy."),
    carry: end("You got your package home."),
    id: end("Your ID was enough this time. Next time, bring the slip too."),
    home: end("You got your package with the slip.")
  });
  add(
    "post-suspicious",
    "postoffice",
    "Mail that looks strange",
    "postoffice",
    ["Ray"],
    "Mail safety · If mail looks strange, don't open it.",
    {
      start: q(
        "A package came with no return address. It's leaking powder.",
        ["Don't open it, and tell someone", "tell", "You leave it alone and step away."],
        ["Open it to see what it is", "open", "Powder spills on the table."]
      ),
      tell: q(
        "Who do you tell?",
        ["My building manager", "manager", "They call the right people."],
        ["Call the post office", "post", "Ray tells you what to do next."]
      ),
      open: q(
        "You stop.",
        ["Wash my hands and tell someone", "wash", "You wash your hands and tell your support person."],
        ["Clean it up myself", "clean", "You should not touch it. Tell someone instead."]
      ),
      manager: end("Leaving it alone and telling someone was the safe thing to do."),
      post: end("Ray thanks you for not opening it."),
      wash: end("Washing up and telling someone was the right fix."),
      clean: end("Next time, don't touch it. Wash your hands and tell someone.")
    }
  );

  add("rest-seat", "restaurant", "Get seated", "restaurant", ["Sofia"], "Restaurant · Please wait to be seated.", {
    start: q(
      "The sign says “Please wait to be seated.” Sofia is at the host stand.",
      ["Wait for Sofia", "wait", "Sofia asks, “How many?”"],
      ["Sit at any open table", "sit", "Sofia says that table is reserved."]
    ),
    wait: q(
      "Sofia says it's a 20-minute wait.",
      ["Put my name on the list", "list", "Sofia writes your name down."],
      ["Ask if there's a seat at the counter", "counter", "There's one seat open at the counter."]
    ),
    sit: q(
      "You stand up.",
      ["Say sorry and go to the host stand", "sorry", "Sofia says, “No problem, how many?”"],
      ["Ask Sofia where to sit", "ask", "Sofia shows you a booth."]
    ),
    list: end("Your name is called. You get a booth."),
    counter: end("You eat at the counter. No wait."),
    sorry: end("Now you know to wait to be seated."),
    ask: end("Asking was easy. You have a booth.")
  });
  add("rest-order", "restaurant", "Order with an allergy", "restaurant", ["Sam"], "Restaurant · Tell your server about allergies.", {
    start: q(
      "You're allergic to peanuts. Sam, your server, is ready to take your order.",
      ["Tell Sam about my allergy first", "tell", "Sam says, “Thanks for telling me. I'll check with the kitchen.”"],
      ["Just order and hope", "hope", "Sam writes your order down."]
    ),
    tell: q(
      "Sam says the chicken sandwich is peanut-free.",
      ["Order the chicken sandwich", "order", "Sam writes “peanut allergy” on the ticket."],
      ["Ask what else is safe", "else", "Sam lists three safe meals."]
    ),
    hope: q(
      "Your food comes. It has a sauce you don't know.",
      ["Ask Sam if it has peanuts", "check", "Sam checks. It does. He brings you something safe."],
      ["Eat it anyway", "eat", "Never eat food you're not sure about when you have an allergy."]
    ),
    order: end("Your meal is safe and tasty."),
    else: end("You picked a safe meal you like."),
    check: end("Checking first kept you safe."),
    eat: end("Next time, tell your server about your allergy before you order.")
  });
  add("rest-wrong", "restaurant", "My order is wrong", "restaurant", ["Sam"], "Restaurant · Your server is Sam.", {
    start: q(
      "You ordered a burger with no onions. It has onions.",
      ["Tell Sam kindly", "kind", "Sam says, “Sorry about that! I'll fix it.”"],
      ["Get angry", "angry", "Sam looks upset."]
    ),
    kind: q(
      "Sam asks if you want a new one or to take the onions off.",
      ["Ask for a new one", "new", "Sam brings a new burger."],
      ["Take the onions off myself", "off", "You're happy with that."]
    ),
    angry: q(
      "You take a breath.",
      ["Say sorry and explain", "explain", "Sam says, “No problem. I'll fix it.”"],
      ["Eat it without saying anything", "quiet", "You don't enjoy it much."]
    ),
    new: end("Your new burger is just right."),
    off: end("Simple fix. You enjoy your meal."),
    explain: end("Explaining calmly got it fixed."),
    quiet: end("Next time, you'll tell your server kindly.")
  });
  add(
    "rest-bill",
    "restaurant",
    "Split the bill and tip",
    "restaurant",
    ["Sam", "Nia"],
    "Restaurant · Bill $30 for two · Tip about 15 to 20 percent.",
    {
      start: q(
        "You and Nia had dinner. The bill is $30.",
        ["Ask Sam to split it in two", "split", "Sam brings two bills for $15 each."],
        ["Pay the whole bill", "whole", "Nia says, “Let me pay you back.”"]
      ),
      split: q(
        "Your bill is $15. What tip do you leave?",
        ["$3", "three", "That's 20 percent. Sam says thanks."],
        ["Nothing", "none", "Servers count on tips. About 15 to 20 percent is usual."]
      ),
      whole: q(
        "Nia gives you $15. How much tip on $30?",
        ["$5 or $6", "fair", "That's about 15 to 20 percent."],
        ["$1", "one", "That's very low. About $5 or $6 is usual for $30."]
      ),
      three: end("You paid your share and tipped well."),
      none: end("Next time, add about 15 to 20 percent for the tip."),
      fair: end("You and Nia split the bill fairly, with a good tip."),
      one: end("Now you know a usual tip for $30 is about $5 or $6.")
    }
  );

  add("movie-tickets", "theater", "Buy tickets and find my seat", "theater", ["Lena"], "Movie theater · 7:00 show · Seat F8.", {
    start: q(
      "You want to see the 7:00 movie. Lena is selling tickets.",
      ["Ask for one ticket to the 7:00 show", "buy", "Lena gives you a ticket for seat F8."],
      ["Walk into the theater", "walk", "A worker asks to see your ticket."]
    ),
    buy: q(
      "Inside it's dark. You need to find row F.",
      ["Look at the letters on the seat ends", "letters", "Row F is halfway down."],
      ["Ask an usher", "usher", "The usher shines a light on row F."]
    ),
    walk: q(
      "You don't have a ticket.",
      ["Go back and buy one", "back", "Lena sells you a ticket."],
      ["Say I'll pay later", "later", "The worker says you need a ticket first."]
    ),
    letters: end("You find seat F8 and sit down."),
    usher: end("Asking for help in the dark is smart."),
    back: end("Ticket in hand. You find your seat."),
    later: end("You buy a ticket and come back. You just make it.")
  });
  add("movie-quiet", "theater", "Quiet during the movie", "theater", ["Omar"], "Movie theater · Please silence your phone.", {
    start: q(
      "The movie starts. Your phone buzzes.",
      ["Turn it to silent", "silent", "No more buzzing."],
      ["Answer it", "answer", "People nearby say “Shh!”"]
    ),
    silent: q(
      "You want to tell your friend about a funny part.",
      ["Whisper very quietly", "whisper", "Your friend smiles."],
      ["Wait until after the movie", "wait", "You laugh about it after."]
    ),
    answer: q(
      "You still need to talk to the caller.",
      ["Step out to the hallway", "hall", "You call them back in the hallway."],
      ["Text them instead with the screen dim", "text", "You send a quick text and put the phone away."]
    ),
    whisper: end("A quiet whisper is okay. Big talking can wait."),
    wait: end("Saving it for later kept the theater quiet."),
    hall: end("Stepping out is the polite way to take a call."),
    text: end("Quick and quiet. Then the phone goes away.")
  });
  add("movie-loud", "theater", "Someone is talking loudly", "theater", ["Kwame"], "Movie theater · Staff can help with problems.", {
    start: q(
      "Kwame, behind you, keeps talking loudly on his phone.",
      ["Turn and ask kindly, “Could you please be quiet?”", "ask", "Kwame says, “Oh, sorry,” and hangs up."],
      ["Yell “Be quiet!”", "yell", "Now more people are upset."]
    ),
    ask: q(
      "A few minutes later he starts again.",
      ["Tell a theater worker", "staff", "The worker talks to him quietly."],
      ["Move to another seat", "move", "Your new seat is quiet."]
    ),
    yell: q(
      "You take a breath.",
      ["Tell a theater worker instead", "worker", "The worker handles it."],
      ["Ignore it", "ignore", "It's hard to hear the movie."]
    ),
    staff: end("Getting help from staff is a good next step."),
    move: end("Moving was an easy fix."),
    worker: end("Staff are there to help with this."),
    ignore: end("Next time, you can tell a worker.")
  });
  add("movie-snacks", "theater", "The snack line", "theater", ["Mei"], "Snack bar · Popcorn $7 · Drinks $5.", {
    start: q(
      "You have $10. Popcorn is $7 and a drink is $5.",
      ["Buy just the popcorn", "pop", "Mei hands you popcorn and $3 change."],
      ["Ask for both", "both", "Mei says that's $12."]
    ),
    pop: q(
      "You're thirsty.",
      ["Ask for a cup of water", "water", "Mei gives you free water."],
      ["Use the $3 on a small candy", "candy", "Candy is $3. You get one."]
    ),
    both: q(
      "You only have $10.",
      ["Pick one", "one", "You pick popcorn."],
      ["Ask about a combo", "combo", "Mei says the small combo is $10."]
    ),
    water: end("Popcorn and free water. You have $3 left."),
    candy: end("Popcorn and candy. You spent all $10."),
    one: end("You stayed in your budget."),
    combo: end("Asking about deals saved you money.")
  });

  add(
    "cc-club",
    "communitycenter",
    "Join a club",
    "centerhall",
    ["Gus", "Priya"],
    "Community center · Clubs: board games, cooking, walking.",
    {
      start: q(
        "Gus shows you the club list.",
        ["Ask what each club does", "ask", "Gus explains each one."],
        ["Pick one without asking", "pick", "You join the walking club."]
      ),
      ask: q(
        "The board games club meets Thursdays at 6.",
        ["Sign up", "sign", "Gus adds your name."],
        ["Ask if I can visit first", "visit", "Gus says you're welcome to watch first."]
      ),
      pick: q(
        "The walking club walks three miles. That's a lot for you.",
        ["Ask if there's a shorter route", "shorter", "Priya says some walkers do one mile."],
        ["Try another club", "other", "You try board games."]
      ),
      sign: end("You're in the board games club."),
      visit: end("You visit first and decide to join."),
      shorter: end("You walk one mile with the group. It's fun."),
      other: end("Board games fit you better.")
    }
  );
  add("cc-signup", "communitycenter", "Sign up on the sheet", "centerhall", ["Priya"], "Sign-up sheet · Cooking class · 10 spots.", {
    start: q(
      "There's a sign-up sheet for a cooking class. It asks for your name and phone number.",
      ["Write my name and number", "write", "You fill in spot 7."],
      ["Ask Priya why it needs my number", "why", "Priya says it's to call if the class is canceled."]
    ),
    write: q(
      "Your writing is hard to read.",
      ["Print it again more clearly", "print", "Now it's easy to read."],
      ["Ask Priya to check it", "check", "Priya says it looks fine."]
    ),
    why: q(
      "Now you know why.",
      ["Write my number", "number", "Spot 7 is yours."],
      ["Ask if email works instead", "email", "Priya says email is fine."]
    ),
    print: end("You're signed up for cooking class."),
    check: end("Signed up. Priya will call if anything changes."),
    number: end("Asking why helped you feel okay sharing it."),
    email: end("You're signed up with your email.")
  });
  add("cc-class", "communitycenter", "First day of a class", "centerhall", ["Mei"], "Cooking class · Room B · Mei is teaching.", {
    start: q(
      "It's the first day of cooking class. You don't know anyone.",
      ["Say hi to the person next to me", "hi", "“Hi, I'm Lena,” she says."],
      ["Sit in the back alone", "back", "You can't see the cooking very well."]
    ),
    hi: q(
      "Mei asks everyone to wash their hands.",
      ["Wash my hands", "wash", "You're ready to cook."],
      ["Ask where the sink is", "sink", "Lena points to the sink."]
    ),
    back: q(
      "You can't see.",
      ["Move closer", "closer", "Now you can see Mei's hands."],
      ["Ask Mei to show it again", "again", "Mei shows it again, slower."]
    ),
    wash: end("Your first class went well."),
    sink: end("Asking was easy. You and Lena cook together."),
    closer: end("Moving closer helped you learn."),
    again: end("Asking to see it again is always okay.")
  });
  add("cc-contact", "communitycenter", "Swap contact info safely", "centerhall", ["Andre"], "Community center · Meeting new people.", {
    start: q(
      "You and Andre had fun at board games. He asks for your number.",
      ["Share my phone number", "phone", "Andre texts you a funny picture later."],
      ["Say “Let's say hi here next week first”", "wait", "Andre says, “Sure, see you Thursday.”"]
    ),
    phone: q(
      "Andre asks for your home address.",
      ["Say I'd rather not share that yet", "no", "Andre says, “Of course, no problem.”"],
      ["Give it to him", "give", "Only share your address with people you know well."]
    ),
    wait: q(
      "Next week you have fun again.",
      ["Swap numbers now", "swap", "You swap numbers."],
      ["Plan to meet at the community center", "meet", "You'll meet at the next game night."]
    ),
    no: end("It's okay to share a little at a time."),
    give: end("Next time, keep your address private until you know someone well."),
    swap: end("Getting to know someone first is a safe way to make friends."),
    meet: end("Meeting in a public place is a safe plan.")
  });

  add(
    "apt-rent",
    "apartmentoffice",
    "Pay rent and get a receipt",
    "leasing",
    ["Ray"],
    "Apartment office · Rent due on the 1st · Ask for a receipt.",
    {
      start: q(
        "It's the 1st. You bring your rent to the office.",
        ["Pay and ask for a receipt", "receipt", "Ray gives you a receipt."],
        ["Drop it in the box without a note", "box", "The drop box says “Write your apartment number.”"]
      ),
      receipt: q(
        "Where do you keep the receipt?",
        ["In my rent folder", "folder", "Now you have proof you paid."],
        ["Take a photo of it too", "photo", "A photo is a good backup."]
      ),
      box: q(
        "You forgot to write your apartment number.",
        ["Tell Ray at the desk", "tell", "Ray finds your payment and marks it."],
        ["Hope they figure it out", "hope", "Later Ray calls to ask whose payment it is."]
      ),
      folder: end("Keeping receipts protects you."),
      photo: end("A photo backup is smart."),
      tell: end("Telling the office fixed it."),
      hope: end("Ray figured it out. Next time, write your apartment number.")
    }
  );
  add("apt-repair", "apartmentoffice", "Ask for a repair", "leasing", ["Ray"], "Apartment office · Repair requests in writing.", {
    start: q(
      "Your bathroom light is broken.",
      ["Fill out a repair request", "form", "Ray says it will be fixed this week."],
      ["Tell Ray in the hallway", "hall", "Ray says, “Can you put that in writing?”"]
    ),
    form: q(
      "The form asks if someone can come in when you're not home.",
      ["Check yes", "yes", "They can fix it while you're at work."],
      ["Ask to be home when they come", "home", "Ray schedules it for Saturday."]
    ),
    hall: q(
      "Ray gives you a form.",
      ["Fill it out now", "now", "Ray says it will be fixed this week."],
      ["Ask my support person to help me fill it out", "help", "Together you write it clearly."]
    ),
    yes: end("Your light is fixed on Wednesday."),
    home: end("It's fixed Saturday while you're home."),
    now: end("Writing it down gets repairs done."),
    help: end("Clear writing got it fixed fast.")
  });
  add("apt-notice", "apartmentoffice", "A notice on my door", "leasing", ["Nia"], "Notice · Water off Tuesday 9 am to noon.", {
    start: q(
      "There's a paper taped on your door. It says the water will be off Tuesday morning.",
      ["Read it carefully", "read", "Water off Tuesday, 9 to noon."],
      ["Throw it away", "throw", "Tuesday morning, the water doesn't work."]
    ),
    read: q(
      "You need water Tuesday morning.",
      ["Fill some water bottles Monday night", "fill", "You have water ready."],
      ["Shower Monday night instead", "shower", "You plan around it."]
    ),
    throw: q(
      "You're confused.",
      ["Ask Nia, your neighbor", "ask", "Nia says the water is off until noon."],
      ["Call the office", "call", "The office explains the notice."]
    ),
    fill: end("Reading notices helps you plan."),
    shower: end("You planned ahead. No problem."),
    ask: end("Next time, you'll read the notice."),
    call: end("The office explained it. You'll keep notices next time.")
  });
  add(
    "apt-entry",
    "apartmentoffice",
    "The landlord wants to come in",
    "leasing",
    ["Ray"],
    "Your rights · Landlords usually must give notice before coming in.",
    {
      start: q(
        "Ray knocks. He wants to check the smoke alarm right now. You weren't told.",
        ["Ask, “Can we set a time?”", "time", "Ray says, “Sure, how about tomorrow at 10?”"],
        ["Let him in", "let", "He checks the alarm. You felt rushed."]
      ),
      time: q(
        "Tomorrow at 10 works for you.",
        ["Agree", "agree", "Ray writes it down."],
        ["Ask my support person to be there", "support", "Ray says that's fine."]
      ),
      let: q(
        "Next time, what will you do?",
        ["Ask for notice first", "notice", "You know you can ask for a set time."],
        ["Ask the office about my rights", "rights", "The office explains notice rules."]
      ),
      agree: end("Ray checks the alarm tomorrow. It's on your terms."),
      support: end("Having support there helped you feel safe."),
      notice: end("Except in emergencies, it's okay to ask for notice."),
      rights: end("Knowing your rights helps you speak up.")
    }
  );

  add("id-number", "idoffice", "Take a number and wait", "idoffice", ["Omar"], "ID office · Take a number · Now serving 31.", {
    start: q(
      "The ID office is busy. There's a ticket machine.",
      ["Take a number", "take", "Your number is 48."],
      ["Go to an open window", "window", "Omar says, “Please take a number first.”"]
    ),
    take: q(
      "It's a long wait.",
      ["Bring out my book", "book", "The wait goes faster."],
      ["Ask Omar how long it will be", "ask", "Omar says about 30 minutes."]
    ),
    window: q(
      "You go back to the machine.",
      ["Take a number", "number", "Your number is 49."],
      ["Ask if there's an appointment line", "appt", "Omar says appointments go faster next time."]
    ),
    book: end("Number 48! It's your turn."),
    ask: end("Knowing the wait helped you relax."),
    number: end("Taking a number is how it works here."),
    appt: end("Next time you'll book an appointment.")
  });
  add("id-form", "idoffice", "Fill out the form", "idoffice", ["Omar"], "ID form · Name, date of birth, address, signature.", {
    start: q(
      "The form has a lot of boxes.",
      ["Fill in what I know and ask about the rest", "ask", "Omar helps with two boxes."],
      ["Leave it blank and hand it in", "blank", "Omar hands it back."]
    ),
    ask: q(
      "It asks for your signature.",
      ["Sign the way I always do", "sign", "Your signature matches your other papers."],
      ["Ask where to sign", "where", "Omar points to the line."]
    ),
    blank: q(
      "You need to fill it out.",
      ["Ask Omar for help", "help", "Omar explains each box."],
      ["Ask my support person to help", "support", "Together you fill it in."]
    ),
    sign: end("Form done!"),
    where: end("You signed in the right place."),
    help: end("Asking for help is the way to finish forms."),
    support: end("Teamwork made the form easy.")
  });
  add("id-photo", "idoffice", "Get my photo taken", "idoffice", ["Omar"], "ID photo · Stand on the line · No hats.", {
    start: q(
      "Omar says, “Please take off your hat for the photo.”",
      ["Take it off", "off", "You stand on the line."],
      ["Say I want to keep it on", "keep", "Omar says hats aren't allowed in ID photos."]
    ),
    off: q("Omar says, “Look at the camera.”", ["Look and smile", "smile", "Click!"], ["Look with a calm face", "calm", "Click!"]),
    keep: q(
      "You understand.",
      ["Take the hat off", "hat", "Omar says thanks."],
      ["Ask if a religious head covering is okay", "faith", "Omar says religious head coverings are allowed."]
    ),
    smile: end("Your ID photo looks great."),
    calm: end("A calm face works for ID photos."),
    hat: end("Hat off, photo done."),
    faith: end("Asking about the rules helped.")
  });
  add("id-missing", "idoffice", "I forgot a document", "idoffice", ["Omar"], "ID office · Bring proof of address.", {
    start: q(
      "Omar asks for proof of address. You forgot it.",
      ["Ask what papers count", "ask", "Omar says a bank letter or a bill with your name works."],
      ["Get upset", "upset", "Omar says, “It happens. We can help.”"]
    ),
    ask: q(
      "You have a bill on your phone.",
      ["Ask if a phone copy works", "phone", "Omar checks. Today, it does."],
      ["Come back tomorrow with paper", "tomorrow", "Omar gives you a checklist."]
    ),
    upset: q(
      "You take a breath.",
      ["Ask what to bring next time", "next", "Omar gives you a checklist."],
      ["Ask to talk with a supervisor", "super", "The supervisor explains the same rule."]
    ),
    phone: end("Your ID is on its way."),
    tomorrow: end("With the checklist, you have everything tomorrow."),
    next: end("Breathing and asking turned it around."),
    super: end("You understand the rule and come back with the papers.")
  });

  add(
    "uc-checkin",
    "urgentcare",
    "Check in at urgent care",
    "urgentcare",
    ["Nia"],
    "Urgent care · Practice only. For a real emergency, call 911.",
    {
      start: q(
        "You cut your hand cooking. It's not an emergency, but it needs a look. Nia is at the desk.",
        ["Say my name and why I'm here", "say", "Nia asks for your insurance card."],
        ["Sit down without checking in", "sit", "Nobody calls your name."]
      ),
      say: q(
        "Nia gives you a clipboard.",
        ["Fill it out", "fill", "You hand it back."],
        ["Ask for help filling it out", "help", "Nia helps you."]
      ),
      sit: q(
        "Twenty minutes go by.",
        ["Go check in at the desk", "desk", "Nia checks you in."],
        ["Ask someone what to do", "ask", "A person says to check in at the desk."]
      ),
      fill: end("You're checked in. They'll call you soon."),
      help: end("Asking for help with forms is always okay."),
      desk: end("Now you're on the list."),
      ask: end("Asking helped. You're checked in.")
    }
  );
  add(
    "uc-explain",
    "urgentcare",
    "Say what's wrong",
    "urgentcare",
    ["Priya"],
    "Exam room · Practice only. For a real emergency, call 911.",
    {
      start: q(
        "Priya, the nurse, asks, “What brings you in today?”",
        ["Say what happened and where it hurts", "tell", "Priya writes it down."],
        ["Say “I don't know”", "dunno", "Priya asks, “Can you show me where it hurts?”"]
      ),
      tell: q(
        "Priya asks how bad the pain is.",
        ["Use a number from 0 to 10", "number", "“About a 4,” you say."],
        ["Point to a pain face chart", "chart", "You point to a medium face."]
      ),
      dunno: q(
        "You can show her.",
        ["Point to where it hurts", "point", "Priya looks closely."],
        ["Use my What hurts tool", "tool", "Your phone shows a picture of a hand."]
      ),
      number: end("Clear words help the nurse help you."),
      chart: end("Pictures work too."),
      point: end("Showing is just as good as telling."),
      tool: end("Your What hurts tool helped.")
    }
  );
  add("uc-wait", "urgentcare", "A long wait", "urgentcare", ["Kwame"], "Waiting room · Practice only. For a real emergency, call 911.", {
    start: q(
      "You've waited an hour. You're getting frustrated.",
      ["Ask the desk how much longer", "ask", "The desk says about 20 minutes."],
      ["Leave", "leave", "Your hand still hurts."]
    ),
    ask: q(
      "Twenty more minutes.",
      ["Text a friend to pass the time", "text", "Your friend sends a funny picture."],
      ["Take slow breaths", "breathe", "You feel calmer."]
    ),
    leave: q(
      "At home, your hand still hurts.",
      ["Go back", "back", "You check in again."],
      ["Call my support person", "support", "They help you decide to go back."]
    ),
    text: end("The wait passed. You were seen."),
    breathe: end("Staying calm made the wait easier."),
    back: end("Going back was the right choice."),
    support: end("Asking for support helped you decide.")
  });
  add(
    "uc-instructions",
    "urgentcare",
    "Understand my care instructions",
    "urgentcare",
    ["Priya"],
    "Care instructions · Practice only. This is not medical advice.",
    {
      start: q(
        "Priya gives you a sheet: keep the bandage dry, change it daily.",
        ["Ask her to explain it again", "again", "Priya shows you how to change the bandage."],
        ["Fold it up without reading", "fold", "At home, you don't remember what to do."]
      ),
      again: q(
        "You want to remember.",
        ["Say it back", "say", "“Dry, and change it every day.” “Yes!”"],
        ["Take a photo of the sheet", "photo", "Now it's on your phone."]
      ),
      fold: q(
        "You find the sheet in your bag.",
        ["Read it now", "read", "It says what to do."],
        ["Call urgent care to ask", "call", "The nurse explains it."]
      ),
      say: end("Saying it back helps you remember."),
      photo: end("A photo means you won't lose the instructions."),
      read: end("Reading it at home worked."),
      call: end("Calling to ask is always okay.")
    }
  );

  // Phase 5: making plans and talking in a group of three.
  groups.push(["plans", "Plans and group talk", "Inviting, saying yes or no kindly, canceling, and joining a group chat in person."]);
  add("plan-invite", "plans", "Invite a friend", "cafe", ["Nia", "Mei"], "Plans · You want to see a movie Saturday.", {
    start: q(
      "You want to see a movie Saturday. Nia and Mei are at the café with you.",
      ["Ask, “Want to see a movie Saturday?”", "ask", "Nia says, “Yes!” Mei says, “What movie?”"],
      ["Hope they ask me", "hope", "Nobody brings it up."]
    ),
    ask: q(
      "Mei asks, “What time?”",
      ["Say “The 7:00 show. Does that work?”", "time", "Both say yes."],
      ["Say “Whenever”", "whenever", "Nobody knows when to meet."]
    ),
    hope: q(
      "The café is about to close.",
      ["Ask them now", "late", "Nia says, “I'd love to!”"],
      ["Go home", "home", "You plan to text them later."]
    ),
    time: end("Clear plans: what, when and who. See you Saturday."),
    whenever: end("You pick 7:00 later in a text. Clear times help."),
    late: end("It's never too late to ask."),
    home: end("You text them later, and Nia says yes.")
  });
  add("plan-yes-no", "plans", "Say yes or no kindly", "park", ["Andre", "Kwame"], "Plans · Andre invites you to a hike Sunday.", {
    start: q(
      "Andre asks, “Want to hike with Kwame and me Sunday?” You don't like long walks.",
      ["Say “No thanks, but how about lunch after?”", "no", "Andre says, “Great idea!”"],
      ["Say yes even though I don't want to", "yes", "Sunday comes and you feel tired and grumpy."]
    ),
    no: q(
      "Kwame says, “We'll be done at noon.”",
      ["Meet them at noon for lunch", "lunch", "You eat together."],
      ["Say “Maybe next time”", "maybe", "Andre says, “Sure!”"]
    ),
    yes: q(
      "You're on the trail and want to stop.",
      ["Tell them I need a break", "break", "They rest with you."],
      ["Keep going and say nothing", "quiet", "You feel worse."]
    ),
    lunch: end("Saying no to one thing and yes to another kept the friendship."),
    maybe: end("A kind no is still kind."),
    break: end("Speaking up helped. Next time, say what you'd like."),
    quiet: end("Next time, say no kindly if you don't want to go.")
  });
  add("plan-cancel", "plans", "Cancel and reschedule", "home", ["Nia", "Lena"], "Plans · Pizza with Nia and Lena at 6. You're sick.", {
    start: q(
      "You have pizza plans at 6, but you feel sick.",
      ["Text them early: “Sorry, I'm sick. Can we do Friday?”", "early", "Nia: “Feel better! Friday works.”"],
      ["Just don't go", "ghost", "Nia and Lena wait for you."]
    ),
    early: q(
      "Lena says Friday doesn't work for her.",
      ["Ask, “What about Saturday?”", "sat", "Lena says Saturday works."],
      ["Say “Then go without me Friday”", "without", "They plan a new night with you later."]
    ),
    ghost: q(
      "Nia texts, “Are you okay?”",
      ["Say sorry and explain", "sorry", "Nia says, “Thanks for telling us. Feel better!”"],
      ["Don't answer", "none", "Nia is worried."]
    ),
    sat: end("Rescheduled for Saturday. Telling people early is kind."),
    without: end("It's okay. They'll save the next one for you."),
    sorry: end("Saying sorry fixed it. Next time, tell them early."),
    none: end("Next time, send a short text. Friends worry.")
  });
  add(
    "group-join",
    "plans",
    "Join a group conversation",
    "centerhall",
    ["Mei", "Andre", "Lena"],
    "Group talk · Mei, Andre and Lena are talking about music.",
    {
      start: q(
        "Mei, Andre and Lena are talking about a concert. You want to join in.",
        ["Wait for a pause, then say “Which concert?”", "pause", "Lena says, “The one in the park Friday!”"],
        ["Start talking about my weekend", "jump", "They stop and look at you."]
      ),
      pause: q(
        "Andre asks if you like that band.",
        ["Say yes and name my favorite song", "song", "“Same!” Andre says."],
        ["Say I don't know them, but I'd like to hear them", "hear", "Mei plays you a song."]
      ),
      jump: q(
        "The conversation feels awkward.",
        ["Say “Sorry, what were you talking about?”", "sorry", "Lena says, “A concert Friday!”"],
        ["Walk away", "walk", "They go back to talking."]
      ),
      song: end("You joined at the right time and fit right in."),
      hear: end("Being curious is a great way to join in."),
      sorry: end("Asking what they're talking about is a good way to join."),
      walk: end("Next time, wait for a pause and ask about what they're saying.")
    }
  );
  add(
    "group-subject",
    "plans",
    "Change the subject in a group",
    "cafe",
    ["Kwame", "Nia", "Sam"],
    "Group talk · Kwame has talked about cars for a long time.",
    {
      start: q(
        "Kwame has talked about cars for twenty minutes. Nia looks bored.",
        ["Wait for a pause and ask Nia about her trip", "trip", "Nia smiles and tells everyone about her trip."],
        ["Say “Cars are boring”", "boring", "Kwame looks hurt."]
      ),
      trip: q(
        "Kwame jumps in: “Did you drive there?”",
        ["Let Nia answer", "let", "Nia laughs and answers. Everyone is talking."],
        ["Ask Sam a question too", "sam", "Sam joins in."]
      ),
      boring: q(
        "It's quiet now.",
        ["Say sorry and ask Kwame one more question", "sorry", "Kwame relaxes."],
        ["Change the subject anyway", "change", "The group moves on, but Kwame is quiet."]
      ),
      let: end("Everyone got a turn. Nicely done."),
      sam: end("Bringing in a quiet person is kind."),
      sorry: end("Saying sorry helped. A kind question changes the subject better."),
      change: end("Changing the subject kindly works better than calling a topic boring.")
    }
  );

  // Phase 6: living on my own.
  groups.push(
    ["homesafety", "Home safety", "Smoke alarms, knocks at the door, locking up, a small kitchen fire and a power outage."],
    ["apartmentlife", "Apartment life", "Neighbors, maintenance, rent day, guests, roommates, the laundromat and money safety."]
  );
  add(
    "alarm-chirp",
    "homesafety",
    "The smoke alarm chirps",
    "home",
    ["Nia"],
    "Smoke alarm · A chirp every minute means a low battery. A loud, steady beeping means get out.",
    {
      start: q(
        "Your smoke alarm chirps once a minute. There is no smoke.",
        ["Tell my landlord or a helper the battery is low", "tell", "They come to change the battery."],
        ["Take the alarm down and leave it off", "off", "Now there is no alarm to warn you."]
      ),
      tell: q(
        "You're asked if you know the sound of a real alarm.",
        ["Say “Loud and steady. I'd get out and call 911.”", "know", "“Exactly right.”"],
        ["Say I'm not sure", "unsure", "They press the test button so you can hear it."]
      ),
      off: q(
        "Your neighbor Nia says alarms keep you safe.",
        ["Put it back and ask for a new battery", "back", "The alarm works again."],
        ["Leave it off", "still", "An alarm with no battery can't warn you."]
      ),
      know: end("A chirp means a low battery. A loud, steady beep means get out and call 911."),
      unsure: end("Now you know both sounds."),
      back: end("Alarms save lives. Asking for a new battery was right."),
      still: end("Please put it back and ask for a new battery.")
    }
  );
  add(
    "knock",
    "homesafety",
    "A knock at the door",
    "home",
    ["Ray", "Omar"],
    "Door · Look before you open. You don't have to open for strangers.",
    {
      start: q(
        "Someone knocks. You weren't expecting anyone.",
        ["Look through the peephole or ask “Who is it?”", "look", "“Package delivery!”"],
        ["Open the door right away", "open", "A stranger asks to come in and use your phone."]
      ),
      look: q(
        "It's a delivery person with a box for you.",
        ["Ask them to leave it at the door", "leave", "They leave it. You bring it in after they go."],
        ["Open the door a little to take it", "take", "You take the box and close the door."]
      ),
      open: q(
        "You don't know this person.",
        ["Say “Sorry, no,” and close and lock the door", "close", "They walk away."],
        ["Let them in", "let", "Never let strangers in. Tell someone right away."]
      ),
      leave: end("Look first, and let deliveries wait on the step."),
      take: end("Look first, keep it short, and lock the door after."),
      close: end("Saying no and locking the door kept you safe."),
      let: end("Next time, keep the door closed and tell someone you trust.")
    }
  );
  add(
    "maintenance-knock",
    "homesafety",
    "Maintenance with notice",
    "home",
    ["Ray"],
    "Notice on your door · Maintenance will check heaters Tuesday 10 to noon.",
    {
      start: q(
        "It's Tuesday at 10:30. Someone knocks and says “Maintenance, to check the heater.”",
        ["Ask to see their ID badge first", "badge", "They show a badge from the building."],
        ["Open without checking", "open", "It is the maintenance worker, this time."]
      ),
      badge: q(
        "The badge matches the notice.",
        ["Let them in and stay nearby", "stay", "They check the heater in 10 minutes."],
        ["Call the office to double-check", "call", "The office says yes, that's our worker."]
      ),
      open: q(
        "Next time, how will you check?",
        ["Read the notice and ask for ID", "notice", "That's the safe way."],
        ["Call the office first", "office", "That works too."]
      ),
      stay: end("Notice, badge, then let them in. That's the safe order."),
      call: end("Calling the office is a smart double-check."),
      notice: end("Notices tell you when to expect visitors."),
      office: end("The office can always confirm who's coming.")
    }
  );
  add("kitchen-fire", "homesafety", "A small fire in a pan", "kitchen", ["Nia"], "Practice only · Never put water on a grease fire.", {
    start: q(
      "Oil in your pan catches fire. The flame is small.",
      ["Put a lid on the pan and turn the stove off", "lid", "The flame goes out."],
      ["Throw water on it", "water", "Water makes a grease fire much bigger. Get out!"]
    ),
    lid: q(
      "The fire is out, but there's a lot of smoke.",
      ["Open a window and keep the lid on", "window", "The smoke clears."],
      ["Take the lid off to look", "peek", "It flares up again."]
    ),
    water: q(
      "The fire is spreading.",
      ["Get out and call 911 from outside", "out", "You're safe outside."],
      ["Try to put it out with a towel", "towel", "Don't fight a big fire. Get out and call 911."]
    ),
    window: end("Lid on, stove off. If it grows, get out and call 911."),
    peek: end("Keep the lid on until the pan is cool. If it grows, get out and call 911."),
    out: end("Get out, stay out and call 911. That's the safest choice."),
    towel: end("Get out and call 911. Leave big fires to firefighters.")
  });
  add("power-out", "homesafety", "The power goes out", "home", ["Kwame"], "Power outage · Flashlight in the kitchen drawer.", {
    start: q(
      "The lights go out. It's dark.",
      ["Get the flashlight from the drawer", "flash", "You can see now."],
      ["Light candles all over", "candles", "Candles can start fires. A flashlight is safer."]
    ),
    flash: q(
      "Your neighbor Kwame says the whole street is out.",
      ["Keep the fridge closed and wait", "wait", "Food stays cold longer."],
      ["Call the power company to report it", "report", "They say it'll be back in 2 hours."]
    ),
    candles: q(
      "A candle is near a curtain.",
      ["Blow them out and use a flashlight", "blow", "Much safer."],
      ["Leave them", "leave", "Move candles away from anything that can burn, or use a flashlight."]
    ),
    wait: end("Flashlight, fridge closed, and wait it out."),
    report: end("Reporting it helps. Now you know how long."),
    blow: end("A flashlight is the safe choice."),
    leave: end("Next time, use a flashlight instead of candles.")
  });
  add("loud-neighbor", "apartmentlife", "A loud neighbor", "home", ["Lena"], "Apartment · Quiet hours 10 pm to 7 am.", {
    start: q(
      "It's 11 pm. Music from next door is loud.",
      ["Knock and ask kindly to turn it down", "knock", "“Oh, sorry! I didn't realize.”"],
      ["Bang on the wall", "bang", "The music gets louder."]
    ),
    knock: q(
      "A week later, it happens again.",
      ["Tell the apartment office", "office", "The office sends a quiet-hours reminder."],
      ["Knock again kindly", "again", "Lena turns it down."]
    ),
    bang: q(
      "It's still loud.",
      ["Knock and ask kindly", "kind", "Lena turns it down."],
      ["Call the office in the morning", "morning", "The office talks to Lena."]
    ),
    office: end("The office can help when asking kindly doesn't last."),
    again: end("Kind words work, again."),
    kind: end("Asking kindly worked better than banging."),
    morning: end("The office handled it.")
  });
  add(
    "call-maintenance",
    "apartmentlife",
    "Call maintenance",
    "home",
    ["Ray"],
    "Maintenance line · Leave your name, apartment and the problem.",
    {
      start: q(
        "The toilet won't stop running. You call the maintenance line.",
        ["Say my name, apartment number and the problem", "clear", "“Thanks, we'll come tomorrow morning.”"],
        ["Say “It's broken” and hang up", "vague", "They don't know who called or what's broken."]
      ),
      clear: q(
        "They ask if it's an emergency.",
        ["Say no, it's just running", "no", "They come tomorrow."],
        ["Say yes, water is on the floor", "yes", "They come right away."]
      ),
      vague: q(
        "Nobody comes.",
        ["Call back and give the details", "back", "“Got it, we'll come tomorrow.”"],
        ["Ask a helper to make the call with me", "help", "Together you give the details."]
      ),
      no: end("Clear details get repairs done."),
      yes: end("Water on the floor is urgent. Saying so got fast help."),
      back: end("Name, apartment and problem. Now it's on the list."),
      help: end("Asking for help to call is smart.")
    }
  );
  add("rent-day", "apartmentlife", "Rent day", "home", ["Ray"], "Rent · Due on the 1st · Late after the 5th.", {
    start: q(
      "It's the 1st. Rent is due.",
      ["Pay today and keep the receipt", "pay", "Paid on time."],
      ["Wait until I feel like it", "wait", "On the 6th there's a late fee."]
    ),
    pay: q(
      "You want to remember next month.",
      ["Set a phone reminder for the 1st", "remind", "Done."],
      ["Ask my bank about automatic payment", "auto", "Your bank sets it up."]
    ),
    wait: q(
      "You can't pay the late fee this month.",
      ["Talk to the office about a plan", "plan", "They agree to a payment plan."],
      ["Ignore the letter", "ignore", "Ignoring rent letters can lead to bigger problems."]
    ),
    remind: end("A reminder keeps rent on time."),
    auto: end("Automatic payment means you won't forget."),
    plan: end("Talking early helps. Pay on time next month."),
    ignore: end("Always open rent letters, and ask a helper or the office for help.")
  });
  add(
    "guests",
    "apartmentlife",
    "Having guests over",
    "home",
    ["Andre", "Mei"],
    "Apartment · Guests are welcome. Quiet hours start at 10.",
    {
      start: q(
        "Andre and Mei are coming over for a movie.",
        ["Tidy up and get snacks ready", "ready", "The place looks great."],
        ["Do nothing to get ready", "nothing", "There's nowhere to sit."]
      ),
      ready: q(
        "It's 10 pm and you're all laughing loudly.",
        ["Turn it down for quiet hours", "quiet", "The neighbors can sleep."],
        ["Keep it loud", "loud", "A neighbor knocks."]
      ),
      nothing: q(
        "Your friends arrive.",
        ["Ask them to help clear the couch", "help", "It takes two minutes."],
        ["Sit on the floor", "floor", "It's a little awkward, but fine."]
      ),
      quiet: end("A fun night that respected the neighbors."),
      loud: end("Say sorry and turn it down. Quiet hours matter."),
      help: end("Friends are happy to help."),
      floor: end("Next time, tidy up a little before guests come.")
    }
  );
  add("roommate", "apartmentlife", "Sharing space with a roommate", "home", ["Sam"], "Roommate · Sam shares the kitchen and bathroom.", {
    start: q(
      "Sam left dirty dishes in the sink again.",
      ["Ask Sam to talk about a dish plan", "plan", "Sam says, “Good idea.”"],
      ["Leave a mean note", "note", "Sam is upset."]
    ),
    plan: q(
      "What plan do you suggest?",
      ["Wash your own dishes the same day", "own", "Sam agrees."],
      ["Take turns by day of the week", "turns", "You make a chart."]
    ),
    note: q(
      "Sam asks to talk.",
      ["Say sorry and suggest a plan", "sorry", "Sam says, “Let's make a chart.”"],
      ["Refuse to talk", "refuse", "The kitchen stays messy."]
    ),
    own: end("A simple plan you both agree on."),
    turns: end("A chore chart helps roommates share fairly."),
    sorry: end("Talking it through beats notes."),
    refuse: end("Next time, talk calmly and make a plan together.")
  });
  add(
    "landlord-rights",
    "apartmentlife",
    "When the landlord needs to come in",
    "home",
    ["Ray"],
    "Your rights · Except in emergencies, landlords usually give notice first.",
    {
      start: q(
        "Ray texts: “I'm coming in tomorrow at 9 to fix the window.”",
        ["Reply “9 works” or suggest another time", "reply", "Ray says, “Thanks!”"],
        ["Don't reply", "none", "Ray comes at 9 anyway."]
      ),
      reply: q(
        "You want a helper there.",
        ["Ask my support person to come", "support", "They come at 9."],
        ["Be there myself", "myself", "The window is fixed."]
      ),
      none: q(
        "You weren't ready.",
        ["Reply next time", "next", "Ray appreciates it."],
        ["Ask the office about notice rules", "rules", "The office explains."]
      ),
      support: end("Notice plus support made it easy."),
      myself: end("You knew it was coming and were ready."),
      next: end("Replying to notices helps everyone plan."),
      rules: end("Knowing the rules helps you speak up.")
    }
  );
  add(
    "laundromat-pay",
    "apartmentlife",
    "Paying at the laundromat",
    "laundromat",
    ["Lena"],
    "Laundromat · Washers $2.50 · Dryers 25¢ for 8 minutes · Card or quarters.",
    {
      start: q(
        "The washer costs $2.50. You have a $10 bill.",
        ["Use the change machine to get quarters", "change", "You get 40 quarters."],
        ["Ask Lena if the machine takes cards", "card", "“Yes, tap here,” she shows you."]
      ),
      change: q(
        "The washer wants 10 quarters.",
        ["Count out 10 quarters", "count", "The washer starts."],
        ["Put in all my quarters", "all", "Extra coins don't come back."]
      ),
      card: q(
        "You tap your card.",
        ["Pick the cold setting for darks", "cold", "The washer starts."],
        ["Ask Lena which setting", "ask", "“Cold is good for most things.”"]
      ),
      count: end("Counting first saved your quarters."),
      all: end("Next time, count out just what you need."),
      cold: end("Card paid, cold wash, done."),
      ask: end("Asking is a good way to learn the machines.")
    }
  );
  add(
    "laundromat-share",
    "apartmentlife",
    "Someone's clothes are in the dryer",
    "laundromat",
    ["Kwame"],
    "Laundromat · Please remove your clothes promptly.",
    {
      start: q(
        "The dryer is done, but someone else's clothes are still in it.",
        ["Wait a few minutes", "wait", "Kwame comes back. “Sorry, I'm here!”"],
        ["Pile them on the dirty floor", "floor", "Kwame is upset his clothes are dirty."]
      ),
      wait: q(
        "Kwame says thanks for waiting.",
        ["Say “No problem”", "np", "You use the dryer."],
        ["Ask how long the dryers take", "how", "“About 40 minutes.”"]
      ),
      floor: q(
        "Kwame is upset.",
        ["Say sorry", "sorry", "Kwame says, “Next time, use the table.”"],
        ["Say it's his fault", "fault", "It turns into an argument."]
      ),
      np: end("Waiting a few minutes is polite."),
      how: end("Friendly and you learned something."),
      sorry: end("If you must move clothes, put them on the clean folding table."),
      fault: end("Next time, use the folding table and stay friendly.")
    }
  );
  add(
    "gift-card-scam",
    "apartmentlife",
    "A “friend” asks for gift cards",
    "home",
    ["Omar"],
    "Money safety · Nobody honest asks to be paid in gift cards.",
    {
      start: q(
        "A message from “Omar” says he's stuck and needs $200 in gift cards today.",
        ["Call Omar on his real number to check", "check", "Omar says, “That wasn't me!”"],
        ["Buy the gift cards", "buy", "The money is gone. Gift card payments are almost always scams."]
      ),
      check: q(
        "It was a scam.",
        ["Tell someone I trust and report it", "report", "They help you report it."],
        ["Block the account", "block", "It can't message you anymore."]
      ),
      buy: q(
        "You realize it might be a scam.",
        ["Call the gift card company and tell someone I trust", "call", "They help you try to stop it."],
        ["Buy more to fix it", "more", "Never send more. Stop and tell someone."]
      ),
      report: end("Checking first saved your money. Tell someone you trust."),
      block: end("Blocked. Tell someone you trust, too."),
      call: end("Acting fast helps. Tell someone you trust next time first."),
      more: end("Stop and tell someone you trust. Gift card requests are scams.")
    }
  );

  // Phase 7: five more job tracks, talking with a boss, and volunteering.
  tracks.push(
    ["housekeeping", "Hotel housekeeping", "Make beds, restock towels and respect guests' privacy.", "hotel-room", "hotelroom", ["Sofia"]],
    [
      "animalcare",
      "Animal care",
      "Feed and water animals, clean kennels and stay calm with nervous pets.",
      "kennel-care",
      "kennel",
      ["Gus"]
    ],
    ["packaging", "Packaging", "Pack orders, match labels and lift safely.", "pack-orders", "warehouse", ["Kwame"]],
    ["carwash", "Car wash", "Wash and dry cars, use the equipment safely and talk with customers.", "car-wash-shift", "carwash", ["Omar"]],
    ["prep", "Kitchen prep", "Wash, cut and portion food safely before the rush.", "prep-veg", "kitchen", ["Mei"]]
  );
  groups.push(
    ["boss", "Talking with a boss", "Reporting problems, asking for time off, schedule changes, feedback and questions."],
    ["volunteer", "Volunteering", "A food pantry, an animal shelter and a park cleanup."]
  );
  add("hk-sign", "housekeeping", "The Do Not Disturb sign", "hotelroom", ["Sofia"], "Hotel · Room 214 has a Do Not Disturb sign.", {
    start: q(
      "Room 214 is on your list, but the door has a Do Not Disturb sign.",
      ["Skip it and tell Sofia", "skip", "Sofia says, “Thanks. We'll try again after noon.”"],
      ["Knock and go in", "knock", "The guest is surprised and upset."]
    ),
    skip: q(
      "Sofia asks you to do room 215 instead.",
      ["Knock, say “Housekeeping,” and wait", "wait", "No answer. You go in and start."],
      ["Ask what to do if a guest is inside", "ask", "“Ask if they'd like service now or later.”"]
    ),
    knock: q(
      "The guest says, “The sign was on!”",
      ["Say sorry and leave", "sorry", "You tell Sofia what happened."],
      ["Start cleaning anyway", "clean", "The guest calls the front desk."]
    ),
    wait: end("Knock, say Housekeeping, wait. That respects guests."),
    ask: end("Now you know what to say when a guest is in."),
    sorry: end("Saying sorry and telling your supervisor was right."),
    clean: end("Always respect the sign. Leave and tell your supervisor.")
  });
  add("hk-found", "housekeeping", "Something left behind", "hotelroom", ["Sofia"], "Hotel · A guest checked out of room 220.", {
    start: q(
      "You find a phone under the bed in a checked-out room.",
      ["Take it to the lost and found", "lost", "Sofia logs it."],
      ["Keep it", "keep", "That's not yours to keep."]
    ),
    lost: q(
      "Sofia asks where you found it.",
      ["Say under the bed in 220", "clear", "“Thanks, that helps us return it.”"],
      ["Say “I don't remember”", "forget", "Sofia writes “room 220, unknown spot.”"]
    ),
    keep: q(
      "Sofia asks if anyone found a phone.",
      ["Say yes and give it to her", "give", "Sofia thanks you."],
      ["Say no", "no", "Keeping guests' things can cost you your job."]
    ),
    clear: end("Clear details help return lost things."),
    forget: end("Next time, note where you found it."),
    give: end("Turning it in fixed it."),
    no: end("Always turn in what you find.")
  });
  add("hk-towels", "housekeeping", "Out of towels", "hotelroom", ["Sofia"], "Hotel · Your cart is out of clean towels.", {
    start: q(
      "Your cart has no towels left. You have three rooms to go.",
      ["Tell Sofia and ask where to get more", "tell", "“Laundry room, second floor.”"],
      ["Leave the rooms without towels", "leave", "Guests call the front desk."]
    ),
    tell: q(
      "The laundry room has towels on a high shelf.",
      ["Use the step stool", "stool", "You get them safely."],
      ["Climb the shelves", "climb", "Climbing shelves isn't safe."]
    ),
    leave: q(
      "Sofia asks why the rooms have no towels.",
      ["Explain and get more now", "fix", "The rooms are finished."],
      ["Say it's not my fault", "fault", "Next time, ask for help right away."]
    ),
    stool: end("Asking and using the stool got the job done safely."),
    climb: end("Use a step stool or ask for help reaching."),
    fix: end("Fixing it quickly made it right."),
    fault: end("Tell your supervisor as soon as you run out.")
  });
  add("ac-feed", "animalcare", "Feeding time", "kennel", ["Gus"], "Animal shelter · Each kennel card says how much food.", {
    start: q(
      "It's feeding time. Each kennel has a card with the amount of food.",
      ["Read each card and measure", "measure", "Every dog gets the right amount."],
      ["Give every dog the same scoop", "same", "One dog is on a special diet."]
    ),
    measure: q(
      "One dog won't eat.",
      ["Tell Gus", "tell", "Gus checks on her."],
      ["Ignore it", "ignore", "Not eating can mean a dog is sick. Tell someone."]
    ),
    same: q(
      "Gus asks if you read the cards.",
      ["Say no, and fix it now", "fix", "Gus helps you fix the special diet bowl."],
      ["Say the cards are too hard to read", "hard", "Gus makes picture cards for you."]
    ),
    tell: end("Telling staff about a dog not eating is important."),
    ignore: end("Always tell staff when an animal won't eat."),
    fix: end("Reading the cards keeps animals healthy."),
    hard: end("Asking for easier cards was a great idea.")
  });
  add("ac-nervous", "animalcare", "A nervous dog", "kennel", ["Gus"], "Animal shelter · Biscuit is new and scared.", {
    start: q(
      "Biscuit, a new dog, is shaking in the corner of her kennel.",
      ["Sit quietly and let her come to me", "quiet", "After a while, she sniffs your hand."],
      ["Reach in to pet her", "reach", "Biscuit growls."]
    ),
    quiet: q(
      "Gus asks you to walk her.",
      ["Move slowly and talk softly", "slow", "Biscuit walks next to you."],
      ["Pull the leash to hurry", "pull", "Biscuit freezes."]
    ),
    reach: q(
      "You step back.",
      ["Sit quietly and wait", "wait", "Biscuit relaxes a little."],
      ["Ask Gus what to do", "ask", "“Give her space and time.”"]
    ),
    slow: end("Calm and slow builds trust with nervous animals."),
    pull: end("Next time, go slowly and let her set the pace."),
    wait: end("Giving space helped."),
    ask: end("Asking for advice is smart with a scared animal.")
  });
  add("ac-clean", "animalcare", "Cleaning a kennel", "kennel", ["Gus"], "Animal shelter · Kennel cleaning checklist.", {
    start: q(
      "You need to clean a kennel. The dog is still inside.",
      ["Move the dog to the play yard first", "move", "Now you can clean safely."],
      ["Clean around the dog", "around", "The dog jumps on the wet floor and slips."]
    ),
    move: q(
      "You're using the cleaning spray.",
      ["Put on gloves first", "gloves", "Your hands are protected."],
      ["Spray without gloves", "bare", "Your hands sting. Gloves protect you."]
    ),
    around: q(
      "Gus says to move the dog first.",
      ["Move the dog and start again", "again", "Much easier."],
      ["Keep going", "keep", "It's not safe for you or the dog."]
    ),
    gloves: end("Dog out, gloves on, then clean. Safe for everyone."),
    bare: end("Always wear gloves with cleaning spray."),
    again: end("Following the checklist keeps everyone safe."),
    keep: end("Move the dog out first next time.")
  });
  add("pk-label", "packaging", "The label doesn't match", "warehouse", ["Kwame"], "Packing station · Order 3318 · Blue mug x2.", {
    start: q(
      "The order says two blue mugs. The bin has one blue mug and one green mug.",
      ["Tell Kwame the order doesn't match", "tell", "Kwame finds another blue mug."],
      ["Pack the green one", "pack", "The customer gets the wrong color."]
    ),
    tell: q(
      "Kwame asks you to double-check the next order too.",
      ["Check item, color and count", "check", "It matches."],
      ["Say I'm sure it's fine", "sure", "You skip the check."]
    ),
    pack: q(
      "Kwame catches it at the scale.",
      ["Say sorry and swap it", "swap", "Order fixed."],
      ["Say nobody will notice", "notice", "Customers do notice. Check every order."]
    ),
    check: end("Item, color, count. Matching every time."),
    sure: end("Double-checking catches mistakes."),
    swap: end("Fixing it fast made it right."),
    notice: end("Next time, tell your supervisor when something doesn't match.")
  });
  add("pk-heavy", "packaging", "A heavy box", "warehouse", ["Kwame"], "Packing station · Box weighs 45 pounds.", {
    start: q(
      "A packed box is very heavy.",
      ["Ask Kwame for help or use the cart", "help", "Kwame brings the cart."],
      ["Lift it with my back bent", "back", "Your back hurts."]
    ),
    help: q(
      "You need to lift it onto the cart.",
      ["Bend my knees and keep it close", "knees", "Safe lift."],
      ["Lift together with Kwame", "team", "Easy with two people."]
    ),
    back: q(
      "Your back hurts.",
      ["Tell Kwame right away", "tell", "Kwame fills out an injury report."],
      ["Keep working", "keep", "Report injuries right away."]
    ),
    knees: end("Bend your knees, keep it close and ask for help with heavy boxes."),
    team: end("Team lifts are safest."),
    tell: end("Reporting it right away is the right thing to do."),
    keep: end("Always tell your supervisor when you get hurt.")
  });
  add("pk-speed", "packaging", "The line is speeding up", "warehouse", ["Kwame"], "Packing station · Holiday rush.", {
    start: q(
      "Orders are coming faster than you can pack.",
      ["Tell Kwame I'm falling behind", "tell", "Kwame sends someone to help."],
      ["Skip the checks to go faster", "skip", "Three orders go out wrong."]
    ),
    tell: q(
      "Kwame asks what would help.",
      ["Ask for one more packer", "more", "A coworker joins you."],
      ["Ask what to do first", "first", "“Rush orders first.”"]
    ),
    skip: q(
      "Kwame finds the mistakes.",
      ["Say sorry and ask for help next time", "sorry", "Kwame says, “Always tell me.”"],
      ["Blame the machine", "blame", "Be honest and ask for help."]
    ),
    more: end("Speaking up got you help."),
    first: end("Knowing what's first helps in a rush."),
    sorry: end("Speed is good, but correct is better. Ask for help."),
    blame: end("Next time, tell your supervisor when you're falling behind.")
  });
  add("cw-customer", "carwash", "A customer is in a hurry", "carwash", ["Omar"], "Car wash · Basic wash takes 10 minutes.", {
    start: q(
      "A customer says, “Hurry up! I'm late!”",
      ["Say “It'll be about 10 minutes. I'll be quick and careful.”", "calm", "The customer nods."],
      ["Rush and skip the windows", "rush", "The customer complains about streaks."]
    ),
    calm: q(
      "They ask if you can skip the drying.",
      ["Say yes and tell them it may spot", "spot", "“That's fine.”"],
      ["Ask Omar, my supervisor", "ask", "Omar says it's okay."]
    ),
    rush: q(
      "Omar asks what happened.",
      ["Explain and redo the windows", "redo", "The customer is happy."],
      ["Say the customer made me rush", "excuse", "Stay calm and careful even when customers hurry."]
    ),
    spot: end("Calm and honest with customers."),
    ask: end("Checking with your supervisor is always fine."),
    redo: end("Fixing it made the customer happy."),
    excuse: end("Next time, stay calm and do it right.")
  });
  add("cw-equipment", "carwash", "The sprayer won't stop", "carwash", ["Omar"], "Car wash · Emergency stop button by the door.", {
    start: q(
      "The sprayer keeps going after you let go.",
      ["Press the emergency stop", "stop", "It stops."],
      ["Try to fix it myself", "fix", "You get soaked, and it's still going."]
    ),
    stop: q(
      "Now what?",
      ["Tell Omar", "tell", "Omar puts an out-of-order sign on it."],
      ["Start it again to test", "test", "It breaks again. Tell your supervisor."]
    ),
    fix: q("It's still running.", ["Press the emergency stop now", "now", "It stops."], ["Get Omar", "get", "Omar presses the stop."]),
    tell: end("Stop it, then tell your supervisor. Safe and right."),
    test: end("Leave broken equipment alone and tell someone."),
    now: end("The emergency stop is there for this."),
    get: end("Getting your supervisor was right. Know where the stop button is.")
  });
  add("cw-tip", "carwash", "A customer gives a tip", "carwash", ["Omar", "Ray"], "Car wash · Tips go in the tip jar to share.", {
    start: q(
      "Ray, a customer, hands you $5. “Great job!”",
      ["Say thank you and put it in the tip jar", "jar", "Ray smiles."],
      ["Put it in my pocket", "pocket", "Omar reminds you that tips are shared."]
    ),
    jar: q(
      "Ray asks if you can vacuum the inside too.",
      ["Say I'll ask what that costs", "ask", "Omar says it's $8 more."],
      ["Say no, we don't do that", "no", "Omar says you do, for $8."]
    ),
    pocket: q(
      "Omar explains the rule.",
      ["Put it in the jar", "put", "Thanks for following the rule."],
      ["Argue", "argue", "Follow the tip rule at your job."]
    ),
    ask: end("Asking before saying yes or no was smart."),
    no: end("Check what your job offers before answering."),
    put: end("Now you know the tip rule."),
    argue: end("Every job has rules about tips. Follow them.")
  });
  add("prep-knife", "prep", "Cutting safely", "kitchen", ["Mei"], "Kitchen prep · Dice 20 onions before lunch.", {
    start: q(
      "You need to dice onions. The knife is on the counter.",
      ["Use a cutting board and curl my fingers", "safe", "Safe and steady."],
      ["Cut in my hand", "hand", "That's how cuts happen."]
    ),
    safe: q(
      "Your eyes are watering.",
      ["Step away and blink", "step", "You come back after a minute."],
      ["Wipe my eyes with my hands", "wipe", "Onion on your hands stings your eyes more."]
    ),
    hand: q(
      "Mei sees you.",
      ["Ask her to show me the safe way", "show", "Mei shows the claw grip."],
      ["Keep going", "keep", "Use a cutting board, always."]
    ),
    step: end("Safe cutting and a short break."),
    wipe: end("Wash your hands before touching your eyes."),
    show: end("The claw grip keeps fingers safe."),
    keep: end("Always use a cutting board.")
  });
  add("prep-labels", "prep", "Label and date", "kitchen", ["Mei"], "Kitchen prep · Label everything with the food and date.", {
    start: q(
      "You made a container of chopped peppers.",
      ["Label it with the food and today's date", "label", "Mei says, “Perfect.”"],
      ["Put it in the fridge without a label", "nolabel", "Nobody knows when it was made."]
    ),
    label: q(
      "Which goes in front in the fridge?",
      ["Older food in front", "old", "First in, first out."],
      ["Newest in front", "new", "Mei explains: older food goes in front so it's used first."]
    ),
    nolabel: q(
      "Mei asks what's in the container.",
      ["Add a label now", "add", "Fixed."],
      ["Throw it away", "toss", "Labels prevent waste."]
    ),
    old: end("Label, date, and older in front."),
    new: end("Now you know first in, first out."),
    add: end("Labeling right away prevents mix-ups."),
    toss: end("Label it next time so food isn't wasted.")
  });
  add("prep-allergy", "prep", "An allergy order", "kitchen", ["Mei", "Sam"], "Kitchen prep · Ticket says: NO NUTS, allergy.", {
    start: q(
      "A ticket says “No nuts: allergy.” You just chopped walnuts on that board.",
      ["Get a clean board and knife", "clean", "Safe for the customer."],
      ["Wipe the board with a towel and keep going", "wipe", "Tiny bits of nut can still be there."]
    ),
    clean: q(
      "Mei asks if you washed your hands too.",
      ["Wash them now", "wash", "Now it's safe."],
      ["Say they're fine", "fine", "Wash your hands too. Allergies can be serious."]
    ),
    wipe: q(
      "Sam, the server, asks if the order is nut-free.",
      ["Say no, and start over with clean tools", "restart", "The order is safe."],
      ["Say yes", "yes", "Never say yes unless you're sure."]
    ),
    wash: end("Clean board, clean knife, clean hands. Allergy-safe."),
    fine: end("Always wash your hands for allergy orders."),
    restart: end("Being honest kept the customer safe."),
    yes: end("When in doubt, start over with clean tools and be honest.")
  });
  add("boss-problem", "boss", "Reporting a problem", "store", ["Pat"], "Work · The freezer door won't close.", {
    start: q(
      "The freezer door won't close all the way.",
      ["Tell Pat right away", "tell", "Pat says, “Thanks. I'll call for a repair.”"],
      ["Ignore it", "ignore", "By noon the ice cream is soft."]
    ),
    tell: q(
      "Pat asks you to put a sign on it.",
      ["Write “Broken: do not use” and tape it on", "sign", "Pat thanks you."],
      ["Ask what the sign should say", "ask", "Pat tells you."]
    ),
    ignore: q(
      "Pat asks if anyone saw the freezer.",
      ["Say yes and say sorry I didn't tell", "sorry", "Pat says, “Tell me next time, right away.”"],
      ["Say no", "no", "Be honest. Problems get worse when no one reports them."]
    ),
    sign: end("Reporting problems fast is a big part of any job."),
    ask: end("Asking what to write is fine."),
    sorry: end("Honesty helped. Report right away next time."),
    no: end("Always tell your supervisor about problems.")
  });
  add("boss-dayoff", "boss", "Asking for a day off", "store", ["Pat"], "Work · Ask at least two weeks ahead.", {
    start: q(
      "Your cousin's wedding is in three weeks. You work that Saturday.",
      ["Ask Pat now, three weeks ahead", "early", "Pat says, “Thanks for asking early. Approved.”"],
      ["Wait until the day before", "late", "Pat says it's too late to find someone."]
    ),
    early: q(
      "Pat asks you to fill out a time-off form.",
      ["Fill it out today", "form", "Done."],
      ["Ask for help with the form", "help", "Pat helps you."]
    ),
    late: q(
      "You really need to go.",
      ["Ask a coworker to swap shifts, then tell Pat", "swap", "Alex swaps. Pat approves."],
      ["Just don't come", "skip", "Not showing up can cost you your job."]
    ),
    form: end("Asking early and filling out the form. Perfect."),
    help: end("Asking for help with forms is fine."),
    swap: end("A shift swap saved the day. Ask earlier next time."),
    skip: end("Always ask, never just skip work.")
  });
  add("boss-schedule", "boss", "A schedule change I don't like", "store", ["Pat"], "Work · New schedule: closing shifts on Fridays.", {
    start: q(
      "Pat moved you to Friday closing shifts. You take the last bus at 9:30, and closing ends at 10.",
      ["Ask to talk and explain the bus problem", "talk", "Pat says, “I didn't know. Let's fix it.”"],
      ["Complain to coworkers", "complain", "Nothing changes."]
    ),
    talk: q(
      "Pat offers two choices.",
      ["Friday mornings instead", "morning", "That works for you."],
      ["Leave at 9:15 on Fridays", "early", "That works too."]
    ),
    complain: q(
      "Your coworker says to talk to Pat.",
      ["Talk to Pat", "pat", "Pat fixes it."],
      ["Quit", "quit", "Talking first usually works."]
    ),
    morning: end("Explaining calmly got a schedule that works."),
    early: end("A small change solved it."),
    pat: end("Your supervisor can only fix what they know about."),
    quit: end("Talk to your supervisor before making big choices.")
  });
  add("boss-feedback", "boss", "Feedback: good and hard", "store", ["Pat"], "Work · Pat's check-in.", {
    start: q(
      "Pat says, “You're great with customers. But you're often 10 minutes late.”",
      ["Say thanks, and ask how I can be on time", "ask", "Pat suggests an earlier bus."],
      ["Say “That's not true!”", "argue", "Pat shows you the time sheets."]
    ),
    ask: q("What will you try?", ["Take the earlier bus", "bus", "You're on time all week."], ["Set two alarms", "alarm", "It works."]),
    argue: q(
      "The time sheets show you were late.",
      ["Say sorry and make a plan", "plan", "Pat says, “Thanks. Let's check next week.”"],
      ["Stay upset", "upset", "Hard feedback is a chance to improve."]
    ),
    bus: end("You took hard feedback well and fixed it."),
    alarm: end("A plan made the difference."),
    plan: end("Saying sorry and making a plan was mature."),
    upset: end("Feedback helps you grow. Listen, then make a plan.")
  });
  add("boss-confused", "boss", "Asking when I'm confused", "store", ["Pat"], "Work · New task: price changes.", {
    start: q(
      "Pat explains how to do price changes, but it was fast and you're confused.",
      ["Say “Can you show me one?”", "show", "Pat shows you one."],
      ["Nod and guess", "guess", "You put the wrong prices up."]
    ),
    show: q(
      "You understand most of it.",
      ["Ask one more question", "question", "Pat answers."],
      ["Try the next one while Pat watches", "watch", "You get it right."]
    ),
    guess: q(
      "Pat sees the wrong prices.",
      ["Say I was confused and ask for help", "help", "Pat shows you again."],
      ["Say nothing", "quiet", "It's always okay to say you don't understand."]
    ),
    question: end("Asking questions makes you better at your job."),
    watch: end("Trying while someone watches is a great way to learn."),
    help: end("Saying you're confused is a strength."),
    quiet: end("Next time, ask before guessing.")
  });
  add("vol-pantry", "volunteer", "Food pantry", "store", ["Nia"], "Volunteer · Town food pantry · Sorting donations.", {
    start: q(
      "Nia shows you donated cans to sort.",
      ["Check dates and sort by type", "check", "Nia says, “Great eye!”"],
      ["Put everything on one shelf", "pile", "People can't find anything."]
    ),
    check: q(
      "A can is expired.",
      ["Put it in the expired bin", "bin", "Safe food only."],
      ["Put it on the shelf anyway", "shelf", "Expired food can make people sick."]
    ),
    pile: q(
      "Nia shows you the sorting signs.",
      ["Sort by the signs", "signs", "Much better."],
      ["Ask what goes where", "ask", "Nia explains."]
    ),
    bin: end("You helped people get safe food. Add this to your resume!"),
    shelf: end("Always set expired food aside."),
    signs: end("Following signs makes the pantry easy to use."),
    ask: end("Asking is how volunteers learn.")
  });
  add("vol-shelter", "volunteer", "Animal shelter", "kennel", ["Gus"], "Volunteer · Animal shelter · Walking dogs.", {
    start: q(
      "Gus asks you to walk a dog named Pepper.",
      ["Ask about Pepper's walking rules", "rules", "“Short leash, and avoid other dogs.”"],
      ["Grab the leash and go", "go", "Pepper pulls hard toward another dog."]
    ),
    rules: q("Another dog is coming.", ["Cross the street", "cross", "Pepper stays calm."], ["Let them meet", "meet", "Pepper barks."]),
    go: q(
      "Pepper is pulling.",
      ["Stop and wait for Pepper to calm down", "stop", "Pepper calms down."],
      ["Pull back hard", "pull", "Gentle and calm works better."]
    ),
    cross: end("Following the rules kept Pepper calm. Great volunteer work!"),
    meet: end("Next time, follow the rules: avoid other dogs."),
    stop: end("Calm and patient. Ask about the rules next time."),
    pull: end("Stay calm and ask staff for tips.")
  });
  add("vol-park", "volunteer", "Park cleanup", "park", ["Kwame", "Lena"], "Volunteer · Saturday park cleanup · Gloves and bags provided.", {
    start: q(
      "Kwame hands out gloves and bags.",
      ["Put gloves on before picking up trash", "gloves", "Your hands are safe."],
      ["Pick up trash with bare hands", "bare", "There's broken glass."]
    ),
    gloves: q(
      "You find a needle in the grass.",
      ["Don't touch it and tell Kwame", "tell", "Kwame uses a special box to pick it up."],
      ["Pick it up", "pick", "Never touch needles. Tell the leader."]
    ),
    bare: q("You stop.", ["Get gloves", "get", "Much safer."], ["Keep going carefully", "keep", "Gloves always."]),
    tell: end("Safe and helpful. Add park cleanup to your resume!"),
    pick: end("Never touch needles or sharp things. Tell the leader."),
    get: end("Gloves keep you safe."),
    keep: end("Always wear gloves at a cleanup.")
  });

  const placeKinds = [
    "marketbusy",
    "marketquiet",
    "street",
    "blockparty",
    "crossing",
    "pickup",
    "park",
    "bus",
    "stop",
    "busride",
    "home",
    "cafe",
    "kitchen",
    "store",
    "checkout",
    "warehouse",
    "breakroom",
    "library",
    "laundromat",
    "garden",
    "office",
    "classroom",
    "bank",
    "clinic",
    "hallway",
    "mailroom",
    "yard",
    "pharmacy",
    "salon",
    "gym",
    "postoffice",
    "restaurant",
    "theater",
    "centerhall",
    "leasing",
    "idoffice",
    "urgentcare",
    "hotelroom",
    "kennel",
    "carwash",
    "thriftstore",
    "trainstation",
    "eyeclinic",
    "ward",
    "sortline",
    "townhall"
  ];
  // More stories live in their own files, one for each part of life.
  const more =
    typeof module !== "undefined"
      ? [
          "online",
          "health",
          "people",
          "jobs",
          "town",
          "understood",
          "living",
          "outings",
          "together",
          "care",
          "working",
          "digital",
          "years",
          "support",
          "messages",
          "morejobs",
          "choices"
        ].map(f => require("./stories-" + f + ".js"))
      : [
          storiesOnline,
          storiesHealth,
          storiesPeople,
          storiesJobs,
          storiesTown,
          storiesUnderstood,
          storiesLiving,
          storiesOutings,
          storiesTogether,
          storiesCare,
          storiesWorking,
          storiesDigital,
          storiesYears,
          storiesSupport,
          storiesMessages,
          storiesMorejobs,
          storiesChoices
        ];
  // Join the groups, job tracks and stories of every other stories file into one list.
  for (const file of more) {
    groups.push(...file.groups);
    tracks.push(...(file.tracks || []));
    stories.push(...file.stories);
  }
  /** Groups by part of life, so there are never too many buttons at once. "tracks" is the list of job tracks. */
  const sections = [
    ["work", "Work", ["job", "work", "working", "fitwork", "boss", "coworkers", "rights", "moving", "volunteer", "tracks"]],
    ["people", "People", ["together", "understood", "friends", "helping", "plans", "dating", "family", "people", "bullying"]],
    ["body", "Body and health", ["healthtalk", "health", "visits", "older", "feeling", "pharmacy", "urgentcare", "loss"]],
    ["safe", "Staying safe", ["emergency", "homesafety", "helpers"]],
    [
      "out",
      "Out and about",
      ["town", "travel", "money", "restaurant", "salon", "gym", "postoffice", "theater", "communitycenter", "idoffice"]
    ],
    ["trips", "More places", ["trips", "joinin", "bankbranch", "thrift", "station", "rides"]],
    ["home", "At home", ["mychoice", "homelife", "livewith", "mystaff", "apartmentlife", "apartmentoffice", "myhome"]],
    ["online", "Phones and online", ["digital", "messages", "online"]]
  ];
  // Twelve stories have a longer version that remembers what you did (story-deep.js).
  (typeof module !== "undefined" ? require("./story-deep.js") : deepStories).apply(stories);
  // The short ones get more ways to go (story-paths.js), and the pictures of some say more than the place (story-looks.js).
  if (typeof module !== "undefined")
    require("./story-paths.js").apply(
      stories,
      require("./story-paths-life.js"),
      require("./story-paths-places.js"),
      require("./story-paths-work.js"),
      require("./story-paths-jobs.js"),
      require("./story-paths-care.js"),
      require("./story-paths-more.js"),
      require("./story-looks.js")
    );
  else
    storyPaths.apply(stories, storyPathsLife, storyPathsPlaces, storyPathsWork, storyPathsJobs, storyPathsCare, storyPathsMore, storyLooks);
  const api = { groups, sections, stories, placeKinds, tracks };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.jobCommunity = api;
  return api;
})();
