/** Work and community practice: short branching scenarios for adults with IDD. Every story has a
 * repair route and a supported route, no score and no wrong person. Pure data; validated by engine.js. */
const jobCommunity=(()=>{
 "use strict";
 const groups=[
  ["job","Getting a job","Find a job that fits, fill out forms and interview."],
  ["work","On the job","First days, directions, mistakes, coworkers and customers."],
  ["money","Money and errands","Pay, banking and picking up medicine."],
  ["health","Health and getting around","Doctors, food allergies and buses."],
  ["town","Around town","Shopping, paying, laundry and the library."],
  ["people","Staying safe with people","Scams, strangers and personal space."]
 ];
 const choice=([label,next,feedback])=>({label,next,feedback});
 const q=(text,...choices)=>({text,choices:choices.map(choice)});
 const end=text=>({text,end:true});
 const stories=[];
 /** Shape: start → (good step | repair) → outcomes; the repair offers a supported ending. */
 function add(id,group,title,setting,cast,card,nodes){
  stories.push({id:"skill-"+id,group,title,setting,cast,card,start:"start",nodes});
 }

 add("find","job","Find a job that fits me","office",["Robin"],
  "Job board · Grocery stocker, 6 am. Café cashier, evenings. Dog walker, weekends.",{
  start:q("Robin, your job coach, shows you the job board. You like animals and you are free on weekends. Which job do you look at first?",
   ["Dog walker, weekends","ask","It matches what you like and when you are free."],
   ["The first job on the list","fix","The grocery job starts at 6 am. Your bus does not run until 7."]),
  ask:q("Robin asks what you want to know before you apply.",
   ["How many dogs at a time?","done","Robin finds out: two small dogs at a time."],
   ["Can someone show me the route first?","shown","Robin sets up a practice walk before your first day."]),
  fix:q("The first job starts before your bus runs. What now?",
   ["Look at the other jobs again","ask","You find the dog walker job. It fits your weekends."],
   ["Ask Robin to help me compare","help","Robin makes a chart: what you like, when you are free and how you get there."]),
  done:end("You chose a job that fits you and asked a useful question about the work."),
  shown:end("Asking to try the route first is a smart way to get ready for a new job."),
  help:end("You compared jobs with support and found one that fits your interests, your time and your ride.")});

 add("application","job","Fill out a job application","office",["Jamie"],
  "Application · Name, phone, past work, references, when you can work.",{
  start:q("The form asks when you can work. You can work weekdays after 10 am. What do you write?",
   ["Weekdays after 10 am","reference","Honest times help the manager plan your shifts."],
   ["Any time","fix","The manager might schedule you at 7 am."]),
  reference:q("The form asks for a reference. Who could you list?",
   ["My job coach or a past supervisor","done","A reference is someone who knows how you work."],
   ["Ask Jamie what a reference means","explained","Jamie explains. You list the leader from your volunteer job."]),
  fix:q("You wrote any time, but you cannot work before 10. What can you do?",
   ["Change it to weekdays after 10 am","reference","Now the form matches your real schedule."],
   ["Ask someone to check the form with me","help","Jamie reads each part with you before you hand it in."]),
  done:end("Your application is complete and honest."),
  explained:end("Asking what a word means is how you fill out a form correctly."),
  help:end("You handed in a correct form. Many people ask someone to check before they apply.")});

 add("interview","job","Answer interview questions","office",["Pat"],
  "Interview · Pat is the store manager. The job is stocking shelves.",{
  start:q("Pat says, “Tell me about yourself.” What do you share?",
   ["Something I like about working","questions","You say you like keeping things neat. Pat nods."],
   ["Everything about my week","fix","Pat glances at the clock. Interview answers are short."]),
  questions:q("Pat asks, “Do you have any questions for me?”",
   ["What does a normal day look like?","done","Pat explains the tasks. You know what to expect."],
   ["Can I have written steps when I start?","asked","Pat says yes. Asking for what helps you is called asking for an accommodation."]),
  fix:q("Pat asks, “What do you enjoy about work?”",
   ["Give one short answer","questions","You say you like finishing a task. Pat writes it down."],
   ["Ask for a moment to think","help","Pat waits. You take a breath and say you like organizing."]),
  done:end("You answered clearly and asked a good question about the job."),
  asked:end("You told Pat what helps you work well. That is a strong way to end an interview."),
  help:end("Taking a moment to think is fine in an interview. A short, clear answer works well.")});

 add("first-day","work","My first day at work","store",["Walt","Lee"],
  "First day · Start 9 am. Supervisor: Walt. Break room in the back.",{
  start:q("You arrive at 8:55. Where do you go first?",
   ["Find Walt and say hello","tour","Walt says, “Welcome! Let me show you around.”"],
   ["Start stocking a shelf on my own","fix","A coworker asks who you are. Nobody knew you had started."]),
  tour:q("Walt shows you the break room. You don’t know where to put your coat.",
   ["Ask where my things go","done","Walt shows you a locker for your coat and bag."],
   ["Keep my coat on","warm","It gets warm. Tomorrow you can ask where coats go."]),
  fix:q("What do you do now?",
   ["Introduce myself and ask for Walt","tour","The coworker walks you to Walt."],
   ["Wait by the door","help","Walt finds you and explains: check in with him first each day."]),
  done:end("You checked in and asked a question early. That makes the first day easier."),
  warm:end("You got through the day. Asking questions early helps next time."),
  help:end("Now you know the routine: check in with your supervisor before you start.")});

 add("directions","work","Follow three-step directions","warehouse",["Pat"],
  "Task · Fold the towels. Stack them by color. Put the stacks on the cart.",{
  start:q("Pat gives three steps quickly. You only remember the first one. What do you do?",
   ["Ask Pat to say the steps again","remember","Pat repeats the steps more slowly."],
   ["Start folding and guess the rest","fix","You fold the towels but put every color in one pile."]),
  remember:q("How will you remember all three steps?",
   ["Ask for the steps written down","done","Pat writes a short list. You check off each step."],
   ["Repeat the steps back to Pat","said","You say them back. Pat says you have it."]),
  fix:q("Pat sees the mixed pile. What do you do?",
   ["Ask which step I missed","remember","Pat says: stack by color. Now you know all the steps."],
   ["Ask Pat to show me one stack","help","Pat makes one stack. You copy it."]),
  done:end("A written list helps you finish every step on your own."),
  said:end("Repeating directions back is a quick way to check you understood."),
  help:end("Watching one example and copying it is a good way to learn a new task.")});

 add("early","work","I finished my task early","store",["Walt"],
  "Task list · 1 Face the cereal shelf. 2 Wipe the counter. 3 Check with Walt.",{
  start:q("You finish your task 20 minutes early. What do you do?",
   ["Tell Walt I finished and ask what is next","shelf","Walt says, “Thanks! Can you face the cereal shelf?”"],
   ["Sit in the break room","fix","Walt looks for you. It is not your break time yet."]),
  shelf:q("You are not sure what “face the shelf” means.",
   ["Ask Walt to show me","done","Walt pulls boxes to the front edge so the shelf looks full. You do the next one."],
   ["Look at a shelf that is already done","copied","You see the boxes lined up at the front and copy it."]),
  fix:q("Walt asks if you are finished. What do you say?",
   ["Yes. What should I do next?","shelf","Walt gives you a new task."],
   ["I wasn’t sure what to do","help","Walt says, “When you finish, check the task list or ask me.”"]),
  done:end("You told your supervisor you were done and learned a new task."),
  copied:end("Looking at a finished example is a good way to work out a new task."),
  help:end("Now you have a plan for extra time: check the list, then check with your supervisor.")});

 add("mistake","work","I made a mistake at work","store",["Morgan"],
  "Price labels · Soup $2. You put $20 on six cans.",{
  start:q("You notice you put the wrong price label on six cans. What do you do?",
   ["Tell my supervisor","fix-it","Morgan says, “Thanks for telling me. Let’s fix it.”"],
   ["Hide the cans in the back","fix","A customer finds a can with the wrong price."]),
  "fix-it":q("How do you fix it?",
   ["Peel off the labels and put on new ones","done","All six cans now show $2."],
   ["Ask Morgan to check the first one","checked","Morgan says it looks right. You do the other five."]),
  fix:q("The customer is confused about the price. What now?",
   ["Get my supervisor","help","Morgan helps the customer. Later you fix the labels together."],
   ["Say I made a mistake and ask Morgan for help","fix-it","Morgan thanks you for being honest."]),
  done:end("You told someone and fixed it. Everyone makes mistakes at work."),
  checked:end("Checking the first one before doing the rest saves time."),
  help:end("Getting help quickly fixed the problem for the customer and for you.")});

 add("coworker","work","A coworker keeps teasing me","warehouse",["Casey"],
  "Break room · Casey jokes about how slowly you work.",{
  start:q("Casey keeps joking about how slowly you work. It bothers you. What do you do?",
   ["Calmly ask Casey to stop","again","You say, “Please stop. I don’t like that.” Casey shrugs."],
   ["Yell at Casey","fix","Other people stare. Now the problem is bigger."]),
  again:q("The next day Casey does it again.",
   ["Tell my supervisor what happened","done","Your supervisor says they will talk to Casey. That is their job."],
   ["Write down what happened and when","notes","Notes help you explain it clearly to your supervisor."]),
  fix:q("You feel upset. What can you do now?",
   ["Take a short break to calm down","help","After a break, you tell your supervisor what happened."],
   ["Say sorry for yelling and say what bothered me","again","Casey says sorry too, but later teases you again."]),
  done:end("You stood up for yourself and got the right person involved."),
  notes:end("Writing down what happened helps a supervisor understand and act."),
  help:end("A break helped you calm down. Then you told your supervisor. That keeps you safe and professional.")});

 add("customer","work","Help a customer","store",["Rosa"],
  "Store map · Bread is in aisle 4.",{
  start:q("Rosa, a customer, asks where the bread is. You know it is in aisle 4.",
   ["Say “Aisle 4” and point","walk","Rosa thanks you and looks toward aisle 4."],
   ["Keep working and don’t answer","fix","Rosa asks again, a little louder."]),
  walk:q("Rosa uses a cane and says the aisle is far. What do you do?",
   ["Walk with her to aisle 4","done","Rosa finds her bread. Showing the way is good customer service."],
   ["Ask if she would like me to bring it","brought","Rosa says yes, please. You bring her the bread."]),
  fix:q("What now?",
   ["Say sorry and tell her aisle 4","walk","Rosa smiles and says thank you."],
   ["Say “Let me get someone to help you”","help","A coworker helps Rosa right away."]),
  done:end("You helped a customer find what she needed."),
  brought:end("Asking how someone wants help is respectful and helpful."),
  help:end("Getting someone else to help is fine. Next time you can answer or get help right away.")});

 add("sick","work","Call in sick","home",["Walt"],
  "Schedule · Shift today 10 am. Call Walt if you can’t work.",{
  start:q("You wake up with a fever. Your shift starts at 10. What do you do?",
   ["Call my supervisor before my shift","call","Walt answers the phone."],
   ["Just don’t go","fix","At 10:15 Walt calls you. He was worried."]),
  call:q("What do you tell Walt?",
   ["I’m sick and can’t work today","done","Walt says to feel better. He finds someone to cover."],
   ["Ask if I need a doctor’s note","note","Walt says to bring one if you are out more than two days."]),
  fix:q("Walt asks what happened. What do you say?",
   ["I’m sick. Sorry I didn’t call","help","Walt says, “Next time, call before your shift starts.”"],
   ["Ask who I should call next time","help","Walt gives you the number to call."]),
  done:end("You called before your shift. Your team could plan."),
  note:end("You know the rule for doctor’s notes. Rest and get well."),
  help:end("If you can’t work, call before your shift. Now you know who to call.")});

 add("safety","work","Stay safe at work","warehouse",["Drew"],
  "Safety sign · Ask for help with anything over 30 pounds.",{
  start:q("A heavy box needs to go on a high shelf. What do you do?",
   ["Ask Drew to help me","stool","Drew says, “Good call. Let’s use the step stool.”"],
   ["Lift it over my head alone","fix","The box slips. You catch it, but your back hurts."]),
  stool:q("The step stool wobbles.",
   ["Tell Drew the stool is wobbly","done","Drew gets a safe stool and reports the broken one."],
   ["Put the box on a lower shelf for now","lower","Drew agrees and finds a safe way later."]),
  fix:q("Your back hurts. What do you do?",
   ["Tell my supervisor I got hurt","help","Your supervisor helps you rest and fills out an injury report."],
   ["Keep working and say nothing","help","The pain gets worse. Telling your supervisor is the safe choice."]),
  done:end("You asked for help and spoke up about broken equipment. That keeps everyone safe."),
  lower:end("Choosing a safer spot until help comes is a good decision."),
  help:end("Always tell your supervisor if you get hurt at work, even if it seems small.")});

 add("paystub","money","Check my pay","office",["Jamie"],
  "Pay stub · Hours: 20. Rate: $16 an hour. Before taxes: $320.",{
  start:q("Your schedule says you worked 22 hours. Your pay stub says 20. What do you do?",
   ["Ask payroll to check my hours","found","Jamie in payroll looks at your timesheet."],
   ["Ignore it","fix","You get paid for fewer hours than you worked."]),
  found:q("Jamie sees you clocked out twice but it didn’t save.",
   ["Ask how it will be fixed","done","Jamie adds the 2 hours. It will be on your next check."],
   ["Ask how to check my hours each week","learned","Jamie shows you where to see your hours."]),
  fix:q("Later you notice your money is short. What now?",
   ["Bring my schedule to my supervisor","found","Your supervisor sends you to Jamie in payroll."],
   ["Ask my job coach to help me check","help","Your job coach helps you compare your hours and talk to payroll."]),
  done:end("You noticed a problem with your pay and got it fixed."),
  learned:end("Checking your hours each week helps you catch mistakes early."),
  help:end("With support, you checked your hours and got paid for all of your work.")});

 add("bank","money","Deposit my paycheck","bank",["Jordan"],
  "Bank window · Bring your check, bank card and ID.",{
  start:q("You want to put your paycheck in the bank. What do you bring?",
   ["My check, bank card and ID","cash","Jordan, the teller, says you have everything."],
   ["Just the check","fix","Jordan asks for your ID."]),
  cash:q("Jordan asks, “Would you like any cash back?”",
   ["No, all of it in my account","done","Jordan gives you a receipt that shows the deposit."],
   ["Yes, $20 please","twenty","Jordan gives you $20 and a receipt. You put the money away before leaving the window."]),
  fix:q("You don’t have your ID. What now?",
   ["Ask what else I can use","help","Jordan says you can use the ATM with your card, or come back with your ID."],
   ["Come back later with my ID","help","Jordan says the bank is open until 5."]),
  done:end("Your paycheck is in your account and you have a receipt."),
  twenty:end("You took out only what you need and kept your money safe."),
  help:end("Now you know what to bring to the bank next time.")});

 add("pharmacy","money","Pick up my medicine","store",["Pat"],
  "Pharmacy · Check the name on the bag before you leave.",{
  start:q("The pharmacy bag has a different name on it. What do you do?",
   ["Tell the pharmacist the name is wrong","questions","Pat finds your bag. Good catch."],
   ["Take it anyway","fix","That medicine is for someone else. It could hurt you."]),
  questions:q("Pat asks if you have questions about your medicine.",
   ["Ask when I should take it","done","Pat says once a day with food and writes it on the label."],
   ["Ask what to do if it makes me feel sick","asked","Pat says to call the pharmacy or your doctor."]),
  fix:q("At home you notice the wrong name. What now?",
   ["Don’t take it. Call the pharmacy","help","The pharmacy fixes it and you get your own medicine."],
   ["Ask my support person to help","help","Your support person calls the pharmacy with you."]),
  done:end("You checked the name and know how to take your medicine."),
  asked:end("You know who to call if your medicine causes a problem."),
  help:end("Never take medicine with someone else’s name. You handled it safely.")});

 add("doctor","health","Tell the doctor how I feel","clinic",["Riley","Lee"],
  "Clinic · Your stomach has hurt for three days.",{
  start:q("The doctor asks why you came in today.",
   ["Say my stomach has hurt for three days","words","The doctor asks a few more questions."],
   ["Say I’m fine","fix","The doctor can’t help if they don’t know what is wrong."]),
  words:q("The doctor uses a word you don’t know.",
   ["Ask the doctor to explain another way","done","The doctor explains with simple words and a picture."],
   ["Ask for it written down","written","The doctor writes it down so you can read it again later."]),
  fix:q("The doctor asks again kindly. What do you do?",
   ["Point to where it hurts","words","The doctor understands where the pain is."],
   ["Ask my support person to help me explain","help","Your support person helps, and you still answer for yourself."]),
  done:end("You told the doctor what was wrong and made sure you understood."),
  written:end("Having it written down helps you remember what the doctor said."),
  help:end("You can use pointing, pictures or a support person to tell a doctor how you feel.")});

 add("allergy","health","Order food with an allergy","cafe",["Morgan"],
  "Menu · Cookie $2. Ingredients not listed.",{
  start:q("You are allergic to peanuts. The menu doesn’t say what is in the cookie.",
   ["Ask if it has peanuts","unsure","Morgan says, “Let me check.”"],
   ["Order it and hope","fix","You take a bite. Your lips start to tingle."]),
  unsure:q("Morgan is still not sure.",
   ["Choose something else","done","You choose the fruit cup. It is safe for you."],
   ["Ask to see the ingredient list","label","The label says “may contain peanuts.” You choose something else."]),
  fix:q("Your lips are tingling. What do you do?",
   ["Tell someone right away and follow my allergy plan","help","Staff call 911 and help you follow your plan."],
   ["Wait to see if it gets better","help","Allergy signs can get worse fast. Tell someone and follow your plan now."]),
  done:end("You asked first and chose food that is safe for you."),
  label:end("Reading the label helped you stay safe."),
  help:end("With an allergy, ask before you eat. If you feel signs, tell someone and follow your plan right away.")});

 add("missed-stop","health","I missed my bus stop","bus",["Drew"],
  "Bus 8 · Your stop: Main Street.",{
  start:q("You look up and see you passed your stop. What do you do?",
   ["Ring the bell and get off at the next stop","new-stop","You get off one stop past Main Street."],
   ["Stay on and hope it turns back","fix","The bus keeps going away from home."]),
  "new-stop":q("You are at a stop you don’t know.",
   ["Check the map on my phone","done","Main Street is a five-minute walk back."],
   ["Call my trusted person","called","You stay at the stop while you make a plan together."]),
  fix:q("What now?",
   ["Ask the driver for help","help","Drew tells you which bus goes back to Main Street."],
   ["Get off at the next stop and call someone","new-stop","You get off and call your trusted person."]),
  done:end("You noticed, got off safely and found your way."),
  called:end("Calling someone you trust from a safe place is a good plan."),
  help:end("Bus drivers can help you get back on track.")});

 add("scam","people","A message asks for my card number","home",["Taylor"],
  "Text message · “You won $500! Send your bank card number to claim it.”",{
  start:q("You get this message from a number you don’t know. What do you do?",
   ["Don’t reply. Show someone I trust","block","Taylor says, “That is a scam. Real prizes don’t ask for your card number.”"],
   ["Send my card number","fix","Now a stranger has your card number."]),
  block:q("What else can you do?",
   ["Block the number","done","You won’t get messages from that number again."],
   ["Delete the message","deleted","The message is gone. You did not share anything."]),
  fix:q("What do you do now?",
   ["Call my bank right away","help","The bank stops the card and sends you a new one."],
   ["Tell my support person","help","Your support person helps you call the bank."]),
  done:end("You spotted a scam and protected your money."),
  deleted:end("Never share your card number in a message. You kept it private."),
  help:end("Acting fast protected your money. Next time, check with someone before replying.")});

 add("stranger","people","Someone at my door","home",["Casey"],
  "Apartment · Front desk phone: on the fridge.",{
  start:q("Someone you don’t know knocks. They say they need to check your water.",
   ["Ask for ID through the door","id","They hold up a card."],
   ["Let them in","fix","They walk around your apartment. You feel unsure."]),
  id:q("You are still not sure the card is real.",
   ["Call the front desk to check","done","The desk says no one was sent today. You keep the door closed."],
   ["Ask them to come back when my staff are here","later","They say okay and leave."]),
  fix:q("You feel unsure. What do you do?",
   ["Ask them to leave and call the front desk","help","The desk sends someone to check."],
   ["Call someone I trust","help","Your trusted person stays on the phone and calls the desk."]),
  done:end("You checked before opening the door. Your home stayed safe."),
  later:end("You can ask people to come back when you have support."),
  help:end("If you feel unsafe, ask the person to leave and get help. You can always say no.")});

 add("space","people","Someone wants a hug","warehouse",["Alex"],
  "Work · You like high fives, not hugs.",{
  start:q("Alex from work goes to hug you. You don’t like hugs. What do you do?",
   ["Say “I’d rather do a high five”","later","Alex says okay and gives you a high five."],
   ["Hug even though I don’t want to","fix","You feel uncomfortable."]),
  later:q("Later, Alex starts to hug you again.",
   ["Remind Alex: no hugs, please","done","Alex says sorry and remembers."],
   ["Tell my supervisor if it keeps happening","told","Your supervisor helps everyone respect your choice."]),
  fix:q("You felt uncomfortable. What can you do next time?",
   ["Say no thanks before it happens","help","Alex respects your choice the next day."],
   ["Tell someone I trust how I felt","help","Your trusted person helps you plan what to say."]),
  done:end("Your body, your choice. You told Alex what you are comfortable with."),
  told:end("If someone keeps ignoring your choice, telling a supervisor is the right step."),
  help:end("You can say no to touch at any time, even with friends and coworkers.")});

 add("heavy-box","work","A box is too heavy","warehouse",["Drew"],
  "Stockroom · Move the boxes to the back shelf. The cart is by the door.",{
  start:q("Drew asks you to move boxes to the back shelf. One box is very heavy. What do you do?",
   ["Get the cart by the door","cart","The cart rolls the heavy box easily."],
   ["Lift it fast with my back bent","fix","Your back hurts when you lift it."]),
  cart:q("The last box goes on a high shelf. What next?",
   ["Ask Drew where heavy boxes go","low","Drew says heavy boxes go on the bottom shelf."],
   ["Ask a coworker to lift it with me","team","You lift it together, slowly and safely."]),
  fix:q("Your back hurts. What now?",
   ["Stop and tell Drew","help","Drew thanks you for telling him and gets the cart."],
   ["Ask what the safe way is","help","Drew shows you: use the cart, or bend your knees and keep the box close."]),
  low:end("Heavy things go low. You used the cart and asked. That is working safely."),
  team:end("Two people made a heavy job safe. Asking for help is part of the job."),
  help:end("Telling someone right away when you get hurt keeps you and others safe.")});

 add("high-shelf","town","I can’t reach the shelf","store",["Casey"],
  "Grocery store · The cereal you want is on the top shelf.",{
  start:q("The cereal you want is on the top shelf. You can’t reach it. What do you do?",
   ["Ask a store worker for help","asked","Casey says, “Sure, I can get that for you.”"],
   ["Climb on the bottom shelf","fix","The shelf wobbles. It isn’t safe."]),
  asked:q("Casey hands you the cereal. You also need rice.",
   ["Ask where the rice is","aisle","Casey says, “Aisle 4, by the beans.”"],
   ["Say thank you and look for it myself","look","You find the rice and check off your list."]),
  fix:q("The shelf wobbled. What now?",
   ["Step down and ask a worker","asked","Casey gets the cereal down for you."],
   ["Pick a cereal I can reach","reach","You choose another cereal you like on a lower shelf."]),
  aisle:end("Store workers are there to help. Asking saved you time."),
  look:end("You asked for help when you needed it and did the rest yourself."),
  reach:end("Choosing what you can reach safely is a good plan too.")});

 add("checkout","town","Pay at the checkout","checkout",["Casey"],
  "Checkout · Your total is $12.50. You have a $20 bill.",{
  start:q("Casey scans your food. “That’s $12.50,” she says. You have a $20 bill. What do you do?",
   ["Hand over the $20 and wait for change","change","Casey gives you $7.50 and a receipt."],
   ["Pay and walk away right away","fix","Casey calls out, “Wait, your change!”"]),
  change:q("You have your change and receipt. What next?",
   ["Count my change and say thanks","counted","$5 and $2.50 makes $7.50. It is all there."],
   ["Ask for a bag","bag","Casey puts your food in a bag."]),
  fix:q("Casey is holding your change. What now?",
   ["Go back and get my change","change","Casey hands you $7.50 and a receipt."],
   ["Ask Casey to help me count it","helped","Casey counts it with you: $7.50."]),
  counted:end("You paid, waited and checked your change."),
  bag:end("You paid, got your change and asked for what you needed."),
  helped:end("Asking for help counting your change is always okay.")});

 add("laundromat","town","Someone’s clothes are in the washer","laundromat",["Dana"],
  "Laundromat · Every washer is busy. One has finished, but clothes are still inside.",{
  start:q("Every washer is busy. One has finished, but someone’s clothes are still inside. What do you do?",
   ["Wait a few minutes or ask the attendant","wait","Dana, the attendant, says a washer will open in 5 minutes."],
   ["Pull their clothes out onto the floor","fix","The owner comes back and is upset."]),
  wait:q("A washer opens. How much soap do you use?",
   ["Read the line on the cap and use that much","right","Your clothes wash clean."],
   ["Ask Dana how much to use","asked","Dana shows you the line on the cap."]),
  fix:q("The owner is upset. What now?",
   ["Say sorry and help pick up the clothes","wait","The owner says thanks. A washer opens soon after."],
   ["Ask Dana what to do next time","learn","Dana says to wait or ask her. She can help."]),
  right:end("You waited your turn and used the right amount of soap."),
  asked:end("Asking how much soap to use is a smart move. Too much soap makes a mess."),
  learn:end("Other people’s things stay where they are. Wait or ask the attendant.")});

 add("library-card","town","Get a library card","library",["Pat"],
  "Library desk · Bring an ID and something with your address on it.",{
  start:q("You want a library card. Pat, the librarian, asks for an ID and something with your address. What do you show?",
   ["My ID and a letter with my address","pin","Pat says that works and starts your card."],
   ["I don’t have anything with my address","fix","Pat says there are other ways."]),
  pin:q("Pat asks you to make a 4-number PIN for your card.",
   ["Pick numbers I can remember and keep them private","done","Your card is ready to use."],
   ["Ask Pat what a PIN is for","explained","Pat says the PIN keeps your account safe."]),
  fix:q("You don’t have mail with your address. What now?",
   ["Ask what else I can use","other","Pat says a bill, a bank statement or your lease works."],
   ["Ask if I can come back later","later","Pat says yes, and writes down what to bring."]),
  done:end("You have a library card. You can borrow books, movies and use the computers."),
  explained:end("Now you know why the PIN matters. Keep it private, like a bank PIN."),
  other:end("There is usually more than one way. Asking found it."),
  later:end("Coming back with the right papers is a good plan.")});

 add("elevator","town","The elevator is out of order","library",["Pat","Lee"],
  "Library · Your class is on the second floor. The elevator has an “Out of order” sign.",{
  start:q("Your class is on the second floor. The elevator has an “Out of order” sign. Stairs are not safe for you. What do you do?",
   ["Ask the librarian for another way","asked","Pat says there is another elevator at the back."],
   ["Try the stairs anyway","fix","Halfway up, you don’t feel safe."]),
  asked:q("Lee also needs the elevator. Lee looks unsure.",
   ["Tell Lee about the back elevator","together","You and Lee go up together."],
   ["Ask Pat to tell the class you are coming","told","Pat calls upstairs. The class waits for you."]),
  fix:q("You don’t feel safe on the stairs. What now?",
   ["Go back down and ask for help","asked","Pat tells you about the back elevator."],
   ["Call the class leader","moved","The class leader moves the class to a room downstairs."]),
  together:end("You asked for access and shared what you learned with Lee."),
  told:end("Telling people what you need helps them plan for you."),
  moved:end("Speaking up got the class moved. You have a right to get in.")});

 const placeKinds=["street","park","bus","home","cafe","kitchen","store","checkout","warehouse","library","laundromat","garden","office","classroom","bank","clinic"];
 const api={groups,stories,placeKinds};
 if(typeof module!=="undefined")module.exports=api;
 else globalThis.jobCommunity=api;
 return api;
})();
