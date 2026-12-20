/** Work and community practice: short branching scenarios for adults with IDD. Every story has a
 * repair route and a supported route, no score and no wrong person. Pure data; validated by engine.js. */
const jobCommunity=(()=>{
 "use strict";
 const groups=[
  ["job","Getting a job","Find a job that fits, fill out forms and interview."],
  ["work","On the job","First days, directions, mistakes, coworkers and customers."],
  ["money","Money and errands","Pay, banking and picking up medicine."],
  ["health","Health","Doctors, dentists, medicine and allergies."],
  ["travel","Getting around","Buses, rides and finding your way."],
  ["emergency","Emergencies","911, fire alarms, getting lost and storms. Practice only: never call 911 to test it."],
  ["friends","Friends and dating","Making friends, asking someone out, first dates and fixing problems."],
  ["town","Around town","Shopping, paying, laundry and the library."],
  ["rights","Rights at work","Breaks, pay, asking for what you need and being treated fairly."],
  ["coworkers","Getting along at work","Small talk, lunch, shared spaces, feedback and disagreements."],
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

 add("missed-stop","travel","I missed my bus stop","bus",["Drew"],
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

 // ── Job tracks: each track has a work routine in My day and three on-the-job stories. ──
 const tracks=[
  ["food","Food service","Wash dishes, prep food and stay safe in a busy kitchen.","dish-station","kitchen",["Morgan"]],
  ["retail","Retail and stocking","Stock shelves, help shoppers and keep aisles safe.","stock-shelves","store",["Casey"]],
  ["custodial","Custodial","Clean safely, follow the checklist and use the right supplies.","clean-restroom","hallway",["Walt"]],
  ["office","Office and mailroom","Sort mail, answer the phone and use office machines.","sort-mail","mailroom",["Pat"]],
  ["landscaping","Landscaping","Mow, rake and work safely outside.","mow-lawn","yard",["Drew"]]
 ];
 add("food-gloves","food","Clean hands, clean gloves","kitchen",["Morgan"],"Kitchen · You are making sandwiches for the lunch line.",{
  start:q("You stop to check a text on your phone. Now you need to go back to making sandwiches. What do you do?",
   ["Wash my hands and put on new gloves","clean","Clean hands and new gloves keep the food safe."],
   ["Keep the same gloves on","fix","Morgan says, “Phones carry germs. Please change your gloves.”"]),
  clean:q("Morgan asks if you can work faster.",
   ["Say, “Sure. Should I skip anything?”","ask","Morgan says, “Never skip hand washing. Just keep going.”"],
   ["Speed up but keep the steps in order","steady","Your sandwiches are fast and safe."]),
  fix:q("Morgan asked you to change your gloves. What now?",
   ["Wash my hands and change gloves","clean","Morgan says thanks."],
   ["Ask when I need to change them","learn","Morgan says: after your phone, your face, trash or raw meat."]),
  ask:end("Asking what matters most helped you work faster without skipping safety."),
  steady:end("Fast and safe is the goal. Keeping the steps in order did both."),
  learn:end("Now you know when to change gloves. That keeps customers safe.")});
 add("food-hot","food","A hot pan","kitchen",["Morgan"],"Kitchen · A pan just came out of the oven.",{
  start:q("You need to move a pan that just came out of the oven. What do you do?",
   ["Use an oven mitt or dry towel","mitt","You move the pan safely."],
   ["Grab it with my bare hand","fix","Ouch! The handle is hot."]),
  mitt:q("Morgan is standing right behind you. You are carrying the hot pan.",
   ["Say “Behind you, hot!”","warn","Morgan steps aside."],
   ["Walk past without saying anything","bump","Morgan turns and almost bumps into you."]),
  fix:q("Your hand hurts. What now?",
   ["Run it under cool water and tell Morgan","report","Morgan checks your hand and writes it down."],
   ["Hide it and keep working","report","Morgan sees your face and asks what happened. You tell her."]),
  warn:end("Saying “Behind you, hot!” is how kitchen workers keep each other safe."),
  bump:end("Close call. Next time, say “Behind you, hot!” before you walk past."),
  report:end("Tell your supervisor about any burn or cut, even a small one.")});
 add("food-rush","food","The lunch rush","cafe",["Morgan"],"Café · Lunch orders are piling up.",{
  start:q("Lunch orders are piling up and you feel stressed. What do you do?",
   ["Take a slow breath and do one order at a time","calm","You finish the first order."],
   ["Try to do three orders at once","fix","You mix up two orders."]),
  calm:q("Morgan asks you to stock cups while you wait for the next order.",
   ["Stock the cups","help","The cups are full when the next customer needs one."],
   ["Ask which job comes first","first","Morgan says, “Orders first, cups when you have a minute.”"]),
  fix:q("Two orders got mixed up. What now?",
   ["Tell Morgan and fix them together","help","Morgan helps you sort them out."],
   ["Ask for a break to calm down","break","Morgan says, “Take two minutes, then come back.”"]),
  help:end("Doing one thing at a time and telling your team when something goes wrong gets you through a rush."),
  first:end("Asking which job comes first is smart when everything feels urgent."),
  break:end("A short break to calm down is okay. You came back ready to work.")});

 add("retail-find","retail","A shopper can’t find something","store",["Casey"],"Grocery store · You are stocking shelves.",{
  start:q("A shopper asks you, “Where is the peanut butter?” What do you do?",
   ["Say “Follow me” and walk them there","walk","You take them to aisle 5."],
   ["Keep stocking and say “I don’t know”","fix","The shopper looks frustrated."]),
  walk:q("The shopper also asks if you have a bigger jar.",
   ["Check the shelf and the stockroom list","check","You find a big jar on the top shelf."],
   ["Ask Casey to help","casey","Casey says the big jars come in on Friday."]),
  fix:q("The shopper is still looking. What now?",
   ["Say “Sorry, let me find out” and ask Casey","casey","Casey tells you it’s in aisle 5."],
   ["Point to the sign above the aisles","sign","The shopper finds it."]),
  check:end("Helping a shopper is part of the job, even when you are busy stocking."),
  casey:end("If you don’t know, asking a coworker is the right move."),
  sign:end("The aisle signs help shoppers. Next time, you could walk them there.")});
 add("retail-spill","retail","A spill in the aisle","store",["Casey"],"Grocery store · A jar of sauce broke in aisle 3.",{
  start:q("A jar of sauce broke in aisle 3. Glass and sauce are on the floor. What do you do?",
   ["Stay by the spill and call for help","stay","Casey brings a wet floor sign and the cleanup kit."],
   ["Walk away and keep stocking","fix","A shopper almost slips."]),
  stay:q("A shopper wants to walk through the mess.",
   ["Say, “Please go around. It’s slippery.”","warn","The shopper goes around."],
   ["Pick up the glass with my hands","glass","Casey says, “Stop. Use the broom and dustpan, never your hands.”"]),
  fix:q("A shopper almost slipped. What now?",
   ["Go back, stay by the spill and call for help","stay","Casey comes with the sign."],
   ["Tell Casey right away","told","Casey thanks you and gets the sign."]),
  told:end("Telling a coworker about a spill right away gets it cleaned before anyone falls."),
  warn:end("Keeping people away from a spill until it is cleaned stops falls."),
  glass:end("Never pick up broken glass with your hands. Use a broom, a dustpan and gloves.")});
 add("retail-dates","retail","Old milk in the back","store",["Casey"],"Grocery store · You are filling the milk cooler.",{
  start:q("You are filling the milk cooler. Where do the new cartons go?",
   ["Behind the older ones","rotate","The older milk will sell first."],
   ["In front of the older ones","fix","Casey says the older milk will go bad in the back."]),
  rotate:q("You find a carton with yesterday’s date on it.",
   ["Take it out and tell Casey","pulled","Casey thanks you and marks it as waste."],
   ["Ask Casey what to do with it","asked","Casey says out-of-date items go in the waste bin and get written down."]),
  asked:end("When you’re not sure what to do with old food, asking is the safe choice."),
  fix:q("Casey explains: oldest in front, newest in back. What now?",
   ["Move the old cartons to the front","rotate","Now the oldest milk is in front."],
   ["Ask Casey to show me once","shown","Casey shows you one row, then you do the rest."]),
  pulled:end("Checking dates and moving old items to the front keeps shoppers safe."),
  shown:end("Asking to see it once is a great way to learn a new task.")});

 add("cust-chemicals","custodial","Two cleaners","hallway",["Walt"],"Supply closet · You have bleach and a glass cleaner.",{
  start:q("You think mixing two cleaners would make them stronger. What do you do?",
   ["Never mix cleaners. Use one at a time","safe","Mixing cleaners can make a dangerous gas."],
   ["Pour them together in one bucket","fix","Walt says, “Stop! That can make a gas that hurts your lungs.”"]),
  safe:q("You aren’t sure which cleaner is for the mirrors.",
   ["Read the label","label","The label says “glass and mirrors.”"],
   ["Ask Walt","asked","Walt shows you the glass cleaner and its label."]),
  asked:end("Asking which cleaner to use is always okay. Walt would rather you ask."),
  fix:q("Walt stopped you. What now?",
   ["Open a window, leave the closet and tell Walt","air","Walt airs out the room and shows you the right way."],
   ["Ask Walt which cleaner to use","label","Walt says, “One cleaner at a time. Read the label.”"]),
  label:end("Reading the label tells you what a cleaner is for and how to use it safely."),
  air:end("Getting fresh air and telling your supervisor right away was the safe choice.")});
 add("cust-wet-floor","custodial","Mopping the hallway","hallway",["Walt"],"Hallway · You are about to mop.",{
  start:q("You are about to mop the hallway. What do you do first?",
   ["Put up the wet floor sign","sign","People can see the floor is wet."],
   ["Start mopping right away","fix","Someone walks through and slips a little."]),
  sign:q("You finish mopping. The floor is still wet.",
   ["Leave the sign until it is dry","dry","Nobody slips."],
   ["Take the sign with me now","early","Walt says, “Leave it until the floor is dry.”"]),
  fix:q("Someone slipped a little. What now?",
   ["Ask if they are okay and tell Walt","told","They are okay. Walt writes it down."],
   ["Put up the sign now","sign","Now people can see the floor is wet."]),
  dry:end("The sign stays until the floor is dry. That prevents falls."),
  early:end("Wet floors are slippery until they dry. Leave the sign up."),
  told:end("Telling your supervisor when someone slips is important, even if they are okay.")});
 add("cust-checklist","custodial","I ran out of time","hallway",["Walt"],"Hallway · Your shift ends in 10 minutes.",{
  start:q("Your shift ends in 10 minutes. You haven’t cleaned room 3 yet. What do you do?",
   ["Tell Walt what is not done","tell","Walt says he will put it first on tomorrow’s list."],
   ["Check it off anyway","fix","The next day, Walt sees room 3 was not cleaned."]),
  tell:q("Walt asks what slowed you down.",
   ["Explain the spill that took extra time","explain","Walt says that makes sense."],
   ["Ask how to plan my time better","plan","Walt suggests doing the biggest rooms first."]),
  fix:q("Walt asks why room 3 was checked off. What do you say?",
   ["Tell the truth and say sorry","honest","Walt thanks you for being honest."],
   ["Blame someone else","blame","Walt says it’s better to be honest, even when it’s hard."]),
  explain:end("Telling your supervisor what isn’t done is honest and helps the team plan."),
  plan:end("Asking how to plan better shows you want to grow at your job."),
  honest:end("Honesty builds trust at work, even after a mistake."),
  blame:end("Blaming others hurts trust. Owning a mistake is always better.")});

 add("office-phone","office","Answer the work phone","mailroom",["Pat"],"Front desk · The phone rings.",{
  start:q("The work phone rings. What do you say?",
   ["“Good morning, Riverside Office. This is me. How can I help?”","greet","The caller asks for Pat."],
   ["“What?”","fix","The caller sounds confused."]),
  greet:q("Pat is in a meeting. What do you do?",
   ["Take a message: name, number and reason","message","You write it down and read the number back."],
   ["Say “She’s busy” and hang up","rude","The caller has to call back."]),
  fix:q("The caller sounds confused. What now?",
   ["Start again with a friendly greeting","greet","The caller asks for Pat."],
   ["Ask Pat for a phone script","script","Pat gives you a card with what to say."]),
  message:end("A good message has a name, a phone number and why they called. Reading it back checks it is right."),
  rude:end("Taking a message is polite and helps Pat call back."),
  script:end("A phone script makes answering easier every time.")});
 add("office-mail","office","Mail for someone else","mailroom",["Pat"],"Mailroom · You are sorting today’s mail.",{
  start:q("You find a letter for someone who doesn’t work in your office. What do you do?",
   ["Put it in the “wrong address” bin","bin","It will go back to the post office."],
   ["Open it to see who it is for","fix","Pat says, “Never open other people’s mail.”"]),
  bin:q("A package is too big for the mailbox.",
   ["Bring it to the front desk and leave a note","note","The person picks it up later."],
   ["Leave it on the floor","floor","Someone trips on it."]),
  fix:q("Pat reminded you about private mail. What now?",
   ["Say sorry and put it in the right bin","bin","Pat says thanks."],
   ["Ask Pat what to do with wrong mail","shown","Pat shows you the “wrong address” bin."]),
  shown:end("Other people’s mail is private. Wrong mail goes in its own bin."),
  note:end("Packages go to the front desk with a note. That keeps them safe."),
  floor:end("Packages on the floor are a trip hazard. Bring them to the front desk.")});
 add("office-copier","office","The copier jams","mailroom",["Pat"],"Mailroom · You are copying 50 pages.",{
  start:q("The copier stops and beeps. The screen says “Paper jam.” What do you do?",
   ["Read the screen. It shows which door to open","screen","You open door B and see the paper."],
   ["Hit the copier","fix","Nothing happens. Now it beeps louder."]),
  screen:q("Door B is open. Some paper is easy to reach, but a piece is stuck deep inside.",
   ["Pull the easy piece out gently, then ask Pat about the rest","cleared","Pat helps with the deep piece and the copier starts again."],
   ["Pull it out hard","torn","The paper tears and a piece stays inside."]),
  fix:q("The copier is still jammed. What now?",
   ["Read the screen","screen","It shows door B. You open it."],
   ["Ask Pat for help","help","Pat helps you clear it."]),
  cleared:end("Reading the screen told you where to look. Gentle hands and asking for help fixed it."),
  help:end("Asking for help with machines keeps them working and keeps you safe."),
  torn:end("Pulling hard can tear the paper. Next time, ask for help.")});

 add("land-gear","landscaping","Safety gear","yard",["Drew"],"Yard · You are about to mow the lawn.",{
  start:q("You are about to start the mower. What do you put on first?",
   ["Safety glasses and ear protection","gear","Drew gives you a thumbs up."],
   ["Nothing. It’s just mowing","fix","Drew says, “Mowers throw rocks and they are loud.”"]),
  gear:q("You see a toy and some rocks in the grass.",
   ["Pick them up before mowing","clear","Now nothing will get thrown by the mower."],
   ["Mow over them","rock","A rock flies out and hits the fence."]),
  fix:q("Drew told you why gear matters. What now?",
   ["Put on glasses and ear protection","gear","Now you are ready."],
   ["Ask where the gear is kept","kept","Drew shows you the gear box in the truck."]),
  kept:end("Now you know where the safety gear is. Put it on every time, before the mower starts."),
  clear:end("Checking the yard first keeps everyone safe."),
  rock:end("Mowers can throw rocks hard. Always clear the yard first.")});
 add("land-heat","landscaping","A hot day","yard",["Drew"],"Yard · It is very hot and sunny today.",{
  start:q("It is very hot. You have been working for an hour. What do you do?",
   ["Drink water and rest in the shade for a few minutes","water","You feel better."],
   ["Keep working without a break","fix","You start to feel dizzy."]),
  water:q("Drew asks how you are feeling.",
   ["Say “I’m okay, the water helped”","ok","Drew reminds you to drink water every 20 minutes."],
   ["Say “I have a headache”","tell","Drew has you rest longer in the shade."]),
  fix:q("You feel dizzy. What now?",
   ["Stop, sit in the shade and tell Drew","tell","Drew brings you water and watches how you feel."],
   ["Keep going so I don’t look lazy","worse","You feel worse. Drew sees you and makes you stop."]),
  ok:end("Water and shade breaks are part of working safely in the heat."),
  tell:end("Telling your supervisor when you don’t feel well is the right thing to do. If you feel very sick or confused, call 911."),
  worse:end("Taking care of yourself is not lazy. Heat sickness is serious.")});
 add("land-bees","landscaping","Bees in the bushes","yard",["Drew"],"Yard · You are trimming the bushes.",{
  start:q("You are trimming bushes and see lots of bees around a nest. What do you do?",
   ["Step away slowly and tell Drew","away","Drew marks the bush to skip today."],
   ["Swat at the bees","fix","The bees get angry."]),
  away:q("Drew asks if you are allergic to bee stings.",
   ["Tell Drew the truth","truth","Drew notes it and keeps your work away from the nest."],
   ["Ask what to do if I get stung","sting","Drew says to tell him right away and get away from the bees."]),
  fix:q("The bees are angry. What now?",
   ["Walk away calmly and tell Drew","away","You get away without a sting."],
   ["Run around waving my arms","stung","You get one sting. Drew checks on you."]),
  truth:end("Telling your supervisor about allergies helps keep you safe at work."),
  sting:end("Knowing what to do before something happens is smart planning."),
  stung:end("Walking away calmly is safer. Tell your supervisor about any sting.")});

 // ── Rights at work ──
 add("rights-break","rights","My meal break","warehouse",["Drew"],"Stockroom · You are working an 8-hour shift.",{
  start:q("You have worked 6 hours with no meal break. In Massachusetts, if you work more than 6 hours, you get at least a 30-minute meal break. What do you do?",
   ["Ask Drew politely when I can take my meal break","asked","Drew says, “Sorry, I lost track. Go now.”"],
   ["Say nothing and keep working","fix","You get very hungry and tired."]),
  asked:q("During your meal break, Drew asks you to help with a box.",
   ["Say, “I’m on my break. Can I help when I’m back?”","boundary","Drew says, “Of course.”"],
   ["Help and ask to make up the time","made","Drew agrees. Your break starts again after."]),
  fix:q("You are hungry and tired. What now?",
   ["Ask Drew for my meal break","asked","Drew says to go now."],
   ["Tell my job coach","coach","Your job coach helps you plan how to ask."]),
  boundary:end("Your meal break is your time. Saying so politely is okay."),
  made:end("If you work during your break, you should get that time or be paid for it."),
  coach:end("A job coach can help you speak up for your rights.")});
 add("rights-paystub","rights","My paycheck looks wrong","office",["Pat"],"Payday · You worked 20 hours this week.",{
  start:q("You worked 20 hours, but your paystub says 16 hours. What do you do?",
   ["Check my timecard and ask payroll","check","Your timecard shows 20 hours."],
   ["Say nothing. Maybe I’m wrong","fix","You get paid less than you earned."]),
  check:q("Pat in payroll looks it up.",
   ["Show Pat my timecard","fixed","Pat finds the mistake and fixes your pay."],
   ["Ask Pat to explain my paystub","explained","Pat shows you hours, pay before taxes and take-home pay."]),
  fix:q("You were paid for 16 hours, not 20. What now?",
   ["Ask payroll to check","check","Pat looks it up."],
   ["Ask my job coach for help","coach","Your job coach helps you ask payroll."]),
  fixed:end("Checking your paystub against your hours makes sure you get paid for every hour."),
  explained:end("Understanding your paystub helps you spot mistakes."),
  coach:end("Your job coach or a trusted person can help you ask about pay.")});
 add("rights-accommodation","rights","Asking for what I need","office",["Pat"],"Office · The room is very loud.",{
  start:q("The office is loud, and it is hard for you to focus. What do you do?",
   ["Ask my supervisor if I can use headphones","ask","Pat says she will check."],
   ["Leave without telling anyone","fix","Pat looks for you and is worried."]),
  ask:q("Pat asks you to write down what would help.",
   ["Write: “Noise-blocking headphones or a quieter desk”","written","Pat says yes to headphones."],
   ["Ask my job coach to help me write it","coach","Your job coach helps you write a clear request."]),
  fix:q("Pat finds you and asks what happened. What do you say?",
   ["Explain the noise and ask for headphones","ask","Pat says she will check."],
   ["Say “Nothing”","nothing","Pat says you can always tell her what you need."]),
  written:end("Asking for a change that helps you do your job is called an accommodation. You have the right to ask."),
  coach:end("A job coach can help you ask for an accommodation in writing."),
  nothing:end("Telling your supervisor what you need is how things get better.")});
 add("rights-unfair","rights","Teased again and again","warehouse",["Drew"],"Stockroom · A coworker makes fun of how you talk.",{
  start:q("A coworker keeps making fun of how you talk. It has happened three times. What do you do?",
   ["Tell my supervisor","tell","Drew listens and says he will talk to the coworker."],
   ["Yell at the coworker","fix","Now you both get in trouble."]),
  tell:q("Drew asks you what happened and when.",
   ["Tell him what was said and on which days","details","Drew writes it down."],
   ["Ask if my job coach can come too","coach","Drew says yes."]),
  fix:q("You both got in trouble. What now?",
   ["Calm down, then tell Drew about the teasing","tell","Drew listens."],
   ["Write down what happened so I remember","notes","You write the days and what was said."]),
  notes:end("Writing it down helps you remember when you talk to your supervisor, HR or job coach."),
  details:end("Writing down what happened and when helps your supervisor or HR fix it. Being treated badly because of a disability is not okay."),
  coach:end("You can bring a support person to talk about a problem at work.")});
 add("rights-disclose","rights","Should I tell my boss?","office",["Pat"],"New job · You have a disability.",{
  start:q("You started a new job. Do you have to tell your boss about your disability?",
   ["It’s my choice. I can tell if it helps me","choice","That’s right. You choose what to share."],
   ["Yes, I have to tell everyone","fix","Not true. It is your choice."]),
  choice:q("You decide to share one thing that helps you work.",
   ["“I learn best when you show me first.”","share","Pat says, “Great, I’ll show you.”"],
   ["Share everything about my health","much","Pat says you only need to share what helps you at work."]),
  fix:q("It’s your choice to share. What do you do?",
   ["Share only what helps me work","share","Pat thanks you."],
   ["Keep it private for now","private","That’s okay. You can share later if you want."]),
  share:end("You chose what to share and asked for what helps. That is self-advocacy."),
  much:end("You only need to share what helps you at work. The rest is private."),
  private:end("Keeping it private is your right. You can ask for help later.")});

 // ── Getting along with coworkers ──
 add("co-smalltalk","coworkers","Small talk","warehouse",["Drew","Lee"],"Start of shift · Lee says hi.",{
  start:q("Lee says, “Hi! How was your weekend?” What do you say?",
   ["“Good! I went to the movies. How was yours?”","back","Lee tells you about a soccer game."],
   ["Say nothing and walk away","fix","Lee looks confused."]),
  back:q("Lee talks about soccer for a while. It’s time to start work.",
   ["“That sounds fun. I’d better start my tasks.”","end","Lee says, “See you at lunch!”"],
   ["Keep talking for 20 minutes","long","Drew reminds you both to start working."]),
  fix:q("Lee looks confused. What now?",
   ["Go back and say “Sorry, hi! My weekend was good.”","back","Lee smiles and tells you about soccer."],
   ["Wave and smile","wave","Lee waves back."]),
  end:end("Small talk is short: answer, ask back, then get to work."),
  long:end("Small talk should be short at work. You can talk more at lunch."),
  wave:end("A wave is friendly. Next time you can add a few words.")});
 add("co-lunch","coworkers","Where do I sit at lunch?","cafe",["Lee","Riley"],"Break room · You have your lunch.",{
  start:q("You have your lunch. Lee and Riley are at a table with an empty chair. What do you do?",
   ["Ask, “Can I sit here?”","sit","Lee says, “Sure!”"],
   ["Sit down without asking","fix","Riley says, “Oh, we were saving that for Dana.”"]),
  sit:q("Lee and Riley are talking about a TV show you don’t know.",
   ["Ask, “What’s it about?”","join","They tell you, and you all laugh."],
   ["Eat quietly and listen","listen","That’s okay too. You enjoy your lunch."]),
  fix:q("The seat was saved. What now?",
   ["Say “No problem” and find another seat","another","You sit at the next table."],
   ["Ask if I can bring a chair over","sit","Lee says, “Sure!”"]),
  join:end("Asking a question is an easy way to join a conversation."),
  listen:end("Listening is a fine way to be part of the group."),
  another:end("Staying calm when a seat is taken keeps things friendly.")});
 add("co-microwave","coworkers","Waiting for the microwave","cafe",["Riley"],"Break room · Riley is using the microwave.",{
  start:q("You want to heat your lunch. Riley is using the microwave. What do you do?",
   ["Wait my turn","wait","Riley finishes and says, “All yours.”"],
   ["Take Riley’s food out","fix","Riley says, “Hey! That was still heating.”"]),
  wait:q("Your soup splatters inside the microwave.",
   ["Wipe it clean","clean","The microwave is clean for the next person."],
   ["Leave it","messy","The next person finds a mess."]),
  fix:q("Riley is upset. What now?",
   ["Say sorry and put it back","wait","Riley says it’s okay."],
   ["Ask how long Riley needs","minute","Riley says, “One more minute.” You wait."]),
  minute:end("Asking “How long do you need?” is a polite way to share."),
  clean:end("Waiting your turn and cleaning up after yourself makes shared spaces work."),
  messy:end("Shared spaces need everyone to clean up. Wipe up spills.")});
 add("co-feedback","coworkers","My supervisor gives me feedback","warehouse",["Drew"],"Stockroom · Drew checks your work.",{
  start:q("Drew says, “The boxes need to face forward so people can read the labels.” What do you do?",
   ["Say “Okay, thanks” and fix them","fix-boxes","Drew says, “Nice work.”"],
   ["Say “I did it right!”","fix","Drew explains again."]),
  "fix-boxes":q("Drew says you are getting faster.",
   ["Say “Thank you!”","thanks","Drew smiles."],
   ["Ask what I can do even better","better","Drew says to check the top shelf too."]),
  fix:q("Drew explained again. What now?",
   ["Take a breath and fix the boxes","fix-boxes","Drew says, “Thanks.”"],
   ["Ask Drew to show me one","shown","Drew shows you, and you do the rest."]),
  thanks:end("Feedback helps you learn. Saying thanks shows you heard it."),
  better:end("Asking how to do better shows you care about your job."),
  shown:end("Asking to see an example is a good way to take feedback.")});
 add("co-conflict","coworkers","A coworker takes my task","warehouse",["Lee","Drew"],"Stockroom · Lee starts doing your task.",{
  start:q("Drew gave you the job of labeling boxes. Now Lee is doing it. What do you do?",
   ["Ask Lee calmly, “Drew asked me to do labels. Can we check?”","calm","Lee says, “Oh! I thought it was mine.”"],
   ["Grab the labels from Lee","fix","Lee gets upset."]),
  calm:q("You and Lee both think it’s your job.",
   ["Ask Drew together","drew","Drew says you can split it."],
   ["Let Lee do it and find another task","another","Drew thanks you for being flexible."]),
  fix:q("Lee is upset. What now?",
   ["Say sorry and ask Drew to help","drew","Drew helps you both."],
   ["Take a short break to calm down","cooled","You come back calm and talk to Lee."]),
  cooled:end("Taking a break before talking helps you say what you mean calmly."),
  drew:end("When two people disagree about a task, asking the supervisor is fair."),
  another:end("Being flexible helps a team. You can still tell Drew what happened.")});

 // ── Emergencies (practice only: never call 911 to test it) ──
 add("call-911","emergency","Practice a 911 call","home",["Jordan"],"Home · This is practice. Never call 911 to test it.",{
  start:q("Your roommate Jordan fell and is not waking up. What do you do first?",
   ["Call 911","dispatch","A calm voice says, “911, what is your emergency?”"],
   ["Wait to see if Jordan wakes up","fix","Jordan still isn’t waking up. Waiting can be dangerous."]),
  dispatch:q("“911, what is your emergency?”",
   ["“My roommate fell and is not waking up.”","address","“What is the address of your emergency?”"],
   ["Hang up because I feel nervous","hangup","Hanging up delays help. If you hang up by mistake, call back."]),
  address:q("“What is the address of your emergency?”",
   ["Say my full address, then stay on the line","stay","“Help is on the way. Stay on the line with me.”"],
   ["Say “I don’t know”","card","Check the address card on your fridge or in your wallet."]),
  fix:q("Jordan still isn’t waking up. What now?",
   ["Call 911 now","dispatch","“911, what is your emergency?”"],
   ["Call my support person first","support","Your support person says, “Hang up and call 911 right now.”"]),
  stay:end("You called, said what happened, gave your address and stayed on the line. That is exactly right."),
  hangup:end("Calling back right away is okay. Stay on the line until they say you can hang up."),
  card:end("Keep your address on a card by the phone and in your wallet. It helps in an emergency."),
  support:end("In an emergency, call 911 first. Call your support person after.")});
 add("fire-alarm","emergency","The fire alarm goes off","office",["Pat"],"Work · A loud alarm starts beeping and lights flash.",{
  start:q("The fire alarm goes off at work. What do you do?",
   ["Stop working and walk to the nearest exit","exit","You walk out with your coworkers."],
   ["Finish my task first","fix","Pat says, “Leave now. Your task can wait.”"]),
  exit:q("The elevator is right there.",
   ["Take the stairs","stairs","You walk down the stairs and outside."],
   ["Take the elevator","elevator","Pat says, “Never use the elevator in a fire alarm.”"]),
  fix:q("Pat told you to leave now. What now?",
   ["Walk to the nearest exit","exit","You head to the exit."],
   ["Grab my bag and coat first","bag","Pat says, “Leave your things. Just go.”"]),
  stairs:q("You are outside. You remember your lunch is still inside.",
   ["Wait at the meeting spot until we are told it is safe","meet","Pat counts everyone. You are all safe."],
   ["Go back in to get it","back","Pat stops you. Nobody goes back in until it is safe."]),
  elevator:end("In a fire alarm, always use the stairs. Elevators can stop working."),
  bag:end("Your things can be replaced. Leave right away."),
  meet:end("Going to the meeting spot lets your supervisor know everyone is safe."),
  back:end("Never go back inside until someone in charge says it is safe.")});
 add("lost-phone","emergency","I lost my phone","street",["Riley"],"Town square · You can’t find your phone.",{
  start:q("You reach for your phone and it’s gone. What do you do?",
   ["Stay calm and think about where I last had it","think","You remember using it at the café."],
   ["Panic and run around","fix","You feel more upset and still can’t find it."]),
  think:q("You go back to the café.",
   ["Ask the staff if anyone found a phone","found","Riley at the counter says, “Is this yours?”"],
   ["Look under the table where I sat","found","You find it under the chair."]),
  fix:q("You feel upset. What now?",
   ["Take three slow breaths","calm","You feel calmer and remember you last used it at the café. You find it there."],
   ["Ask someone to call my phone","ring","You hear it ringing in your bag!"]),
  calm:end("Slow breaths help you think clearly when something goes wrong."),
  found:end("Staying calm and retracing your steps helped you find your phone."),
  ring:end("Asking someone to call your phone is a smart way to find it. Keep a trusted number on a card in your wallet too.")});
 add("lost-place","emergency","I’m lost","street",["Casey"],"A new part of town · Nothing looks familiar.",{
  start:q("You got off the bus and nothing looks familiar. You are lost. What do you do?",
   ["Stop, take a breath and look for a safe place","safe","You see a grocery store with people inside."],
   ["Keep walking in any direction","fix","Now you are even farther away."]),
  safe:q("You go into the grocery store.",
   ["Ask a worker for help","worker","Casey helps you find where you are on a map."],
   ["Call my support person","call","Your support person asks what store you are in and comes to get you."]),
  fix:q("You are farther away. What now?",
   ["Go into a store or library and ask a worker","worker","A worker helps you."],
   ["Ask a stranger to drive me home","ride","Getting in a car with a stranger is not safe."]),
  worker:end("Workers in stores, libraries and banks are good people to ask when you are lost."),
  call:end("Calling your support person and telling them where you are gets you help."),
  ride:end("Never get in a car with a stranger. Go into a store and ask a worker or call your support person.")});
 add("storm","emergency","A storm warning","home",["Jordan"],"Home · Your phone buzzes: “Severe thunderstorm warning.”",{
  start:q("A severe thunderstorm warning comes on your phone. You were about to walk to the store. What do you do?",
   ["Stay inside until the storm passes","inside","You hear thunder a few minutes later."],
   ["Go anyway. It’s not raining yet","fix","Lightning flashes as you walk out the door."]),
  inside:q("The lights flicker.",
   ["Get the flashlight and stay away from windows","ready","The power goes out, but you have light."],
   ["Light candles","candles","Jordan says flashlights are safer than candles."]),
  fix:q("Lightning flashes. What now?",
   ["Go back inside right away","inside","You are safe inside."],
   ["Stand under a tree","tree","Trees are dangerous in lightning. Go indoors."]),
  ready:end("Staying inside, away from windows, with a flashlight ready is how you stay safe in a storm."),
  candles:end("Candles can start fires. A flashlight is safer when the power goes out."),
  tree:end("When thunder roars, go indoors. Trees and open fields are not safe.")});

 // ── Getting around ──
 add("bus-late","travel","The bus is late","bus",["Riley"],"Bus stop · Your bus was supposed to come 10 minutes ago.",{
  start:q("Your bus is 10 minutes late. You start work soon. What do you do?",
   ["Check the bus app or sign for updates","check","It says the bus is coming in 5 minutes."],
   ["Walk away and go home","fix","Now you will miss work."]),
  check:q("You will be about 10 minutes late to work.",
   ["Call or text my supervisor","tell","Your supervisor says, “Thanks for letting me know.”"],
   ["Say nothing and hope it’s okay","quiet","Your supervisor was worried about you."]),
  fix:q("You will miss work. What now?",
   ["Go back to the stop and check the bus app","recheck","The bus is coming in 5 minutes. You text your supervisor that you will be a little late."],
   ["Call my supervisor","tell","Your supervisor helps you plan."]),
  recheck:end("Checking for updates before giving up can save your day. Let your supervisor know too."),
  tell:end("Telling your supervisor when you will be late is the respectful thing to do."),
  quiet:end("Next time, call or text your supervisor as soon as you know you will be late.")});
 add("rideshare","travel","Getting in a ride-share car","street",["Drew"],"Town square · You ordered a ride on an app.",{
  start:q("A car pulls up. The driver says, “Ride for you?” What do you check first?",
   ["The license plate, car and driver’s name match the app","match","They all match."],
   ["Just get in","fix","You aren’t sure it is your car."]),
  match:q("Where do you sit?",
   ["In the back seat","back","You buckle up."],
   ["In the front seat next to the driver","front","The back seat gives you more space and is safer."]),
  fix:q("You aren’t sure this is your ride. What now?",
   ["Ask, “Who are you here to pick up?”","match","The driver says your name and the plate matches."],
   ["Get out and check the app","checked","You check: it does not match. You wait for your real ride."]),
  checked:end("If the car, plate or name don’t match, don’t get in. Wait for your ride."),
  back:end("Checking the plate, car and name, then sitting in back, is how to ride safely. You can share your trip with someone in the app."),
  front:end("Sitting in the back seat is the safer choice in a ride-share.")});

 // ── Health self-advocacy ──
 add("telehealth","health","A video visit with my doctor","home",["Riley"],"Home · Your doctor visit is on video today.",{
  start:q("Your video visit starts in 10 minutes. What do you do to get ready?",
   ["Charge my device and find a quiet, private spot","ready","You sit in your room with the door closed."],
   ["Join from the noisy kitchen","fix","Your roommate is talking loudly."]),
  ready:q("The doctor asks, “How have you been feeling?”",
   ["Read the questions I wrote down before","list","The doctor answers each one."],
   ["Say “Fine” even though my knee hurts","hide","The doctor can’t help with something she doesn’t know."]),
  fix:q("It is too loud. What now?",
   ["Move to a quiet room","ready","Now the doctor can hear you."],
   ["Ask my roommate to be quiet for a bit","quiet","Your roommate says, “Sure,” and the visit goes well."]),
  quiet:end("Asking for quiet so you can talk to your doctor is reasonable."),
  list:end("Writing your questions down before a visit helps you remember everything."),
  hide:end("Tell your doctor what is really going on. That is how they can help.")});
 add("refill","health","Refill my medicine","home",["Pat"],"Home · You have 3 pills left.",{
  start:q("You only have 3 days of medicine left. What do you do?",
   ["Call the pharmacy to ask for a refill","call","The pharmacy asks for the refill number on your label."],
   ["Wait until it runs out","fix","You run out on Sunday."]),
  call:q("The pharmacy says there are no refills left.",
   ["Ask the pharmacy to contact my doctor","request","The pharmacy sends a request to your doctor. Your medicine is ready in two days."],
   ["Call my doctor’s office","doctor","The doctor’s office sends a new prescription."]),
  request:end("Pharmacies can ask your doctor for a new prescription. Ask early so you don’t run out."),
  fix:q("You ran out. What now?",
   ["Call the pharmacy right away","call","The pharmacy helps you."],
   ["Tell my support person","support","Your support person helps you call."]),
  doctor:end("Calling a few days early gives everyone time to get your medicine ready."),
  support:end("Asking for help is okay. Next time, call when you have about a week left.")});
 add("dentist","health","At the dentist","clinic",["Riley"],"Dentist office · You are in the dentist’s chair.",{
  start:q("The dentist says, “Raise your hand if anything hurts.” Something starts to hurt. What do you do?",
   ["Raise my hand","hand","The dentist stops and asks what’s wrong."],
   ["Hold still and say nothing","fix","It keeps hurting."]),
  hand:q("The dentist asks what is wrong.",
   ["Say “That spot hurts”","spot","The dentist is more gentle there."],
   ["Ask for a short break","pause","The dentist says, “Sure, take a minute.”"]),
  fix:q("It still hurts. What now?",
   ["Raise my hand","hand","The dentist stops."],
   ["Make a sound to get their attention","sound","The dentist stops and asks what’s wrong. You point to the spot."]),
  sound:end("Any clear signal works. Agree on one with the dentist before they start."),
  spot:end("Telling the dentist when something hurts helps them be gentle."),
  pause:end("You can always ask for a break. Agree on a signal before they start.")});
 add("show-pain","health","Show where it hurts","clinic",["Riley","Lee"],"Clinic · The nurse asks about your pain.",{
  start:q("The nurse asks, “Where does it hurt?” It’s hard to explain. What do you do?",
   ["Point to the spot or use the body picture in My tools","point","The nurse says, “Your stomach. Thank you.”"],
   ["Say “Everywhere”","fix","The nurse isn’t sure how to help."]),
  point:q("The nurse asks, “How bad is it, from 1 to 10?”",
   ["Pick a number or say “a little” or “a lot”","number","The nurse writes it down."],
   ["Say “It feels sharp”","feel","The nurse writes down “sharp pain.”"]),
  fix:q("The nurse isn’t sure how to help. What now?",
   ["Point to where it hurts most","point","The nurse understands."],
   ["Show the pain message from My tools","message","The nurse reads “My stomach feels sharp. A lot.” and understands."]),
  message:end("My tools can make a pain message for you to show. Try it under My tools, then Pain."),
  number:end("Saying where it hurts and how much helps the nurse help you."),
  feel:end("Words like sharp, dull or burning help the nurse understand your pain.")});

 // ── Friends and dating ──
 add("new-friend","friends","Making a new friend","cafe",["Lee"],"Café · You often see Lee at the art class.",{
  start:q("You like talking with Lee at art class. How could you become friends?",
   ["Invite Lee to get coffee after class","invite","Lee says, “Sure, I’d like that!”"],
   ["Call Lee ten times tonight","fix","Lee doesn’t answer. That is too many calls."]),
  invite:q("At coffee, you want to get to know Lee.",
   ["Ask what Lee likes to do","ask","Lee likes music and board games, like you."],
   ["Talk only about myself","self","Lee gets quiet."]),
  fix:q("Lee didn’t answer. What now?",
   ["Wait and say hi at the next class","invite","Lee says hi. You ask about getting coffee."],
   ["Send one friendly message and wait","wait","Lee writes back the next day: “Want to get coffee after class?”"]),
  wait:end("One message and some patience is friendly. People are busy and answer when they can."),
  ask:end("Asking questions and sharing turns is how friendships grow."),
  self:end("Friendship goes both ways. Ask questions too.")});
 add("ask-out","friends","Asking someone out","cafe",["Dana"],"Café · You like Dana and want to ask her on a date.",{
  start:q("You want to ask Dana on a date. What do you say?",
   ["“Would you like to see a movie with me on Saturday?”","asked","Dana says, “Thank you for asking, but no.”"],
   ["Ask in front of a big group","fix","Dana looks embarrassed."]),
  asked:q("Dana said no. What do you do?",
   ["Say “Okay, thanks for telling me” and stay friendly","respect","Dana smiles. You are still friends."],
   ["Keep asking every day","pressure","Dana starts avoiding you."]),
  fix:q("Dana looks embarrassed. What now?",
   ["Say sorry and ask her later, in private","asked","Dana says, “Thank you for asking, but no.”"],
   ["Drop it and say hi like normal","normal","Things feel normal again. You are still friends."]),
  normal:end("Asking in private is kinder. Staying friendly keeps the friendship."),
  respect:end("When someone says no, accept it and be kind. No means no."),
  pressure:end("Asking again and again makes people uncomfortable. Accept a no the first time.")});
 add("first-date","friends","A first date","cafe",["Lee"],"You are meeting someone from a dating app for the first time.",{
  start:q("You are meeting someone from a dating app for the first time. Where do you meet?",
   ["A busy café or public place","public","You pick a café downtown."],
   ["Their home","fix","Meeting at a stranger’s home is not safe the first time."]),
  public:q("Before you go, what else do you do?",
   ["Tell a trusted person where I’ll be and when I’ll be home","told","Your friend says, “Text me when you’re home.”"],
   ["Plan my own ride there and back","ride","You plan to take the bus home."]),
  fix:q("Meeting at their home isn’t safe. What now?",
   ["Suggest a café instead","public","They agree to meet at a café."],
   ["Cancel the date","cancel","That’s okay. Your safety comes first."]),
  told:end("Telling someone your plans keeps you safe when meeting someone new."),
  ride:end("Having your own way home means you can leave whenever you want."),
  cancel:end("It is always okay to cancel if something doesn’t feel right.")});
 add("friend-upset","friends","A friend is upset with me","street",["Riley"],"Town square · Riley seems upset with you.",{
  start:q("Riley says, “You forgot to meet me yesterday.” What do you do?",
   ["Say sorry and listen","listen","Riley says, “I waited for an hour.”"],
   ["Say “It’s not a big deal”","fix","Riley looks more upset."]),
  listen:q("Riley still looks sad.",
   ["Ask, “Can we plan another time?”","plan","Riley says, “Okay. How about Friday?”"],
   ["Explain what happened","explain","Riley says, “Thanks for telling me.”"]),
  fix:q("Riley is more upset. What now?",
   ["Say sorry for hurting Riley’s feelings","listen","Riley says, “Thank you.”"],
   ["Give Riley some space and say sorry later","space","Later, you apologize and Riley forgives you."]),
  plan:end("Saying sorry, listening and making a plan helps fix a friendship."),
  explain:end("Explaining after you apologize helps your friend understand."),
  space:end("Sometimes a little space helps. Saying sorry later still matters.")});

 // ── Online safety (Staying safe with people) ──
 add("posting","people","Posting online","home",["Jordan"],"Home · You want to post a photo online.",{
  start:q("You want to post a photo of your new apartment. The street sign shows in the picture. What do you do?",
   ["Pick a photo that doesn’t show my address","safe","You post a photo of your plant instead."],
   ["Post it with “Home alone all weekend!”","fix","Strangers can see where you live and that you are alone."]),
  safe:q("A stranger comments, “Where do you live?”",
   ["Don’t answer and block them","block","They can’t contact you anymore."],
   ["Tell a trusted person","told","Your support person helps you change your privacy settings."]),
  fix:q("Strangers can see where you live. What now?",
   ["Delete the post","safe","The post is gone."],
   ["Ask my support person for help","help","Your support person helps you delete it and set your account to private."]),
  help:end("A private account means only people you choose can see your posts."),
  block:end("You never have to answer strangers online. Blocking is a good tool."),
  told:end("Asking a trusted person for help with privacy settings keeps you safer online.")});
 add("online-friend","people","An online friend asks for money","home",["Jordan"],"Home · You have been chatting with someone online for a month.",{
  start:q("Your online friend says, “I need $200 for an emergency. Can you send a gift card?” What do you do?",
   ["Say no and tell someone I trust","no","Your support person says this is a common scam."],
   ["Send the gift card","fix","Now your money is gone. They ask for more."]),
  no:q("They say, “If you were my real friend, you would help.”",
   ["Stop chatting and block them","block","They can’t message you anymore."],
   ["Ask to meet in person first","meet","They make excuses. Scammers often won’t meet."]),
  fix:q("Your money is gone. What now?",
   ["Tell my support person and stop sending money","told","Your support person helps you report it."],
   ["Send more so they will pay me back","more","They won’t pay it back. Stop sending money."]),
  block:end("Real friends don’t pressure you for money or gift cards. Block and tell someone."),
  meet:end("Someone who always has excuses not to meet, but asks for money, is likely a scammer."),
  told:end("It is not your fault. Telling someone right away helps stop it."),
  more:end("Never send more money to get money back. Tell someone you trust.")});

 const placeKinds=["street","park","bus","home","cafe","kitchen","store","checkout","warehouse","library","laundromat","garden","office","classroom","bank","clinic","hallway","mailroom","yard"];
 const api={groups,stories,placeKinds,tracks};
 if(typeof module!=="undefined")module.exports=api;
 else globalThis.jobCommunity=api;
 return api;
})();
