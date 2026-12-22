/** story-list.js — Made by scripts/story-list.js. Story ids and titles by group, for Home, links and search. */
const storyList=(()=>{
 const groups={
  "job":[["skill-find","Find a job that fits me"],["skill-application","Fill out a job application"],["skill-interview","Answer interview questions"]],
  "work":[["skill-first-day","My first day at work"],["skill-directions","Follow three-step directions"],["skill-early","I finished my task early"],["skill-mistake","I made a mistake at work"],["skill-coworker","A coworker keeps teasing me"],["skill-customer","Help a customer"],["skill-sick","Call in sick"],["skill-safety","Stay safe at work"],["skill-heavy-box","A box is too heavy"]],
  "money":[["skill-paystub","Check my pay"],["skill-bank","Deposit my paycheck"],["skill-pharmacy","Pick up my medicine"]],
  "health":[["skill-doctor","Tell the doctor how I feel"],["skill-allergy","Order food with an allergy"],["skill-telehealth","A video visit with my doctor"],["skill-refill","Refill my medicine"],["skill-dentist","At the dentist"],["skill-show-pain","Show where it hurts"]],
  "travel":[["skill-missed-stop","I missed my bus stop"],["skill-bus-late","The bus is late"],["skill-rideshare","Getting in a ride-share car"]],
  "people":[["skill-scam","A message asks for my card number"],["skill-stranger","Someone at my door"],["skill-space","Someone wants a hug"],["skill-posting","Posting online"],["skill-online-friend","An online friend asks for money"]],
  "town":[["skill-high-shelf","I can’t reach the shelf"],["skill-checkout","Pay at the checkout"],["skill-laundromat","Someone’s clothes are in the washer"],["skill-library-card","Get a library card"],["skill-elevator","The elevator is out of order"]],
  "food":[["skill-food-gloves","Clean hands, clean gloves"],["skill-food-hot","A hot pan"],["skill-food-rush","The lunch rush"]],
  "retail":[["skill-retail-find","A shopper can’t find something"],["skill-retail-spill","A spill in the aisle"],["skill-retail-dates","Old milk in the back"]],
  "custodial":[["skill-cust-chemicals","Two cleaners"],["skill-cust-wet-floor","Mopping the hallway"],["skill-cust-checklist","I ran out of time"]],
  "office":[["skill-office-phone","Answer the work phone"],["skill-office-mail","Mail for someone else"],["skill-office-copier","The copier jams"]],
  "landscaping":[["skill-land-gear","Safety gear"],["skill-land-heat","A hot day"],["skill-land-bees","Bees in the bushes"]],
  "rights":[["skill-rights-break","My meal break"],["skill-rights-paystub","My paycheck looks wrong"],["skill-rights-accommodation","Asking for what I need"],["skill-rights-unfair","Teased again and again"],["skill-rights-disclose","Should I tell my boss?"]],
  "coworkers":[["skill-co-smalltalk","Small talk"],["skill-co-lunch","Where do I sit at lunch?"],["skill-co-microwave","Waiting for the microwave"],["skill-co-feedback","My supervisor gives me feedback"],["skill-co-conflict","A coworker takes my task"]],
  "emergency":[["skill-call-911","Practice a 911 call"],["skill-fire-alarm","The fire alarm goes off"],["skill-lost-phone","I lost my phone"],["skill-lost-place","I’m lost"],["skill-storm","A storm warning"]],
  "friends":[["skill-new-friend","Making a new friend"],["skill-ask-out","Asking someone out"],["skill-first-date","A first date"],["skill-friend-upset","A friend is upset with me"]],
  "pharmacy":[["skill-rx-pickup","Pick up a prescription"],["skill-rx-question","Ask the pharmacist a question"],["skill-rx-not-ready","My prescription isn't ready"],["skill-rx-line","The line is long"]],
  "salon":[["skill-salon-what","Say what I want"],["skill-salon-talk","Small talk in the chair"],["skill-salon-dislike","I don't like how it looks"],["skill-salon-pay","Pay and tip"]],
  "gym":[["skill-gym-desk","Sign in at the desk"],["skill-gym-machine","How does this machine work?"],["skill-gym-share","Someone is on the machine I want"],["skill-gym-wipe","Wipe down the equipment"],["skill-gym-locker","Privacy in the locker room"]],
  "postoffice":[["skill-post-package","Mail a package"],["skill-post-stamps","Buy stamps"],["skill-post-pickup","Pick up a package"],["skill-post-suspicious","Mail that looks strange"]],
  "restaurant":[["skill-rest-seat","Get seated"],["skill-rest-order","Order with an allergy"],["skill-rest-wrong","My order is wrong"],["skill-rest-bill","Split the bill and tip"]],
  "theater":[["skill-movie-tickets","Buy tickets and find my seat"],["skill-movie-quiet","Quiet during the movie"],["skill-movie-loud","Someone is talking loudly"],["skill-movie-snacks","The snack line"]],
  "communitycenter":[["skill-cc-club","Join a club"],["skill-cc-signup","Sign up on the sheet"],["skill-cc-class","First day of a class"],["skill-cc-contact","Swap contact info safely"]],
  "apartmentoffice":[["skill-apt-rent","Pay rent and get a receipt"],["skill-apt-repair","Ask for a repair"],["skill-apt-notice","A notice on my door"],["skill-apt-entry","The landlord wants to come in"]],
  "idoffice":[["skill-id-number","Take a number and wait"],["skill-id-form","Fill out the form"],["skill-id-photo","Get my photo taken"],["skill-id-missing","I forgot a document"]],
  "urgentcare":[["skill-uc-checkin","Check in at urgent care"],["skill-uc-explain","Say what's wrong"],["skill-uc-wait","A long wait"],["skill-uc-instructions","Understand my care instructions"]],
  "plans":[["skill-plan-invite","Invite a friend"],["skill-plan-yes-no","Say yes or no kindly"],["skill-plan-cancel","Cancel and reschedule"],["skill-group-join","Join a group conversation"],["skill-group-subject","Change the subject in a group"]],
  "homesafety":[["skill-alarm-chirp","The smoke alarm chirps"],["skill-knock","A knock at the door"],["skill-maintenance-knock","Maintenance with notice"],["skill-kitchen-fire","A small fire in a pan"],["skill-power-out","The power goes out"]],
  "apartmentlife":[["skill-loud-neighbor","A loud neighbor"],["skill-call-maintenance","Call maintenance"],["skill-rent-day","Rent day"],["skill-guests","Having guests over"],["skill-roommate","Sharing space with a roommate"],["skill-landlord-rights","When the landlord needs to come in"],["skill-laundromat-pay","Paying at the laundromat"],["skill-laundromat-share","Someone's clothes are in the dryer"],["skill-gift-card-scam","A “friend” asks for gift cards"]],
  "housekeeping":[["skill-hk-sign","The Do Not Disturb sign"],["skill-hk-found","Something left behind"],["skill-hk-towels","Out of towels"]],
  "animalcare":[["skill-ac-feed","Feeding time"],["skill-ac-nervous","A nervous dog"],["skill-ac-clean","Cleaning a kennel"]],
  "packaging":[["skill-pk-label","The label doesn't match"],["skill-pk-heavy","A heavy box"],["skill-pk-speed","The line is speeding up"]],
  "carwash":[["skill-cw-customer","A customer is in a hurry"],["skill-cw-equipment","The sprayer won't stop"],["skill-cw-tip","A customer gives a tip"]],
  "prep":[["skill-prep-knife","Cutting safely"],["skill-prep-labels","Label and date"],["skill-prep-allergy","An allergy order"]],
  "boss":[["skill-boss-problem","Reporting a problem"],["skill-boss-dayoff","Asking for a day off"],["skill-boss-schedule","A schedule change I don't like"],["skill-boss-feedback","Feedback: good and hard"],["skill-boss-confused","Asking when I'm confused"]],
  "volunteer":[["skill-vol-pantry","Food pantry"],["skill-vol-shelter","Animal shelter"],["skill-vol-park","Park cleanup"]]
 };
 const all=Object.entries(groups).flatMap(([group,list])=>list.map(([id,title])=>({id,title,group})));
 return {groups,all};
})();
if(typeof module==="object"&&module.exports) module.exports=storyList;
