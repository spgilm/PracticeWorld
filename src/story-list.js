/** story-list.js — Made by scripts/story-list.js. Story ids and titles by group, for Home, links and search. */
const storyList=(()=>{
 const groups=Object.fromEntries(`
job:find|Find a job that fits me~application|Fill out a job application~interview|Answer interview questions
work:first-day|My first day at work~directions|Follow three-step directions~early|I finished my task early~mistake|I made a mistake at work~coworker|A coworker keeps teasing me~customer|Help a customer~sick|Call in sick~safety|Stay safe at work~heavy-box|A box is too heavy
money:paystub|Check my pay~bank|Deposit my paycheck~pharmacy|Pick up my medicine
health:doctor|Tell the doctor how I feel~allergy|Order food with an allergy~telehealth|A video visit with my doctor~refill|Refill my medicine~dentist|At the dentist~show-pain|Show where it hurts
travel:missed-stop|I missed my bus stop~bus-late|The bus is late~rideshare|Getting in a ride-share car
people:scam|A message asks for my card number~stranger|Someone at my door~space|Someone wants a hug~posting|Posting online~online-friend|An online friend asks for money
town:high-shelf|I can’t reach the shelf~checkout|Pay at the checkout~laundromat|Someone’s clothes are in the washer~library-card|Get a library card~elevator|The elevator is out of order
food:food-gloves|Clean hands, clean gloves~food-hot|A hot pan~food-rush|The lunch rush
retail:retail-find|A shopper can’t find something~retail-spill|A spill in the aisle~retail-dates|Old milk in the back
custodial:cust-chemicals|Two cleaners~cust-wet-floor|Mopping the hallway~cust-checklist|I ran out of time
office:office-phone|Answer the work phone~office-mail|Mail for someone else~office-copier|The copier jams
landscaping:land-gear|Safety gear~land-heat|A hot day~land-bees|Bees in the bushes
rights:rights-break|My meal break~rights-paystub|My paycheck looks wrong~rights-accommodation|Asking for what I need~rights-unfair|Teased again and again~rights-disclose|Should I tell my boss?
coworkers:co-smalltalk|Small talk~co-lunch|Where do I sit at lunch?~co-microwave|Waiting for the microwave~co-feedback|My supervisor gives me feedback~co-conflict|A coworker takes my task
emergency:call-911|Practice a 911 call~fire-alarm|The fire alarm goes off~lost-phone|I lost my phone~lost-place|I’m lost~storm|A storm warning
friends:new-friend|Making a new friend~ask-out|Asking someone out~first-date|A first date~friend-upset|A friend is upset with me
pharmacy:rx-pickup|Pick up a prescription~rx-question|Ask the pharmacist a question~rx-not-ready|My prescription isn't ready~rx-line|The line is long
salon:salon-what|Say what I want~salon-talk|Small talk in the chair~salon-dislike|I don't like how it looks~salon-pay|Pay and tip
gym:gym-desk|Sign in at the desk~gym-machine|How does this machine work?~gym-share|Someone is on the machine I want~gym-wipe|Wipe down the equipment~gym-locker|Privacy in the locker room
postoffice:post-package|Mail a package~post-stamps|Buy stamps~post-pickup|Pick up a package~post-suspicious|Mail that looks strange
restaurant:rest-seat|Get seated~rest-order|Order with an allergy~rest-wrong|My order is wrong~rest-bill|Split the bill and tip
theater:movie-tickets|Buy tickets and find my seat~movie-quiet|Quiet during the movie~movie-loud|Someone is talking loudly~movie-snacks|The snack line
communitycenter:cc-club|Join a club~cc-signup|Sign up on the sheet~cc-class|First day of a class~cc-contact|Swap contact info safely
apartmentoffice:apt-rent|Pay rent and get a receipt~apt-repair|Ask for a repair~apt-notice|A notice on my door~apt-entry|The landlord wants to come in
idoffice:id-number|Take a number and wait~id-form|Fill out the form~id-photo|Get my photo taken~id-missing|I forgot a document
urgentcare:uc-checkin|Check in at urgent care~uc-explain|Say what's wrong~uc-wait|A long wait~uc-instructions|Understand my care instructions
plans:plan-invite|Invite a friend~plan-yes-no|Say yes or no kindly~plan-cancel|Cancel and reschedule~group-join|Join a group conversation~group-subject|Change the subject in a group
homesafety:alarm-chirp|The smoke alarm chirps~knock|A knock at the door~maintenance-knock|Maintenance with notice~kitchen-fire|A small fire in a pan~power-out|The power goes out
apartmentlife:loud-neighbor|A loud neighbor~call-maintenance|Call maintenance~rent-day|Rent day~guests|Having guests over~roommate|Sharing space with a roommate~landlord-rights|When the landlord needs to come in~laundromat-pay|Paying at the laundromat~laundromat-share|Someone's clothes are in the dryer~gift-card-scam|A “friend” asks for gift cards
housekeeping:hk-sign|The Do Not Disturb sign~hk-found|Something left behind~hk-towels|Out of towels
animalcare:ac-feed|Feeding time~ac-nervous|A nervous dog~ac-clean|Cleaning a kennel
packaging:pk-label|The label doesn't match~pk-heavy|A heavy box~pk-speed|The line is speeding up
carwash:cw-customer|A customer is in a hurry~cw-equipment|The sprayer won't stop~cw-tip|A customer gives a tip
prep:prep-knife|Cutting safely~prep-labels|Label and date~prep-allergy|An allergy order
boss:boss-problem|Reporting a problem~boss-dayoff|Asking for a day off~boss-schedule|A schedule change I don't like~boss-feedback|Feedback: good and hard~boss-confused|Asking when I'm confused
volunteer:vol-pantry|Food pantry~vol-shelter|Animal shelter~vol-park|Park cleanup
online:password-friend|A friend wants my password~code-call|Someone asks for my code~ai-voice|Is that really my cousin?~free-trial|The free week~in-game|Buying gems in a game~wrong-charge|A charge I don’t know~photo-ask|May I post this picture?~photo-of-me|A picture of me is online~location|Who can see where I am
visits:eye-visit|An eye exam~blood-test|A blood test~vaccine|Getting a vaccine
feeling:noisy-night|A noisy night~calm-plan-work|Using my calm plan at work~calm-plan-people|When people help too much
loss:staff-leaves|Someone I like is leaving~moving-away|Moving to a new home~pet-died|My cat died~someone-died|My grandfather died~friend-moves|My friend is moving away~program-closes|My day program is closing~tg-holiday|The first holiday without her
dating:ask-kiss|Asking before a kiss~change-mind|I changed my mind~hear-no|When someone says no to me~dating-app|Meeting someone from an app~jealous|I feel jealous~break-up|Breaking up kindly~broken-up|Someone breaks up with me~good-partner|Is this a good relationship?
bullying:bully-work|Mean jokes at work~bully-not-believed|I told, and they didn’t listen~bully-online|Mean messages~bully-bus|Someone bothers me on the bus~bully-help|I see someone being bullied~staff-mean|A staff person is mean to me
helpers:officer-question|An officer asks me a question~lost-officer|Lost, and an officer helps~saw-crash|I saw a car crash~helper-home|First responders at my home
family:family-no|Telling my family no~long-visit|A visit that’s too long~aging-parent|My mother needs help~takes-over|My sister takes over~holiday|The holiday is too much~more-say|I want more say in my life
myhome:meet-roommate|Meeting someone who might live with me~home-tour|Looking at an apartment~new-rules|House rules that don’t feel fair
libraryjob:lib-shelve|Where does this book go?~lib-loud|Someone is loud in the library~lib-story|Helping at story hour
laundryjob:laun-mix|Whose shirt is this?~laun-pocket|Something in the pocket~laun-machine|The washer is making a noise
gardenjob:gard-water|Too much water?~gard-load|Heavy bags of soil~gard-ask|A question I can’t answer
hospitaljob:hosp-tray|The right tray for the right person~hosp-sick|I woke up sick~hosp-sad|Someone is sad in room 9
recyclejob:recy-gear|No gloves today?~recy-stop|The big red button~recy-needle|Something sharp on the line
moving:more-hours|Asking for more hours~ask-raise|Asking for a raise~new-task|A new task~give-notice|Leaving a job the right way~let-go|I lost my job~start-over|Starting over
bankbranch:bank-open|Opening my own account~bank-cash|Putting in cash~bank-fee|What is this fee?~bank-lost|I lost my bank card
thrift:thrift-size|Finding my size~thrift-damage|Is it broken?~thrift-room|The changing room~thrift-give|Giving things away
station:train-ticket|Buying a train ticket~train-platform|Which platform?~train-late|The train is late~train-loud|Too much noise
rides:ride-book|Booking a ride~ride-wait|Waiting for my ride~ride-cancel|I don’t need the ride~ride-noshow|My ride didn’t come
understood:um-again|They didn’t hear me~um-direct|They ask the wrong person~um-fast|Too fast for me~um-tone|Was that a joke?~um-wait|Give me a minute~um-wrong|That’s not what I meant~um-stop|I’m done talking now
homelife:hl-out|The store is out of it~hl-receipt|I paid for it twice~hl-dinner|A table that works for me~hl-washer|The washers are broken~hl-leak|They still haven’t fixed it~hl-turns|Whose turn is it?~hl-double|Two things at four o’clock~hl-shower|Help with my shower~hl-meals|What do we eat this week?~hl-notice|A letter that says “Final notice”~hl-moved|Someone moved my things
trips:out-three|Three stops, and one is closed~out-route|Which way is easier?~out-platform|The wrong platform~out-missed|I missed my connection~out-pickup|The van went to the wrong door~out-visit|Getting to my appointment~out-storm|Dark clouds
joinin:out-concert|A concert that works for me~out-library|My book is late~out-volunteer|Can you do one more day?~out-try|What should I try?~out-meeting|Speaking at a town meeting~out-vote|Voting my way~out-crossing|The light is too short
together:tg-invite|Would you like to come?~tg-changed|Yes, and then no~tg-pace|She doesn’t text back~tg-meant|We meant different places~tg-hugs|Everybody hugs here~tg-date|Where should we meet?~tg-over|I want it to be over~tg-plan|My family doesn’t like my plan~tg-birthday|My birthday, my way~tg-copy|They copy how I talk~tg-sad|My friend is sad
healthtalk:hv-list|My questions for the doctor~hv-move|Two things on Tuesday~hv-unclear|What does “take it easy” mean?~hv-notice|What I noticed~hv-who|Who comes in with me?~hv-hospital|At the hospital desk~hv-worse|I feel worse now~hv-home|Going home with a paper~hv-label|This bottle looks different~hv-dentist|Stop means stop~hv-cake|What’s in the cake?
working:wk-question|A question I don’t want to answer~wk-shift|A shift that fits~wk-week|My first week, day by day~wk-noise|The first idea didn’t help~wk-box|I packed the wrong box~wk-two|Two people need me~wk-coach|My job coach helps too much~wk-refund|A customer wants more than I can give~wk-leave|I said I’d leave. Now I’m not sure
digital:dg-newnumber|“This is my new number”~dg-locked|I’m locked out~dg-renew|$9.99, every month~dg-shoes|The $19 shoes~dg-group|Before I post it~dg-stop|He won’t stop writing~dg-answer|The computer said so~dg-draft|It wrote it for me~dg-slow|My phone is so slow~dg-parcel|Your parcel is waiting~dg-gone|I left my phone on the bus
older:old-words|The words are too small~old-hear|Everyone mumbles now~old-slower|The boxes got heavier~old-stop|Do I want to stop working?~old-cane|A cane? Me?~old-sweetie|“Aren’t you cute!”~old-forget|The pot on the stove~old-night|Up three times a night
livewith:lw-ask|Should we live together?~lw-team|My team has questions~lw-money|Who pays for what?~lw-things|Two couches, one room~lw-habits|The light stays on~lw-alone|I need an hour alone~lw-guests|His friends are here again~lw-ending|This isn’t working for me
helping:hp-fall|My friend fell~hp-new|The new person at work~hp-sick|My neighbor is sick~hp-secret|“Please don’t tell anyone”~hp-toomuch|I said yes too many times~hp-cat|Taking care of her cat~hp-lost|Someone asks me the way~hp-seizure|My friend has a seizure
mystaff:st-leaving|My favorite staff person is leaving~st-new|Someone new is at my door~st-noshow|Nobody came this morning~st-other|I want someone else to help me~st-phone|She’s on her phone again~st-friends|Are we friends?~st-money|“Can you lend me twenty?”~st-plan|What’s in my plan?
messages:ms-fail|“Not delivered”~ms-wrong|I sent it to the wrong person~ms-screen|Can you share your screen?~ms-popup|“Your computer has a virus!”~ms-group|The group chat won’t stop~ms-update|Everything moved!~ms-talker|My talk app won’t open
bakeryjob:bk-nuts|Are there nuts in it?~bk-tray|A hot tray, and no place for it~bk-early|Four in the morning
cafejob:cf-oat|“I said oat milk!”~cf-rush|Six cups in a row~cf-walt|He wants to talk, and I have to work
theaterjob:th-seat2|Two people, one seat~th-film|He’s filming the movie~th-lost|A little boy is crying
childjob:cc-snack|Whose snack is this?~cc-alone|“Just for five minutes”~cc-sad|Something she told me
deliveryjob:dl-wrong|There is no number 48~dl-dog|A dog behind the gate~dl-stairs|Three floors, one table
computerjob:cp-private|I know this name~cp-save|Where did it go?~cp-eyes|My eyes hurt
fitwork:fw-paper|The steps are all words~fw-twoboss|Two people say two things~fw-handoff|Nobody told me~fw-clock|The new time clock~fw-talker|I talk with my device here~fw-fade|My coach comes less now~fw-party|Everyone’s going out after work~fw-change|My task is going away
mychoice:mc-drink|Do you want a beer?~mc-vape|“It’s only flavor”~mc-tattoo|I want a tattoo~mc-ticket|One more ticket~mc-later|Four easy payments~mc-dog|I want a dog~mc-drive|I want to learn to drive~mc-faith|“Come with us on Sunday”~mc-jury|A letter from the court~mc-sign|“Just sign here”~mc-baby|We’re thinking about a baby~mc-alone|I want to go alone
`.trim().split("\n").map(row=>{ const at=row.indexOf(":"); return [row.slice(0,at),row.slice(at+1).split("~").map(x=>["skill-"+x.split("|")[0],x.split("|")[1]])]; }));
 const all=Object.entries(groups).flatMap(([group,list])=>list.map(([id,title])=>({id,title,group})));
 // Hard topics: people can open them, but Home never offers them by itself.
 const quiet=["loss","bullying","helpers","livewith","helping","mystaff","childjob","mychoice"];
 return {groups,all,offered:all.filter(s=>!quiet.includes(s.group))};
})();
if(typeof module==="object"&&module.exports) module.exports=storyList;
