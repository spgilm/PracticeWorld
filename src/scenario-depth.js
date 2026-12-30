/**
 * scenario-depth.js — Curated transfer situations that extend existing authored outcomes without
 * changing the original graph IDs, recordings, completion events or chapter flags.
 */
const scenarioDepth = (() => {
  "use strict";
  // Each row is ID, domain, new complication, and two plausible first responses. No generated user text.
  // Keep one authored record per line for review and coverage diffs.
  // prettier-ignore
  const rows = String.raw`
skill-find|work|A job you like has hours that overlap your ride home.|Compare hours with my travel plan|Ask the employer about another shift
skill-application|work|The application asks for a reference you haven't contacted yet.|Save the draft and ask permission|Ask the hiring contact what references they accept
skill-interview|work|The interviewer asks a question you did not expect.|Take a moment and answer in my own words|Ask them to rephrase the question
skill-first-day|work|At your next shift, the usual supervisor is away.|Use the checklist I already have|Find the person covering the supervisor
skill-directions|work|The written steps and the example on the shelf look different.|Compare them before starting|Ask which version to follow
skill-early|work|You finish another task, but the rest of the team is busy.|Check my task list|Ask the shift lead what needs doing next
skill-mistake|work|A coworker notices another mislabeled can after you fixed the first ones.|Set it aside for checking|Ask the supervisor to review the affected cans
skill-coworker|work|The teasing starts again when the supervisor isn't nearby.|Move to a place where I feel comfortable|Ask a trusted supervisor for a private check-in
skill-customer|work|A customer asks for a product you have never seen.|Check the store directory|Ask a coworker who knows that aisle
skill-sick|work|Your supervisor asks when you think you can return. You aren't sure.|Explain that I don't know yet|Ask how to update the schedule later
skill-safety|work|A familiar task has a new piece of equipment.|Wait and check the task instructions|Ask the trained supervisor for a demonstration
skill-heavy-box|work|The cart you usually use is unavailable.|Leave the box where it is safe|Ask for the equipment or help I need
skill-paystub|money|Your next pay statement includes an unfamiliar deduction.|Compare the statement with my records|Ask payroll to explain the line
skill-bank|money|The teller offers a different account while you are making a deposit.|Ask for written details to review later|Ask a trusted person to help compare the options
skill-checkout|money|After leaving the checkout, you notice an item was charged twice.|Compare the receipt with my purchases|Ask customer service to review the receipt
skill-pharmacy|health|A refill bag looks different from the one you remember.|Keep it separate until I understand the label|Ask the pharmacist to check it with me
skill-doctor|health|After the visit, a question comes to mind that you forgot to ask.|Write the question for the clinic|Ask the clinic how to send a follow-up question
skill-allergy|health|The café changes its supplier and the ingredient list is no longer clear.|Wait until the ingredients can be checked|Ask the staff for a confirmed alternative
skill-telehealth|health|The connection drops just as your doctor explains the next steps.|Note what I didn't hear|Ask the clinic to repeat the missing information
skill-refill|health|The pharmacy says the prescription request is still pending.|Keep track of the request status|Ask the pharmacist or prescriber about next steps
skill-dentist|health|The dentist offers a new appointment for a procedure you haven't discussed.|Write down my questions before deciding|Ask the dentist to explain the options in plain words
skill-show-pain|health|The person asks how the pain changes during your day.|Use my body map and describe what I notice|Ask for another way to show what I mean
skill-missed-stop|travel|At the next stop, the route map says the return bus is on another street.|Check the map from a familiar safe place|Ask transit staff where to wait
skill-bus-late|travel|The replacement bus arrives with a different route number.|Check its destination before boarding|Ask the driver or transit staff about my stop
skill-rideshare|travel|The app changes the assigned driver just before pickup.|Compare the updated ride details|Contact the service through its official app
skill-scam|privacy|Another message arrives claiming the previous request failed.|Leave the message unanswered|Contact the company through a known official channel
skill-stranger|privacy|A second visitor says the first person sent them.|Keep the door closed while checking|Call the building office using the known number
skill-posting|privacy|A friend points out another identifying detail in your photo.|Choose another photo or edit it before posting|Ask the friend to help review what is visible
skill-online-friend|privacy|The online friend sends a new story asking you to keep the request secret.|Keep my money and information private|Talk with someone I trust about the request
skill-space|boundary|Alex offers a hug again in front of a group.|Say or show what greeting I prefer|Ask someone to support my boundary if I want
skill-high-shelf|service|A staff member brings down a different size than you wanted.|Check the label before deciding|Ask if they can help find the size I meant
skill-laundromat|service|The washer you waited for becomes available but has a problem sign.|Choose a different available machine|Ask the attendant what is working
skill-library-card|service|Your new library card won't scan at checkout.|Check the card number on the slip|Ask the desk worker to check the account
skill-elevator|service|The library event is on an inaccessible floor today.|Check if there is an accessible route|Ask staff about moving the activity or joining another way
skill-food-gloves|safety|A new food preparation task starts and you notice the supplies are different.|Pause and review the task instructions|Ask the trained lead to show the correct supplies
skill-food-hot|safety|Someone asks you to move another pan using unfamiliar equipment.|Wait until I know it is safe|Ask the trained kitchen lead for help
skill-food-rush|safety|Two new orders arrive just as a coworker asks for help.|Keep the current order separate|Ask the lead which job should happen first
skill-retail-spill|safety|People start approaching the area before the cleanup is finished.|Stay clear of the hazard and alert others|Get the designated worker to manage the area
skill-retail-dates|safety|A product has a date you cannot read.|Set it aside for review|Ask the stock lead to check the label
skill-cust-chemicals|safety|An unmarked bottle appears in the cleaning cart.|Leave it unused|Ask the supervisor to identify it safely
skill-cust-wet-floor|safety|A person needs to pass the hallway while the floor is still wet.|Stay clear and point out the barrier|Ask the lead for an accessible alternate route
skill-land-gear|safety|The protective equipment is damaged before your next task.|Do not start the task yet|Ask the supervisor for suitable equipment
skill-land-heat|safety|The next outdoor task begins but you are feeling unwell.|Stop and tell someone how I feel|Ask the supervisor for help and a safe place
skill-land-bees|safety|A second work area also has insects near the equipment.|Stay away from that area|Ask the supervisor to reassess the task
skill-call-911|safety|After the fictional emergency is handed over to responders, someone asks what happened.|Describe only what I saw|Ask the responder what information they need
skill-fire-alarm|safety|After everyone is outside, someone suggests returning before the all-clear.|Stay at the designated safe area|Ask the responsible person for official updates
skill-lost-phone|safety|Someone messages a friend claiming to have your phone and asks for a code.|Do not share codes or meet alone|Use known official recovery channels with support
skill-lost-place|safety|Your first directions don't match the street sign.|Wait somewhere safe and check the place name|Ask a trusted public worker for help
skill-storm|safety|The weather update changes before your planned trip.|Recheck official updates before deciding|Ask the person expecting me about changing the plan
skill-retail-find|work|The product is available in two sizes and the shopper hasn't chosen one.|Show both sizes without choosing for them|Ask the shopper which one they want
skill-cust-checklist|work|Your relief worker arrives before the remaining room is finished.|Make a clear list of completed and pending work|Ask the lead to agree on the handoff
skill-office-phone|work|A caller asks for information you are not authorized to share.|Take an appropriate message without sharing private details|Ask the designated coworker to handle the request
skill-office-mail|work|Another item has a similar but not identical recipient name.|Separate it for verification|Ask the mailroom lead to check the recipient
skill-office-copier|work|The copier shows a new error after the paper jam clears.|Stop using it and read the approved instructions|Ask the designated support person for help
skill-rights-break|work|Your next break is scheduled during a busy period.|Ask about my break before the rush|Ask a trusted supporter to help plan the conversation
skill-rights-paystub|work|Payroll says they will check the hours next week.|Keep a note of the dates and follow-up|Ask payroll who to contact if it remains unresolved
skill-rights-accommodation|work|The adjustment helps in one room but not in another.|Describe what still gets in my way|Ask to discuss another practical adjustment
skill-rights-unfair|work|A coworker asks you to keep the repeat teasing quiet.|Keep my own factual notes if I want|Ask a trusted contact about the reporting options
skill-rights-disclose|work|A coworker asks why you use a different tool.|Share only what I choose to share|Ask for help setting a privacy boundary
skill-co-feedback|work|The next feedback is different from what another supervisor said.|Compare the instructions before changing my work|Ask for one clear example
skill-co-conflict|work|Both you and your coworker are asked to finish the same task.|Check who is assigned which part|Ask the supervisor to clarify the task split
skill-co-smalltalk|social|Lee asks about a topic you do not want to discuss.|Change the subject politely|Say I would rather talk another time
skill-co-lunch|social|The table is full when you arrive for your next break.|Choose a quiet place for myself|Ask if anyone wants to sit somewhere else
skill-co-microwave|social|Your break is nearly over and the microwave is still busy.|Choose a meal option I already have|Ask about another available time or microwave
skill-new-friend|social|Your new friend takes a few days to answer a message.|Give them time and make my own plans|Send one friendly check-in without demanding a reply
skill-ask-out|social|Dana says she needs time to think about the invitation.|Give Dana space to decide|Ask whether she wants to talk about it another day
skill-first-date|social|The person suggests changing a plan you were comfortable with.|Keep my original boundary|Suggest another public plan or leave
skill-friend-upset|social|Your friend wants to talk again but you need a little time.|Say when I might be ready|Ask if we can use a quieter way to talk
skill-rx-pickup|health|The label contains a name or instruction that you don't recognize.|Wait to use it and check the printed information|Ask the pharmacist to verify it
skill-rx-question|health|The pharmacy answer uses a word you don't know.|Write the word down|Ask for an explanation in plain words
skill-rx-not-ready|health|You hear an estimated ready time but your ride leaves earlier.|Make a safe plan to return without rushing|Ask the pharmacy about available pickup arrangements
skill-rx-line|health|Your ride arrives while you are still waiting.|Let the driver know I need to change the plan|Ask the pharmacy how to arrange another pickup
skill-salon-what|service|The stylist shows two options that look similar.|Point to the one I prefer|Ask to see or describe the difference
skill-salon-talk|service|The stylist begins a conversation while you would rather relax.|Say I prefer a quiet haircut|Use my communication card to explain
skill-salon-dislike|service|The stylist asks if the change they made is enough.|Look in the mirror and decide|Ask to check the specific part that still bothers me
skill-salon-pay|service|The amount on the receipt differs from what you expected.|Compare the receipt with the service list|Ask the desk to explain the difference
skill-gym-desk|service|Your membership card doesn't scan on the next visit.|Check the card and account message|Ask the front desk to verify my membership
skill-gym-machine|service|A machine has instructions different from the other machine.|Wait until I understand the instructions|Ask trained staff to show me how to use it
skill-gym-share|service|Two people are waiting for the same equipment.|Choose another activity while I wait|Ask staff about the shared-use arrangement
skill-gym-wipe|service|The cleaning supplies are empty when you finish using equipment.|Leave the equipment free and note the problem|Ask staff where the approved supplies are
skill-gym-locker|service|Someone starts filming in a shared changing area.|Move to a private place if possible|Notify staff about the privacy concern
skill-post-package|service|The package is weighed and the price is higher than expected.|Compare shipping options before choosing|Ask the clerk about a less expensive option
skill-post-stamps|service|You are unsure whether a bigger envelope needs more postage.|Keep it ready for a check|Ask a postal worker to confirm the postage
skill-post-pickup|service|The clerk says another document is needed to release the package.|Check the pickup notice|Ask which document to bring next time
skill-post-suspicious|service|Another unexpected parcel is delivered with unclear sender information.|Leave it alone and wait for official information|Ask the appropriate postal or building contact for help
skill-rest-seat|service|The available table is difficult for you to use.|Say what seating would work for me|Ask staff to show another accessible table
skill-rest-order|service|The server cannot verify a new ingredient.|Wait for clear information or decline the item|Ask the server for a confirmed suitable alternative
skill-rest-wrong|service|The replacement meal is offered but you are no longer hungry.|Decide whether I want to accept it|Ask about another way to resolve the order
skill-rest-bill|service|The group total includes something you did not order.|Check my items on the receipt|Ask the server to help separate the charges
skill-movie-tickets|service|Another person is sitting in your assigned seat.|Check the ticket and row again|Ask theater staff to help resolve it
skill-movie-quiet|service|Your phone vibrates several times during the next film.|Turn off notifications or step out|Ask my companion to help if I want
skill-movie-loud|service|The conversation near you continues after your first request.|Move to another available seat if allowed|Ask theater staff about a quiet option
skill-movie-snacks|service|The snack line is still long when the movie begins.|Decide whether the snack can wait|Ask about another way to order later
skill-cc-club|service|A club changes its meeting day and you cannot attend.|Check my schedule for other sessions|Ask the organizer about another group or time
skill-cc-signup|service|The signup sheet asks for information you do not want public.|Leave that field blank for now|Ask the organizer for a private signup option
skill-cc-class|service|The first activity uses materials that are hard for you to handle.|Choose an accessible way to participate|Ask the instructor about adapting the materials
skill-cc-contact|service|A club member asks to add you to a group chat.|Decide what contact details I want to share|Ask how the group uses members' information
skill-apt-rent|money|The rent receipt lists a different payment amount.|Compare it with my records|Ask the office to correct or explain it
skill-rent-day|money|A bill comes in on the same day rent is due.|Review my fictional budget and due dates|Ask a trusted supporter to help organize the payments
skill-laundromat-pay|money|The machine takes payment but doesn't start.|Save the payment information and machine number|Ask the attendant about the machine
skill-apt-repair|home|The repair time changes after you arranged to be home.|Check the new time against my schedule|Ask the office to arrange a time I can accept
skill-apt-notice|home|A second notice has a date that differs from the first.|Compare the notices and keep both|Ask the office which one applies
skill-apt-entry|home|A worker arrives at a different time than agreed.|Explain that the time doesn't work for me|Ask the office to verify the appointment
skill-loud-neighbor|home|The noise returns after you spoke with the neighbor.|Keep a note of what I actually hear|Ask the building contact about available options
skill-call-maintenance|home|Maintenance says a part is on order but gives no timeframe.|Keep a record of the request|Ask when to check back
skill-guests|home|Your invited guest asks to bring someone else.|Decide whether that fits my plans|Ask for time to discuss the visit
skill-roommate|home|Your roommate wants to change the shared cleaning arrangement.|Suggest a schedule that works for both of us|Ask to talk through the change together
skill-landlord-rights|home|A visit is proposed at a time that doesn't work for you.|Ask for a different time in writing|Ask a trusted housing support contact about my options
skill-laundromat-share|home|The dryer is still occupied when your wash finishes.|Choose another available dryer or wait|Ask the attendant about how to handle occupied machines
skill-id-number|service|The office calls a number close to yours but not yours.|Check my ticket and the posted number|Ask at the desk if I missed my turn
skill-id-form|service|A field on the form uses an unfamiliar word.|Leave the field until I understand it|Ask an office worker what it means
skill-id-photo|service|The camera setup makes it difficult to look where asked.|Say what would help me|Ask about an accessible photo arrangement
skill-id-missing|service|The office gives you a list of missing papers.|Keep the list and plan the next visit|Ask which alternatives the office accepts
skill-uc-checkin|health|The waiting room staff ask for information you already gave.|Check what is being requested|Ask if I can share it privately or in another format
skill-uc-explain|health|A clinician asks a follow-up question that is hard to answer.|Use my notes or communication tool|Ask them to give me more time or rephrase
skill-uc-wait|health|The wait continues and something about how you feel changes.|Tell the staff what has changed|Ask a support person to help me communicate it
skill-uc-instructions|health|At home, a printed instruction is unclear.|Keep the instructions and write my question|Contact the clinic or pharmacist for clarification
skill-plan-invite|social|Your friend likes the idea but is busy that day.|Offer a different day without pressure|Ask if they would prefer to choose the plan
skill-plan-yes-no|social|Someone asks you again after you declined an invitation.|Repeat my choice calmly|Ask for space or support if I want
skill-plan-cancel|social|Your new plan also needs to change.|Explain honestly and suggest another option|Ask if we can leave it for another day
skill-group-join|social|The group changes topics before you get a turn.|Wait for another opening or listen|Ask if I can add something
skill-group-subject|social|Someone wants to keep discussing the original topic.|Respect their interest and decide whether to stay|Suggest another time to talk about my topic
skill-alarm-chirp|safety|The building contact says someone will check the alarm later.|Keep the concern on my list and follow the building's safety process|Ask who to contact about unresolved safety concerns
skill-knock|safety|Someone comes back and says their visit is urgent.|Keep my door closed until I verify who they are|Contact the building office through a known number
skill-maintenance-knock|safety|The worker says the planned job now includes another room.|Check what was arranged before agreeing|Ask the office to confirm the scope
skill-kitchen-fire|safety|After the fictional emergency is resolved, you are offered a chance to review the safety plan.|Look at the posted plan without attempting repairs|Ask the designated safety person for a review
skill-power-out|safety|The lights come back but a device still isn't working.|Leave the device alone until it can be checked|Ask the appropriate building or utility contact
skill-gift-card-scam|privacy|The sender says they will be angry if you do not act today.|Keep my money and codes private|Verify the request with the real person using a known contact
skill-hk-sign|work|The room status changes on the housekeeping list.|Check the updated room assignment|Ask the supervisor what access is permitted
skill-hk-found|work|A guest asks you about something that was handed in.|Follow the lost-property process without guessing|Ask the designated desk worker to assist
skill-hk-towels|work|Another room needs towels before more have arrived.|Check what supplies are available|Ask the lead how to prioritize the rooms
skill-ac-feed|work|The feed container has a different label from the care list.|Set it aside until it is checked|Ask the trained animal-care worker to verify it
skill-ac-nervous|work|A visitor wants to approach an animal that is still nervous.|Give the animal space|Ask the trained handler to guide the interaction
skill-ac-clean|work|The kennel cleaning plan changes for one animal.|Review the assigned procedure before starting|Ask the lead about the changed plan
skill-pk-label|work|Two packages have almost identical labels.|Keep them separate for checking|Ask the line lead to verify the labels
skill-pk-heavy|work|The next box is harder to handle than expected.|Wait for suitable equipment|Ask the team lead to arrange help
skill-pk-speed|work|The line is moving faster than you can safely check the items.|Pause my task and make the issue known|Ask the line lead to review the pace
skill-cw-customer|work|Another customer asks for service that isn't on the posted list.|Explain what services are listed|Ask the lead to handle the unusual request
skill-cw-equipment|work|A second piece of equipment makes an unexpected sound.|Leave it unused|Ask the authorized worker to inspect it
skill-cw-tip|work|The next customer offers a tip to only one member of the team.|Check the workplace's tip policy|Ask the supervisor how tips are handled
skill-prep-knife|work|The prep station has a tool you have not been trained to use.|Wait and use only approved equipment|Ask the trained lead for instruction
skill-prep-labels|work|A second container is missing its preparation date.|Keep it separate from ready items|Ask the food-safety lead to verify it
skill-prep-allergy|work|A coworker asks you to confirm an ingredient you cannot identify.|Do not guess about the ingredient|Ask the trained lead to verify the order
skill-boss-problem|work|Your supervisor asks for a specific example of the problem.|Prepare a factual description|Ask for a private time to explain it
skill-boss-dayoff|work|The requested day is busy and your boss suggests another date.|Check my own commitments before deciding|Ask whether another arrangement is possible
skill-boss-schedule|work|A new schedule conflicts with an appointment.|Compare the dates and times|Ask for a discussion about alternatives
skill-boss-feedback|work|Your supervisor asks what support would make the task easier.|Describe one thing that would help|Ask to try an example together
skill-boss-confused|work|A coworker gives instructions that conflict with the supervisor's explanation.|Check the written steps before proceeding|Ask the supervisor to clarify
skill-vol-pantry|work|The pantry receives a new donation that is not on its sorting list.|Set it aside for a check|Ask the pantry lead where it belongs
skill-vol-shelter|work|A volunteer asks you to do a task you have not learned.|Stay with the work I know|Ask the coordinator for training or another task
skill-vol-park|work|A cleanup team finds an unfamiliar object in the grass.|Stay away from the object and let others know|Ask the designated cleanup leader to assess it
skill-password-friend|privacy|The friend says sharing passwords is how you prove you trust them.|Keep my password private and explain my boundary|Ask a trusted person to help me plan a reply
skill-code-call|privacy|Another caller claims the old sign-in code did not work.|Do not share the code|Contact the service using the official site
skill-ai-voice|privacy|A familiar voice sends another urgent request with different details.|Wait and verify the request independently|Call the real person using a known number
skill-free-trial|privacy|The reminder says the trial renews tomorrow.|Check the cancellation terms before deciding|Ask the service about the renewal in its official app
skill-in-game|privacy|A game offers a timed offer that costs real money.|Leave the offer and check my spending plan|Ask someone I trust to help review the price
skill-wrong-charge|privacy|The company sends a reply you do not recognize.|Check the reply against the official support channel|Ask the bank or provider using a known contact
skill-photo-ask|privacy|Your friend agrees to a private message but not a public post.|Keep the photo within the agreed audience|Ask if they would prefer no sharing at all
skill-photo-of-me|privacy|The person says they removed a photo but it is still visible elsewhere.|Keep a record of where it is still visible|Ask the platform or trusted support about reporting it
skill-location|privacy|An app asks to share your location all the time.|Review who can see my location before agreeing|Ask for help checking the privacy settings
skill-eye-visit|health|You receive a new instruction you don't fully understand after the exam.|Write down the part I want to ask about|Call the eye clinic for clarification
skill-blood-test|health|You want to know when and how you will hear the results.|Note my question and the appointment date|Ask the clinic how results will be shared
skill-vaccine|health|The clinic offers another appointment and you have a question.|Write my question before deciding|Ask a clinician to explain the appointment
skill-noisy-night|access|The next night is noisy again even after your first change.|Choose a calm option that feels useful|Ask a trusted person to help explore other ways to rest
skill-calm-plan-work|access|Your usual calming place is occupied.|Choose a different quiet option|Ask my supervisor about another space
skill-calm-plan-people|access|Someone offers help without asking what you want.|Say which help I do or don't want|Ask them to wait while I choose
skill-staff-leaves|grief|A new staff member starts and wants to know your routine.|Share only the things I want them to know|Ask a trusted person to introduce us at my pace
skill-moving-away|grief|You find a familiar object while unpacking and miss your old home.|Take time to remember the old place|Ask someone I trust to share a memory with me
skill-pet-died|grief|A friend asks whether you want another pet right away.|Say I need time or don't want to decide|Ask to talk about the pet I miss instead
skill-someone-died|grief|A gathering is planned to remember your grandfather.|Decide whether and how I want to join|Ask for support making a plan that fits me
skill-friend-moves|grief|Your friend suggests staying in touch, but your schedules are different.|Choose a way to reach out that suits me|Ask them what amount of contact works for them
skill-program-closes|grief|You are offered a visit to a different program.|Decide whether I want to visit|Ask to learn about the choices with someone I trust
skill-ask-kiss|boundary|Later, a person asks for another kind of affection.|Ask and wait for their answer|Suggest spending time together without touching
skill-change-mind|boundary|The other person looks disappointed when you change your mind.|Repeat what I want now|Ask for space or help leaving if I choose
skill-hear-no|boundary|The person says they would still like to be friends.|Respect their answer and give them space|Ask what kind of contact they are comfortable with
skill-um-again|service|At another counter, the worker writes your name wrong on the cup.|Spell it or show it on my phone|Keep the cup and say my name once more
skill-um-direct|health|At the next visit, a new person at the desk asks Rosa your birthday.|Answer it myself|Show my card that says to talk to me
skill-um-fast|health|A nurse calls and leaves a fast message with a phone number.|Play it again and write the number down|Ask the clinic to send it in writing
skill-um-tone|boundary|A coworker sends you a message with only one word and no picture.|Ask what they mean|Wait until I see them in person
skill-um-wait|social|In a video call, two people talk at the same time and you lose your turn.|Use the raised hand button|Type my idea in the chat
skill-um-wrong|service|Your phone battery is low, and your talk board won't open.|Point to things and use my hands|Ask for paper and a pen
skill-um-stop|boundary|Ray waves at you the next evening, and you don't want to talk.|Wave back and keep walking|Say that I'd like some quiet tonight
skill-hl-out|home|The next week, the store has your bread but the price went up.|Keep my usual bread and change something else|Try the other bread this week
skill-hl-receipt|money|On your next trip, the price at the register is higher than the shelf tag.|Point to the shelf tag and ask|Decide if I still want it at that price
skill-hl-dinner|social|A friend picks the next restaurant, and you don’t know what it’s like there.|Look at the menu and photos first|Ask my friend for a quiet time to go
skill-hl-washer|home|Someone is waiting for your washer and your clothes aren’t done.|Tell them how many minutes are left|Move my dry things out as soon as they’re done
skill-hl-leak|home|A week after the repair, there is a small drip again.|Send a new picture with the date|Call and ask for the same worker
skill-hl-turns|home|Omar forgets his turn two nights in a row.|Ask him what got in the way|Look at the chart together and change it
skill-hl-double|home|Two weeks later, someone asks you to do something on a day that’s already full.|Check my calendar before I answer|Offer a different day
skill-hl-shower|health|A new person comes to help and hasn’t read what you like.|Tell or show them my list|Ask for someone I know today
skill-hl-meals|home|Someone new moves in and can’t eat eggs.|Ask them what they like to cook|Keep a list of what each person eats
skill-hl-notice|money|Another letter comes, this time from a company you don’t know.|Show it to someone I trust|Look up the company’s real number myself
skill-hl-moved|home|You can’t find your keys, and nobody has moved them this time.|Look in the places I use most|Ask Drew to look with me
skill-out-three|schedule|The next day, the bank is open, but the line goes out the door.|Come back later in the morning|Do my other stop first
skill-out-route|travel|On the way home, the ramp has a parked bike in front of it.|Ask someone to move it|Go around by the park
skill-out-platform|travel|The next week, the sign and your ticket show two different numbers.|Ask a worker which one is right|Wait where I can see the big sign
skill-out-missed|travel|Two days later, bus 4 is slow again.|Take bus 12 from the start|Leave ten minutes earlier
skill-out-pickup|travel|The next driver parks across a busy street.|Ask them to come to my side|Call and say I can’t cross here
skill-out-concert|social|Lena asks you to a concert indoors, where you can’t sit outside.|Ask about breaks and quiet rooms first|Say no, and offer something else
skill-out-library|service|The text says your book is ready, but the library closes in ten minutes.|Ask them to hold it until tomorrow|Ask how many days I have to pick it up
skill-out-volunteer|boundary|A month later, Sam asks for one more day again.|Say what I can do|Say no, and that Tuesdays are still good
skill-out-try|social|The class you liked moves to a time when you work.|Ask if there’s another group|Try something new from the list
skill-out-meeting|service|A week later, a neighbor says your idea costs too much.|Tell him why it matters to me|Say we don’t have to agree
skill-out-vote|privacy|At dinner, someone asks who you voted for.|Say it’s private|Tell them only if I want to
skill-out-crossing|safety|The new light works, but cars still turn in front of you.|Wait until the cars have stopped|Tell the town what I see
skill-out-visit|health|The clinic calls. They want to move your next visit to the morning.|Say mornings don’t work for me|Ask about a ride for that time
skill-out-storm|safety|Another day, you’re out on your own when the sky gets dark.|Go into the nearest building|Check the alert on my phone
skill-tg-invite|social|Two weeks later, Jordan invites you to something you don’t like.|Say no kindly, and thank him|Offer something we’d both like
skill-tg-changed|boundary|Next time, you’re the one who wants to let go.|Say “I need a break”|Let go and step back
skill-tg-pace|social|A new friend sends you twenty messages a day.|Tell them how many I like|Answer once, in the evening
skill-tg-meant|social|The next plan says “the usual place.”|Ask which one, and send a picture|Say the street name
skill-tg-hugs|boundary|At the next party, a new person asks “Hug?” first.|Say no thanks, and wave|Say yes if I want to this time
skill-tg-date|safety|Before the second date, plans change at the last minute.|Tell my friend the new place|Say I’d like to keep the first plan
skill-tg-over|safety|A month later, you see Alex at the bus stop.|Stand near other people|Nod and take the next bus
skill-tg-plan|boundary|At work, someone asks why your hair is blue.|Say “Because I like it”|Change the subject
skill-tg-birthday|social|A friend asks why they weren’t invited.|Say it was a small one this year|Offer to do something, just us two
skill-tg-copy|safety|A few days later, you hear the same voices on the bus.|Sit near the driver|Get off and call someone I trust
skill-tg-sad|boundary|A friend wants to help you, and gives you ten ideas.|Say “I just want company”|Pick one and leave the rest
skill-tg-holiday|grief|In January, a song comes on that she loved.|Listen to it all|Turn it off, and that’s okay, too
skill-hv-list|health|At the next visit, there’s a new doctor who doesn’t know you.|Give them my list first|Ask for a minute to say who I am
skill-hv-move|health|On Thursday, your ride is late.|Call the clinic and say so|Ask for a later time the same day
skill-hv-unclear|health|On Friday, your ankle still hurts.|Call and ask what to do next|Read my paper again first
skill-hv-notice|health|Two days later, you remember the name of the cream.|Call and tell them|Write it down for the next visit
skill-hv-who|privacy|Your aunt asks what the doctor said.|Say it’s private|Tell her only one thing
skill-hv-hospital|health|In the afternoon, a new nurse starts her shift.|Show her my card|Ask her to read the front of my file
skill-hv-worse|health|A few weeks later, you wait at the dentist and feel sick.|Tell the desk right away|Ask to lie down
skill-hv-home|health|After three days, two parts of your paper say different things.|Call the number and ask|Ask someone to read it with me, then call
skill-hv-label|health|Next month, the pills are white and round again, but smaller.|Ask the pharmacist before I take one|Put the old bottle next to it and ask
skill-hv-dentist|health|Next time, another dentist is there.|Tell her my stop sign before we start|Ask for Alex
skill-hv-cake|food|A week later, a coworker brings cookies with a label.|Read the label myself|Ask someone to read it to me
skill-wk-question|work|You get the job. Now the form asks if you need any changes at work.|Write down what helps me|Ask to talk about it in person
skill-wk-shift|schedule|A month later, your art class moves to Thursday.|Tell Pat as soon as I know|Ask Lee about swapping again
skill-wk-week|work|In the second week, Lee is on vacation.|Ask who to call when the belt stops|Look in my notes first
skill-wk-noise|access|The quiet end gets a new, loud machine.|Tell Pat what changed|Go back to the list of ideas
skill-wk-box|work|The next day, someone else’s box is wrong, and you see it.|Tell them kindly|Show Drew
skill-wk-two|work|On Saturday, three people need you at once.|Say who is next, out loud|Call for a coworker
skill-wk-coach|boundary|A new coach starts and tells you every step again.|Say what I can already do|Show my picture list
skill-wk-refund|work|The same man comes back and asks for you.|Say the same sentence again|Ask a coworker to stand with me
skill-wk-leave|work|At the new job, someone asks why you left the old one.|Say I wanted to try something new|Say one good thing about it
skill-dg-newnumber|safety|A week later, Nia really does get a new phone.|Check with her the same way|Ask her to call me from it
skill-dg-locked|technology|Next month, another app wants a new password.|Make a new one and write it down|Ask someone to sit with me
skill-dg-renew|money|A new app says “Try it free!”|Write the last free day in my calendar|Read what it costs after that
skill-dg-shoes|money|The same ad comes back with a new shop name.|Close it|Look up the shop first
skill-dg-group|privacy|Drew posts a picture of you without asking.|Ask him to take it down|Say which one I’d like better
skill-dg-stop|safety|A new person in the chat asks where you live.|Don’t answer that|Ask why they want to know
skill-dg-answer|technology|The helper gives you the opening hours of the pool.|Check the pool’s own page|Call the pool
skill-dg-draft|technology|You want help with a birthday card.|Tell the helper two true things about my friend|Write it myself
skill-dg-slow|technology|Your phone asks for an update.|Look for it in Settings|Do it at night, on the charger
skill-dg-parcel|safety|A real delivery note is on your door, with a phone number.|Look up the number myself|Go to the post office with it
skill-dg-gone|safety|A friend loses her phone and is very upset.|Let her use mine to call it|Help her find the page to lock it
skill-old-words|health|A form at the bank has tiny letters, and your glasses are at home.|Ask for a bigger copy|Take a picture and zoom in
skill-old-hear|social|In a loud restaurant, you can't follow your friends.|Move to a seat in the corner|Ask them to talk one at a time
skill-old-slower|work|A new boss doesn't know about your back.|Tell them what I can and can't lift|Ask Pat to tell them what we agreed
skill-old-stop|work|A month later, you miss your coworkers on your free days.|Visit them at lunch|Look for a group that meets on that day
skill-old-cane|travel|The stairs at the station have no railing.|Look for the elevator|Ask someone to walk next to me
skill-old-sweetie|boundary|A nurse talks to you in a baby voice.|Say that I'm an adult|Ask for someone else
skill-old-forget|home|You can't remember if you took your pills this morning.|Look at my pill box|Call the pharmacist before I take more
skill-old-night|safety|You sleep at a friend's place, and you don't know the way to the bathroom.|Ask them to leave a light on|Look at the way before I go to bed
skill-lw-ask|social|Your sister says you moved too fast.|Tell her how we decided|Say that it's my choice and leave it there
skill-lw-team|boundary|A new staff person talks only to Jordan and not to you.|Say that it's my home, too|Ask Jordan to turn to me
skill-lw-money|money|The power bill is much higher this month.|Look at the bill together|Ask the power company about a plan
skill-lw-things|home|Jordan wants to bring a fish tank, and there's no room.|Measure the space together|Ask what else could go
skill-lw-habits|home|Jordan's alarm rings at five, three times.|Ask him to use one that only shakes|Talk about it at dinner
skill-lw-alone|social|Jordan has a bad day and wants to be alone.|Give him an hour|Ask him if he wants tea first
skill-lw-guests|home|Your friend wants to stay for a week.|Ask Jordan before I say yes|Offer two nights
skill-lw-ending|boundary|Jordan still has your key.|Ask for it back|Ask the building to change the lock
skill-hp-fall|safety|A stranger falls on the ice in front of you.|Ask if they are hurt|Stay with them and call for help
skill-hp-new|work|Sofia does a task in another way, and it works, too.|Tell her I like her way|Ask Walt if both ways are okay
skill-hp-sick|social|Lena is well again and now you have her cold.|Tell her what I need|Order soup and stay in bed
skill-hp-secret|safety|Nia texts you at night that she's scared.|Call 911 if she's in danger now|Call the person who is helping her
skill-hp-toomuch|boundary|Someone else asks you for a favor on your rest day.|Say when I could do it|Say no without a reason
skill-hp-cat|home|Casey's key doesn't work today.|Call Casey|Ask the building office for help
skill-hp-lost|safety|A child on the street is crying and can't find his mother.|Stay with him where people can see us|Ask a store worker to call for help
skill-hp-seizure|safety|At work, someone you don't know has a seizure.|Look at the clock and clear some space|Tell someone to call 911, because we don't know them
skill-st-leaving|grief|A month later, you see Dana in the store.|Wave and say hello|Keep walking if I don't feel like it today
skill-st-new|safety|Someone says they're from the agency, but the office has never heard of them.|Keep the door locked|Call 911 if they don't leave
skill-st-noshow|safety|Your helper is here, but wants to leave an hour early.|Say that I still need help until noon|Call the office with him there
skill-st-other|boundary|The new person is good, but talks the whole time.|Ask for quiet in the shower|Put on my music
skill-st-phone|boundary|Your helper plays a video out loud on the bus.|Ask her to use headphones|Tell her how it feels for me
skill-st-friends|social|Another staff person says yes and wants to be friends online.|Ask what the agency's rule is|Say that I'd like to keep it to work time
skill-st-money|money|Your receipt and your change don't match after shopping with staff.|Count it again together|Tell someone I trust the same day
skill-st-plan|service|Your new plan has a goal you never talked about.|Ask who added it|Cross it out and say why
skill-ms-fail|technology|It says “Delivered,” but your friend never answers.|Call instead|Wait until tomorrow and ask
skill-ms-wrong|technology|Someone sends you a message that's meant for another person.|Tell them, and don't pass it on|Delete it
skill-ms-screen|privacy|Someone you don't know asks you to share your screen.|Say no and end the call|Ask someone I trust first
skill-ms-popup|safety|A man calls and says your computer sent him an error.|Hang up|Ask a librarian or someone I trust
skill-ms-group|boundary|Someone adds you to a group you don't want.|Leave the group|Ask them to ask me first next time
skill-ms-update|technology|An app you like is gone after the update.|Search for its name in the app store|Ask at the library or the phone shop
skill-ms-talker|access|Your talk app works, but the sound is off.|Turn the screen around so they can read it|Use my paper card
skill-bk-nuts|work|The next customer asks about sesame.|Read the label and ask Lena|Say that I don't know yet
skill-bk-tray|safety|A new helper reaches for a hot tray with a towel.|Say stop, and hand over the mitts|Call Lena
skill-bk-early|work|Your shift moves to five every day next week.|Tell Lena what I can do|Try it for one week and then talk
skill-cf-oat|work|The next customer has an allergy to milk.|Wash my hands and use clean things|Ask Sofia to watch me make it
skill-cf-rush|work|A coworker is out, and the line is long again.|Tell people it will take a bit longer|Ask Sofia what comes first
skill-cf-walt|boundary|Walt isn't there for three days.|Ask Sofia if she has seen him|Save his newspaper for him
skill-th-seat2|work|Someone in a wheelchair finds a coat on the open space.|Ask whose coat it is|Call Jordan to help
skill-th-film|work|The same man comes back the next week.|Tell Jordan before the movie starts|Do my job and keep an eye out
skill-th-lost|safety|A woman says she is the boy's aunt and wants to take him.|Say that Jordan has to come first|Stay with him where people can see us
skill-cc-snack|safety|Someone brings a birthday cake with no label.|Ask Amina before anyone eats|Give Ben his own snack first
skill-cc-alone|boundary|A father asks you to take his son to the restroom.|Get the teacher|Say that my job doesn't include that
skill-cc-sad|safety|A week later, Zoe says that she is happy today.|Say that I'm glad, and tell Amina|Draw with her and listen
skill-dl-wrong|work|Nobody opens the door, and the box is heavy.|Call the customer|Leave a card and take the box back
skill-dl-dog|safety|The next house has a sign that says there is a dog.|Look over the gate before I open it|Call the customer first
skill-dl-stairs|safety|The customer asks you to move an old couch, too.|Say that Omar decides about that|Say no, because my back is tired
skill-cp-private|privacy|A coworker asks what you read today.|Say that it's private|Talk about something else
skill-cp-save|technology|The screen says an update will start in one minute.|Save my work now|Pick a later time for the update
skill-cp-eyes|health|Your eyes still hurt after a week.|Make an appointment for an eye exam|Tell Lee and change the plan again
skill-fw-paper|access|The steps change, and there's a new page of small print.|Ask Pat to show me what changed|Make new pictures with Drew
skill-fw-twoboss|work|Pat and Lee both send you a message at the same time.|Answer both in one message|Ask which one comes first
skill-fw-handoff|work|Drew leaves a note, but you can't read his writing.|Call Drew and ask|Show Mei the note
skill-fw-clock|technology|The clock is broken, and there's a paper list by the door.|Write my name and the time|Take a picture of what I wrote
skill-fw-talker|access|Your device's battery is low, and you have two hours left.|Charge it on my break|Use my paper card and point
skill-fw-fade|work|Robin is sick on a Friday.|Write down my questions for next week|Ask Pat or Drew
skill-fw-party|social|There's a lunch for someone's birthday during work.|Go and stay for ten minutes|Sign the card and eat on my own
skill-fw-change|work|The front desk is harder than you thought.|Tell Lee what's hard|Ask for more days next to Priya
skill-mc-drink|health|At a wedding, everyone gets a glass for a toast.|Lift my glass with water in it|Ask for something without alcohol
skill-mc-vape|health|Drew stopped a month ago. Today he's in a bad mood.|Ask if he wants company|Give him some space
skill-mc-tattoo|boundary|A stranger says that tattoos are ugly.|Say that I like mine|Walk on and say nothing
skill-mc-ticket|money|You win $50 on your one ticket for the week.|Put it in my savings|Spend some and save some
skill-mc-later|money|The store offers a card with 20% off today.|Ask what it costs if I pay late|Say no, and pay the full price
skill-mc-dog|home|Biscuit is sick on a day when you work.|Ask someone I trust to take him to the vet|Call work and say what happened
skill-mc-drive|travel|A friend asks for a ride before you have your license.|Say not yet|Look up the bus together
skill-mc-faith|boundary|Your aunt is upset that you went somewhere new.|Tell her what I liked about it|Say that it's my choice
skill-mc-jury|service|A friend says that jury duty is only for smart people.|Say that everybody can be asked|Tell them what I learned about it
skill-mc-sign|money|A new phone plan has five pages of small print.|Ask for a page with the main points|Take it home and read it with someone
skill-mc-baby|boundary|Your mother says that you can't be parents.|Tell her what we found out|Say that we'll talk when we're ready
skill-mc-alone|travel|The next concert ends at eleven, after the last bus.|Book a ride before I go|Leave early and take the last bus
skill-dating-app|boundary|The person suggests a last-minute change to a private location.|Keep my public plan or cancel|Talk with someone I trust before deciding
skill-jealous|boundary|You feel jealous again when your partner makes other plans.|Take time to notice my feeling without controlling them|Ask to talk when we both want to
skill-break-up|boundary|Your former partner sends another message asking to meet.|Choose whether I want to respond|Ask a trusted person to help me set a boundary
skill-broken-up|boundary|You are invited to an event where your former partner might attend.|Decide whether going feels right for me|Ask a friend to help make a comfortable plan
skill-good-partner|boundary|A partner asks you to give up an activity you enjoy.|Explain that the activity matters to me|Talk privately with someone I trust about the request
skill-bully-work|boundary|The jokes start during a different shift.|Note what happened if I want|Ask a trusted workplace contact for support
skill-bully-not-believed|boundary|A second person asks you to explain what has happened.|Decide what facts I feel comfortable sharing|Ask someone I trust to support me in speaking up
skill-bully-online|boundary|Another mean message arrives from a different account.|Keep my information private and choose whether to block|Ask a trusted person or platform support about reporting
skill-bully-bus|boundary|The same person is waiting at the bus stop on another day.|Choose where I feel safe waiting|Ask transit staff or someone I trust for support
skill-bully-help|boundary|The person who was bothered asks to handle it their own way.|Ask what they want without taking over|Offer to help them contact someone if they choose
skill-staff-mean|boundary|The person who upset you is scheduled to support you again.|Decide what I want to communicate|Ask a trusted independent support contact about my options
skill-family-no|boundary|A family member asks you to reconsider a decision you already made.|Repeat my choice without needing to explain|Ask for time or support to communicate my choice
skill-long-visit|boundary|The family visit runs later than planned.|Tell them I am ready to leave|Ask someone to help with my ride or quiet break
skill-aging-parent|boundary|A family member asks you to do more than fits your routine.|Decide what help I can offer|Ask the family to discuss other support options
skill-takes-over|boundary|Your sister starts answering a different question for you.|Say I want to answer this one|Ask the other person to speak directly to me
skill-holiday|boundary|A loud activity begins again after a quiet break.|Decide whether I want to join or leave|Ask a trusted person about another space
skill-more-say|boundary|Your family proposes a new rule without asking you.|Explain the part I want to decide|Ask for a meeting where my voice is heard
skill-officer-question|safety|The officer asks a second question you do not understand.|Say I need the question in plain words|Ask if a communication support can be used
skill-lost-officer|safety|Someone offers directions that conflict with your map.|Check the information from a safe place|Ask an identified public worker for clarification
skill-saw-crash|safety|After responders take over the fictional situation, a witness asks what you saw.|Describe only what I directly observed|Ask the responder what information is useful
skill-helper-home|safety|The responders ask for information you have difficulty saying aloud.|Show the information I want them to see|Ask them to give me time or use my communication tool
skill-meet-roommate|home|The possible roommate has a different idea about visitors.|Explain my preference for shared space|Ask to discuss how both people can choose
skill-home-tour|home|You notice a feature that may not be accessible during a second visit.|Make a list of questions about the home|Ask the housing contact about alternatives
skill-new-rules|home|A new house rule affects an activity you enjoy.|Explain what matters to me about the activity|Ask to discuss the rule with a trusted supporter
skill-lib-shelve|work|Two books have nearly the same classification sticker.|Check both labels before shelving|Ask the library lead to confirm the place
skill-lib-loud|work|Another visitor says the noise is disrupting them.|Listen and check the library's guidance|Ask the responsible worker to assist
skill-lib-story|work|The seating plan doesn't work for someone arriving with a mobility aid.|Leave a clear space and offer a choice|Ask the event lead about accessible seating
skill-laun-mix|work|A second untagged item appears in the laundry batch.|Keep the item separate from completed orders|Ask the supervisor to check the order list
skill-laun-pocket|work|A customer asks about an item you found in a different order.|Follow the found-property record without guessing|Ask the designated worker to assist
skill-laun-machine|work|A different machine displays an error.|Leave it unused until checked|Ask the trained supervisor to assess it
skill-gard-water|work|The care list for a new plant is unclear.|Check the plant's instructions before watering|Ask the plant lead what care is needed
skill-gard-load|work|A customer wants another heavy item added to the cart.|Wait for suitable handling equipment|Ask the lead to arrange the help needed
skill-gard-ask|work|A customer has a question that the tag doesn't answer.|Say I don't know rather than guessing|Ask the knowledgeable worker to assist
skill-hosp-tray|work|Two meal trays have similar room numbers.|Keep the trays separate until checked|Ask the authorized lead to verify the delivery
skill-hosp-sick|work|You receive a request to cover another shift before you feel ready.|Explain that I don't know when I can return|Ask the supervisor about the call-out process
skill-hosp-sad|work|Another person asks you to share why the patient was upset.|Keep the patient's information private|Ask the responsible staff to handle the concern
skill-recy-gear|work|A replacement item of protective equipment does not fit.|Wait before starting the task|Ask for correctly fitting equipment
skill-recy-stop|work|The line is stopped and a coworker suggests restarting before review.|Keep away from the stopped equipment|Ask the authorized supervisor about restart clearance
skill-recy-needle|work|An unfamiliar sharp item appears in another area.|Avoid handling the item|Notify the trained worker responsible for the hazard
skill-more-hours|work|Your boss offers more hours but they overlap another commitment.|Review whether the new hours fit my day|Ask whether a different shift is available
skill-ask-raise|work|Your boss asks to revisit the question at a later date.|Keep notes about my work and the agreed date|Ask how the review process works
skill-new-task|work|The new task turns out to need equipment you haven't used.|Wait and review what I know|Ask for training before I decide to try
skill-give-notice|work|Your old supervisor asks if you can work during a new-job commitment.|Check the dates before agreeing|Suggest a handoff plan that fits both jobs
skill-let-go|work|Another person asks why you left the previous job.|Decide what I want to share|Ask a trusted employment supporter how to describe my experience
skill-start-over|work|A promising job listing is different from what you expected.|Compare it with my own work preferences|Ask the contact or coach to clarify the role
skill-bank-open|money|The bank offers an optional feature with an unfamiliar fee.|Review the written information before choosing|Ask the bank worker to explain the fee
skill-bank-cash|money|The deposit receipt does not match the amount you counted.|Keep the receipt and compare the amount|Ask the teller to check the transaction
skill-bank-fee|money|A similar fee appears on a later statement.|Compare the dates and transactions|Ask the bank for an explanation of the charge
skill-bank-lost|money|A message offers to recover your missing bank card if you send information.|Keep private information to myself|Use my bank's official contact to check the message
skill-thrift-size|service|You find another coat that fits but has a different price.|Compare the fit and price with my preferences|Ask the worker about the tag
skill-thrift-damage|service|A second item has a missing part and no clear return information.|Decide whether I want it without that part|Ask the worker to explain the item condition
skill-thrift-room|service|Someone is waiting while you still need time in the changing room.|Take the time I need and respect privacy|Ask a worker if another arrangement is available
skill-thrift-give|service|You find something in a donation bag that you may want to keep.|Set it aside until I decide|Ask the person who owns it before donating
skill-train-ticket|travel|The ticket shows a station name similar to the one you wanted.|Check both names before using the ticket|Ask the ticket worker to verify my destination
skill-train-platform|travel|The display changes the platform shortly before arrival.|Check the latest official display|Ask station staff about the platform and accessible route
skill-train-late|travel|A longer delay means your connection may be missed.|Review the new options at a safe location|Ask station staff about the connection
skill-train-loud|travel|The quiet area is crowded and another train arrives.|Choose another safe place to wait|Ask staff about a quieter accessible area
skill-ride-book|travel|You receive a confirmation with the wrong pickup place.|Compare it with my planned location|Contact the ride service to request a correction
skill-ride-wait|travel|The vehicle has arrived at a different entrance.|Check the official pickup details|Ask the ride service to confirm where to meet
skill-ride-cancel|travel|A confirmation says the cancellation request is pending.|Keep the confirmation and check its status|Ask the service whether the ride was cancelled
skill-ride-noshow|travel|An update gives a pickup time that no longer works.|Choose whether I can wait safely|Ask the service about rescheduling
practice-join|social|The conversation moves on to a topic you don't know.|Listen or ask one question|Ask if I can join the next topic
practice-change|social|Alex needs to change the new time again.|Check my plans and suggest a time|Ask Alex to choose another time together
practice-borrow|social|Jordan says they need the borrowed item until tomorrow.|Decide whether that works for me|Ask when and how the item can be returned
practice-conflict|social|Sam misunderstands the next short message, too.|Explain my intended meaning in my own words|Ask if we can talk using another method
practice-invite|social|Casey declines another invitation but greets you later.|Enjoy my own plan without asking again|Ask if Casey wants to suggest a different activity
practice-privacy|privacy|Someone asks you to screenshot another person's private message.|Keep the message private|Ask the original sender what they want shared
practice-timetable|schedule|The class location is changed again on a new notice.|Compare the latest notice with my schedule|Ask the school office to confirm the room
practice-deadline|schedule|A new project task is added close to the deadline.|Update my checklist and work plan|Ask the instructor which part to prioritize
practice-notice|schedule|The field trip notice has two different departure times.|Compare the dates on the notices|Ask the organizer which time applies
practice-shift|schedule|A schedule change overlaps a planned appointment.|Check my availability before replying|Ask the supervisor if another shift works
practice-appointment|schedule|The new appointment time is close to the last ride home.|Review the ride options before agreeing|Ask the office about another time
practice-budget|money|The cost of one lunch item has changed.|Compare it with my remaining fictional budget|Ask about another item within the budget
practice-return|money|The replacement item costs more than the one you returned.|Review the receipt and my choice|Ask the clerk to explain the available options
practice-directions|work|An example shows a step not on the project checklist.|Check the difference before proceeding|Ask the instructor to clarify the steps
practice-interview|work|The interviewer asks for an example from your experience.|Take time to choose my own example|Ask them to explain what kind of example they mean
practice-order|work|The customer changes part of the order before you finish it.|Check the updated written order|Ask the customer to confirm what changed
practice-stock|work|The shelf label and product label do not match.|Set the item aside for a check|Ask the lead to verify where it belongs
practice-priority|work|A new urgent request comes in before the first is complete.|Organize the tasks by the agreed plan|Ask the supervisor to clarify priorities
practice-handoff|work|The next worker asks whether an unfinished task is done.|Explain the actual status without guessing|Ask what information they need for the handoff
student-work|work|On a new shift, the table layout is different.|Compare the new layout with my checklist|Ask for one example before starting
practice-access|access|The presentation format changes before your turn.|Choose an accessible way to present|Ask the instructor about adapting the format
student-break|access|The next activity is also noisy and you are still not ready.|Use my preferred communication to request space|Ask about an alternative activity
practice-neighbor|home|The noise returns on another night.|Keep track of what I actually hear|Ask the building contact about quiet options
student-bus|travel|The replacement stop is moved to another street.|Check the official route information|Ask transit staff for an accessible route to the stop
student-photo|privacy|Your friend agrees to one photo but someone asks to post another.|Share only the photo they agree to|Ask again before sharing the new picture
staff-work|staff|Jo tries the next task using a different method.|Wait and let Jo decide how to use the checklist|Ask Jo what kind of support they want
staff-bus|staff|A transit worker asks you another question meant for Lee.|Direct the question to Lee and allow time|Offer Lee the communication support they request
staff-photo|staff|A coworker asks to use the photo from a previous activity again.|Check the person's current choice before sharing|Ask the authorized privacy contact to clarify the process
staff-break|staff|Sam requests more time just as the group starts a new song.|Respect the break without requiring a return|Ask Sam if they want a different activity later
choice|staff|Jordan chooses a different activity when a coworker asks about the old plan.|Acknowledge the new preference without pressure|Ask Jordan what coordination support they want
handoff|staff|A second record is incomplete and the next shift needs a status update.|Record only verified facts and unresolved items|Ask the authorized observer or supervisor to clarify
access|staff|The larger controls work, but Sam wants to try a different arrangement.|Offer to let Sam test and reverse the setting|Ask which help or input method Sam prefers
support|staff|A form is still missing after the first follow-up.|State the verified status without filling gaps|Ask the responsible person about the approved follow-up process
partner|staff|A coworker starts a new message on their communication device, then pauses to think.|Wait and give the coworker control of their message|Ask whether they want help or more time
partner-repair|staff|The coworker returns and chooses a different communication method.|Wait and acknowledge their chosen method|Ask whether there is anything they want me to clarify
fj-1|work|The supervisor has a different checklist on your next morning.|Compare it with my previous checklist|Ask Pat which steps have changed
fj-2|work|A new stockroom item has no clear location.|Set it aside for checking|Ask Pat or Alex where it belongs
fj-3|work|Another customer needs help during a busy task.|Pause and check my priorities|Ask the lead how to coordinate both requests
fj-4|work|A coworker spots a similar mistake later.|Explain what I checked and what I don't know|Ask to review the affected items together
fj-5|work|Pat asks which skill you want to work on next month.|Choose a skill that matters to me|Ask about available learning support
ap-1|home|You tour another apartment with a feature you aren't sure about.|Compare it with my own home preferences|Ask the housing contact for more details
ap-2|home|A lease explanation includes an unfamiliar term.|Set the paperwork aside until I understand it|Ask someone qualified to explain it
ap-3|home|The moving plan changes when a helper is unavailable.|Choose what can wait without rushing|Ask to arrange another time or helper
ap-4|home|The repair office gives you a different arrival window.|Check whether the new time works for me|Ask the office to agree on a suitable time
ap-5|home|A neighbor invites you to a gathering you may not want to attend.|Decide whether to join or decline|Ask what the gathering will be like
ga-1|travel|The route card you made shows a stop that has temporarily moved.|Check the transit update and change my card|Ask Robin to review the new route with me
ga-2|travel|A different bus arrives while you and Robin are waiting.|Check the destination and route number|Ask Robin to support me in checking with the driver
ga-3|travel|The library trip has a different return bus time today.|Review the return options before leaving|Ask transit staff about the return trip
ga-4|travel|A route detour changes where the bus will stop.|Check the updated information from a safe place|Ask the driver or transit staff to clarify
ga-5|travel|Nia says she wants to try the route without another demonstration.|Let her decide how to practice|Ask which help she wants available
nf-1|social|The next art club has a group project instead of individual drawing.|Decide if I want to join the group|Ask the organizer or Ines about another way to take part
nf-2|social|Ines replies to a message much later than you expected.|Give Ines time and do my own activity|Send one friendly check-in if I want
nf-3|social|The Saturday plan changes when the weather is bad.|Suggest an alternative I enjoy|Ask Ines what she would like to do
nf-4|social|You arrange another meeting and the location is unclear.|Confirm the exact place before leaving|Ask Ines to agree on a meeting point
nf-5|social|Ines invites you to a celebration you feel uncertain about.|Decide which part I want to attend|Ask what to expect before choosing
hs-1|health|The new symptom is easier to describe with a picture than with words.|Use a fictional body map or note|Ask my chosen supporter for communication help
hs-2|health|The appointment time changes and you have a question for the clinic.|Write what I want to ask before deciding|Call the clinic to discuss the new time
hs-3|health|The doctor asks a question you didn't prepare for.|Use my own words or communication tool|Ask for more time or another way to answer
hs-4|health|You have more questions about the options after the visit.|Write a list before making a decision|Ask the clinician to explain the options again
hs-5|health|The clinic asks for an update at a time when you cannot talk privately.|Choose when I am comfortable sharing|Ask to arrange a private follow-up
ho-1|health|The hospital asks what would help you during the visit.|Choose what I want staff to know|Ask someone I choose to help prepare my card
ho-2|health|Another unfamiliar person enters the room and starts explaining something.|Ask them who they are and for plain words|Use my hospital card or request support
ho-3|health|At home, you have a question about the printed discharge information.|Keep the instructions and note the question|Ask the hospital or appropriate clinician to clarify
su-1|boundary|Someone proposes a different activity instead of the late ride.|Explain what access matters to me|Ask people affected by the plan what they want
su-2|boundary|A person wants to help but doesn't want their name on the list.|Respect their privacy and choice|Ask if there is another way they would like to participate
su-3|boundary|The group disagrees about what to include in the message.|Share my own priority and listen to theirs|Ask the group to discuss alternatives together
su-4|boundary|A meeting participant asks you to finish speaking before you are ready.|Ask for the time I need|Ask my chosen supporter to help protect my turn
su-5|boundary|Another group asks how the late-ride change happened.|Share only what I want about our work|Ask the other members what they want shared
nh-1|boundary|A friend asks what will happen when Riley leaves.|Tell them only what I want to share|Say that I don't know yet
nh-2|boundary|Someone else wants to choose the new helper for me.|Say what I want in a helper|Ask to meet people before anyone decides
nh-3|boundary|Kwame moves something in my kitchen and I can't find it.|Tell him where it belongs|Put labels on the shelves together
nh-4|boundary|A waiter gives the menu to Kwame and not to me.|Ask for a menu of my own|Use the sign Kwame and I agreed on
nh-5|boundary|A month after the meeting, one thing hasn't changed.|Tell Kwame about it again|Ask Amina for another short meeting
sh-1|home|Andre wants to bring a cat to the new apartment.|Say how I feel about a cat|Check what the apartment allows before we decide
sh-2|home|A neighbor knocks because the music is too loud.|Turn it down and say hello|Agree on a quiet time with Andre
sh-3|home|The trash is full, and it's nobody's turn.|Take it out and add trash to the plan|Ask Andre to do it with me
sh-4|home|Andre asks if a friend can stay for the weekend.|Say yes, and ask which days|Say that this weekend doesn't work for me
sh-5|home|A bill comes with only my name on it.|Look at it together with Andre|Ask Rosa how to put both names on it
ev-market-pay|money|At another stall, the displayed price and the amount requested differ.|Compare the prices before paying|Ask the stall holder to explain the difference
ev-market-sample|food|A different sample has no clear ingredient label.|Decide to wait or decline|Ask the stall holder about ingredients
ev-chili-taste|food|Another tasting table offers a dish with an unfamiliar ingredient.|Choose whether to taste only once I have information|Ask the organizer to check the ingredients
ev-truck-menu|food|The truck updates its menu while you are choosing.|Review the remaining items and decide|Ask which options are available
ev-truck-wrong|food|The truck offers a replacement that is different from what you ordered.|Decide whether the replacement works for me|Ask about another way to resolve the order
ev-talent-sign|social|The sign-up organizer changes the performance time.|Decide whether the new time works for me|Ask about another role or time
ev-talent-cheer|social|Your friend says they would rather not be called out in the audience.|Respect their request and choose how to show support|Ask what kind of encouragement they prefer
ev-bowling-turn|social|A group disagrees about who is next in the game.|Check the turn list together|Ask the group to choose a fair order
ev-garden-job|social|The garden task you picked is finished earlier than expected.|Choose another task that interests me|Ask what jobs are available
ev-fair-line|social|Two queues form and the signs are unclear.|Check which line fits my activity|Ask an event worker to point it out
ev-lights-walk|social|A friend wants to continue walking but you are getting tired.|Choose whether to keep going or rest|Ask if we can adjust the walk together
ev-lights-gift|social|A friend offers a gift and you are unsure whether to accept.|Decide if I want to accept or decline|Ask about the gift before deciding
ev-movie-spot|social|The spot you chose is too far from the exit for your comfort.|Choose a place that works for me|Ask event staff about accessible seating
ev-chili-vote|social|Someone asks you to change your favorite choice to match theirs.|Keep my own vote if I want|Explain that we can like different things
ev-art-mine|social|Someone asks whether they can display your artwork somewhere else.|Decide whether I want another display|Ask where it would be shown before deciding
ev-art-opinion|social|A person gives an opinion about your artwork that you don't share.|Choose how I want to respond|Ask what they meant if I want
ev-block-bring|social|The party organizer asks you to bring extra things next time.|Choose what I can comfortably bring|Ask if another contribution would work
ev-block-dance|social|A second person invites you to dance when you want to watch.|Say yes or no based on what I want|Ask them to give me space or offer another activity
ev-bowling-shoes|service|The available rental shoes are not comfortable.|Return them before starting|Ask the desk for another size or arrangement
ev-books-find|service|The book you wanted is checked out.|Look for another title or wait|Ask the librarian about reserving it
ev-books-card|service|Your library card application needs another piece of information.|Keep track of what the desk asked for|Ask if there are accepted alternatives
ev-talent-late|social|Next month you come late again, and the only free seat is in the middle of a row.|Wait for a break before going to the seat|Ask someone near the door where I can sit
ev-bowling-watch|social|Your friend's team is one player short and asks you again.|Say whether I still want to only watch|Ask what they can do without another player
ev-books-swap|social|A week after a swap you want your old book back.|Remember that the swap was a yes from both of us|Ask if they would swap back, and accept a no
ev-movie-rain|access|The next outdoor movie is moved inside again an hour before it starts.|Decide again if I want to go|Ask if there is a quieter place to sit
ev-garden-gloves|service|The replacement garden gloves don't fit.|Wait to do the task until it is safe|Ask the organizer for suitable gloves
ev-repair-wait|service|The repair appointment may finish after the event closes.|Choose whether I can wait or return later|Ask the organizer about the next repair session
ev-movie-loud|access|The volume increases again during the event.|Choose a quieter place or decide to leave|Ask staff about sound or accessible seating
ev-clean-rest|access|You are still tired after the break and another job is offered.|Choose whether I want to continue|Ask about a different role or leaving
ev-snow-bus|travel|A second delay changes the connection you planned to make.|Check current transit notices from a safe place|Ask transit staff or my contact about alternatives
ev-fair-hot|safety|The event gets more crowded and you start to feel unwell.|Stop and tell someone how I feel|Ask event staff or my companion for help
ev-snow-shovel|safety|The next part of the snowy walkway is slippery.|Wait rather than attempt a task I am unsure about|Ask the responsible person about another way to help
ev-repair-lamp|safety|The repair team says a second fault needs specialist attention.|Leave the item unplugged and wait for guidance|Ask the repair organizer about the appropriate next step
ev-clean-glass|safety|You notice another unfamiliar sharp object in the cleanup area.|Stay clear and make the hazard known|Ask the designated cleanup leader to assess it
ev-pets-touch|pet|The owner says the next dog does not want to be touched.|Give the animal space|Ask the owner if there is another safe way to interact
ev-pets-scared|pet|The same dog moves away when you approach later.|Give it space and choose another activity|Ask the owner or trained handler what is appropriate
pet-vet|pet|After the fictional checkup, you have a question about a new pet-care instruction.|Note the change I noticed in my pet|Ask the veterinarian to explain the instruction
cv-lunch|social|Alex asks a question about your weekend that you would rather not answer.|Change the topic or say I prefer not to answer|Ask what Alex has been doing instead
cv-neighbor|social|The neighbor asks to talk longer when you need to leave.|Say I need to go|Suggest another time if I want to talk
cv-new-friend|social|Andre invites you to a group activity you haven't tried.|Decide whether I want to try it|Ask what the activity is like or suggest another
cv-family-call|social|The family member wants to discuss something you aren't ready to share.|Say I want to talk about something else|Ask if we can return to the subject later
cv-bus|social|The passenger wants to keep talking as you approach your stop.|End the conversation in my own words|Ask for a moment to get ready for my stop
cv-clerk|social|Another customer is waiting while you have one more question.|Decide whether my question can wait|Ask the clerk when there is time for it
call-reminder|schedule|The reminder calls back with a different appointment time.|Compare the new time with my calendar|Call the clinic's known number to confirm
call-interview|schedule|The employer suggests an interview time that conflicts with my schedule.|Check my availability and propose a time|Ask the employer about other interview slots
call-make|schedule|The caller offers an appointment time when your ride is unavailable.|Review my schedule before accepting|Ask about other appointment times
call-voicemail|schedule|The voicemail says a different callback time than expected.|Note the time and the reason for calling|Ask the office to confirm through its known number
call-listen|schedule|A voicemail is hard to hear in the middle.|Replay it and note what I could hear|Call the known contact to clarify
text-supervisor|schedule|Your supervisor asks you to confirm a shift you did not see on the schedule.|Compare the message with my schedule|Ask them to confirm the shift details
call-wrong|privacy|A caller who dialed the wrong number asks for your name and address.|End the call without sharing details|Ask a trusted person if I am unsure about the call
call-scam|privacy|A new caller asks you to install an app to check your bank card.|Decline the request and protect my information|Contact the bank using a known number
text-scam-prize|privacy|Another message says you must reply today to claim the prize.|Leave it unanswered and keep private details private|Verify through an official channel if I want
text-scam-package|privacy|A package message asks for payment information to release an item.|Avoid the link and check my expected deliveries|Contact the delivery service through its official site
social-stranger|privacy|The new account asks to move the conversation to another app.|Choose not to share my contact details|Ask a trusted person for help checking the account
social-photo-others|privacy|A person agreed to a photo but not to a new audience.|Keep the photo within the agreed audience|Ask for permission again before sharing it
social-post|privacy|Someone tags you and reveals information you didn't choose to share.|Review my privacy options and decide what to remove|Ask the person or platform for help changing it
ai-chat|privacy|The pretend helper offers another answer but does not show a source.|Check the answer using the original service|Ask a trusted person to help verify before acting
video-telehealth|health|The video visit ends before you understood the follow-up instructions.|Note my questions without guessing|Contact the clinic for clarification
video-team|social|The group moves to a new topic before you have finished speaking.|Ask for a chance to finish my point|Send my question using the agreed chat option
video-family|social|A family member asks you to turn on your camera when you prefer not to.|Keep the camera off and state my preference|Offer another way to join the conversation
text-friend|social|The friend replies to only part of your message.|Clarify the main part in my own words|Ask if another time to talk works
text-coworker|social|Alex asks a personal question during a work discussion.|Choose what I want to share|Say I would rather keep the discussion about work
text-group|social|The group chooses a game time that conflicts with your plans.|Say I cannot join at that time|Ask if they want to suggest another time
social-mean|social|A second mean comment appears after you have responded.|Decide whether to disengage or block|Ask a trusted person or platform support about reporting
social-scroll|social|You notice you have been scrolling longer than you wanted again.|Choose to put the phone down or take a break|Ask someone to join a different activity
adventure-picnic|social|On the day of the picnic, the park shelter is already occupied.|Choose another comfortable picnic spot|Ask my group whether another plan works
adventure-market|social|A market stall has closed before you arrive.|Choose a different stall that interests me|Ask the organizer when the stall will return
adventure-library|social|The hobby group is full when you arrive at the library.|Look at the other activities I might enjoy|Ask the library whether there is another session
adventure-concert|social|You arrive at the show and find the planned area is too loud.|Choose a quieter place or leave|Ask event staff about a comfortable accessible quiet area
fix-wifi|technology|The phone works on one Wi-Fi network but not another.|Check the network name and known settings|Ask the authorized network contact for help
fix-battery|technology|The battery charges briefly but stops again.|Note what happens without using damaged equipment|Ask the device support contact to check the charger
fix-sound|technology|Sound works in one app but not in another.|Compare the app's settings and sound output|Ask someone to help check without changing unrelated settings
fix-frozen|technology|The same app freezes again after opening.|Note when it happens and keep my work safe|Ask the app's official support channel for help
fix-update|technology|A second update prompt appears outside the official settings.|Leave the prompt alone and check settings|Ask a trusted person or official support to verify it
fix-full|technology|You find that photos and downloaded files use most of the storage.|Review what I want to keep before deleting anything|Ask someone to help compare safe storage options
talk-worried-parent|staff|The family calls again while the person is choosing an activity.|Ask the person what they want shared|Offer to arrange a conversation with their permission
talk-speaks-for|staff|The coworker starts answering another question for the person.|Return the question to the person and wait|Ask the person how they want us to support their communication
talk-late-note|staff|A second note is incomplete and someone asks you to fill the gap.|Record only the facts I directly know|Ask the original observer to follow the approved late-entry process
talk-doctor|staff|The clinician asks you a new question intended for the person.|Invite the clinician to ask the person directly|Ask the person which communication support they want
talk-neighbor|staff|The neighbor asks about private information during the follow-up conversation.|Keep the person's information private|Ask the person how they want to address the concern
talk-nickname|staff|The coworker uses another unwanted nickname.|Respect the person's preferred name and address the conduct|Ask the person what support they want in addressing it
talk-money-relative|staff|The relative asks again for the person's payment information.|Protect the person's private information and choices|Ask the person what support they want to discuss the request
talk-meeting|staff|The team proposes changing the person's plan after the meeting.|Bring the proposed change back to the person|Ask how the person wants to review and decide
talk-shower|staff|Dana asks you to write “Rosa refused care.”|Write what Rosa said and what she chose|Ask Rosa if I can note the time she likes
talk-means-yes|staff|Casey wants to learn Lena’s board.|Ask Lena if she wants to show Casey|Ask the speech specialist to teach the whole team
talk-aunt-calls|staff|Ines calls again on Sunday.|Ask Jordan if he wants to take the call|Check who his plan says can get information
talk-too-much-help|staff|A new job coach starts with Andre tomorrow.|Ask Andre what the new coach should know|Put “show me one time, then move back” in the plan
talk-wants-break|staff|Nia asks if Alex is coming next week.|Ask Alex, with a picture for “yes” and one for “no”|Ask Nia about softer drums or a seat by the door
talk-own-list|staff|Walt’s cousin can’t drive this Sunday.|Tell Walt now, and ask what he wants to do|Ask the team who else could give him a ride
talk-new-coworker|staff|Two weeks later, Rosa says, “It’s a little better.”|Tell Kofi what Rosa said, and ask how he feels|Ask Rosa what would make it even better
academy-person-centered|staff|A teammate proposes an activity the person did not choose.|Ask Rosa what she thinks of the idea|Tell my teammate what Rosa already chose
academy-communication|staff|The person communicates a new preference using another method.|Say back what I think it means, and check|Ask to have the new way added to the communication plan
academy-behavior|staff|After the person has regained calm, a coworker proposes returning to the original demand.|Say, “Not yet. Let’s see what Drew wants first”|Ask the team if that demand is needed at all
academy-teaching|staff|The learner chooses a different way to practice the next step.|Let him try it his way and watch what happens|Add his way to the teaching plan as another right way
academy-job-coach|staff|The worker requests less prompting on the next task.|Step back and agree on a sign for “I need help”|Ask the boss to give directions to the worker, not to me
academy-documentation|staff|A teammate reports an event you did not directly observe.|Ask my teammate to write the note, since they saw it|Write only that they told me, with their name and the time
academy-reporting|staff|After the report is made, a coworker asks what it says.|Say, “I can’t talk about it,” and leave it there|Tell my supervisor that people are asking
academy-incidents|staff|Everyone is safe now. A coworker says she saw how it started.|Ask her to write her own statement today|Tell my supervisor there is a witness
academy-medication|staff|The dose is sorted out. Now Robin asks, “What is this pill for?”|Read the label together and write down his questions|Help Robin call the pharmacist and ask
academy-boundaries|staff|A person asks which parts of a conversation can remain private.|Tell Casey what I can keep private and what I have to report|Ask my supervisor before I promise anything
academy-mobility|staff|Inside, you push Lee’s chair. “Don’t push,” he says. “I’ve got it.”|Let go, and walk next to him|Ask Lee when a push is welcome
academy-mealtime|staff|Walt sees a new sandwich on the menu. “I want that one.”|Look at his dining plan with him and see how it could fit|Call the nurse to ask, and tell Walt what you hear
academy-trauma|staff|The person declines to explain why a situation was uncomfortable.|Say, “You don’t have to tell me,” and ask what would help now|Tell the next shift what to avoid, without guessing why
academy-privacy|staff|A teammate asks for a person's information for a purpose that is unclear.|Ask what they need it for|Send them to my supervisor, and share nothing yet
academy-seizure|staff|The seizure is over and Jordan is resting. The next shift asks what you saw.|Tell them the start time, how long it lasted and what you saw|Show them the plan and who was called
academy-emergency-prep|staff|The team goes over the fire plan. Walt says, “I can’t read this.”|Walk the way out together and take photos of it|Ask who can make the plan with pictures for Walt
academy-deescalation|staff|It’s calm again. A coworker says, “Okay, let’s finish the shopping!”|Ask Alex what he would like, and make “go home” one of the answers|Ask my coworker to give it more time
academy-relationships|staff|A person says the support they want for a relationship has changed.|Ask her what she wants from me now, and what she doesn’t|Tell her who else she could talk to in private
academy-culture|staff|A person explains that the planned activity does not fit their preferences.|Ask what a good way to do it would be|Bring it to the team, so that the plan changes, not the person
academy-aging|staff|Rosa wants to get up later now. The team likes the old schedule.|Ask Rosa what her morning should look like|Ask the nurse if anything at breakfast time can move
academy-autism|staff|The person describes a change that would make the next activity more comfortable.|Make the change before we start|Ask if it’s okay to write it down for the next staff person
academy-sensory|staff|A usual calm space is unavailable and the person chooses another option.|Go with him to the place he picked|Ask if the usual room can be free at this time
academy-decisions|staff|A supporter urges the person to choose the most convenient option for the team.|Put both choices side by side, with what is good about each|Say, “That one is easier for us. It’s not our choice”
academy-alternatives|staff|The person wants to ask questions before agreeing to a new support arrangement.|Write the questions down in the person’s words|Find someone who doesn’t work here to explain the choices
academy-inclusion|staff|The community activity offers only one way to participate and the person prefers another.|Ask the leader about another way to join in|Look for a different group together
academy-transport|staff|The ride home is late. Drew asks, “How else can I get there?”|Look up two other ways with Drew and let him pick|Call the ride company with Drew and ask for a new time
academy-infection|staff|Everything is clean again. Now the gloves are almost gone.|Count what is left and tell the next shift|Call the person who orders supplies today
academy-evv|staff|The visit record says you left at 5:00. You left at 4:40.|Ask for a correction with the real time and the reason|Ask the office how a wrong time should be fixed
academy-grief|staff|The person chooses not to attend a planned remembrance activity.|Ask Morgan: company, or time alone?|Tell the others that not going is okay, too
academy-falls|staff|Rosa is up again, and the fall is reported. “It’s the lamp,” she says. “I can’t reach it.”|Move the lamp where Rosa wants it, now|Add the lamp to the report and ask for a night light
academy-skin|staff|The nurse knows about the red spot. “Not in front of everyone,” says Lee.|Go somewhere private before we say another word|Ask Lee who he wants to talk to about it
academy-lifting|staff|A person says the usual support arrangement feels different today.|Stop, and ask what feels different|Wait for the nurse or therapist before we lift again
academy-hydration|staff|Walt feels better. “I hate plain water,” he says.|Ask what he likes, and check it against his plan|Ask the nurse which drinks are okay for him
academy-mental-health|staff|It’s a week later. “Don’t check on me every hour,” says Taylor.|Ask Taylor what kind of check-in would be okay|Look at her plan with her and the clinician
academy-pain|staff|The nurse knows. Now Lena points at a face on the pain card, then at her ear.|Say what I saw, and ask Lena if I got it right|Call the nurse back with this new sign
academy-families|staff|A family member proposes a change that the person has not agreed to.|Ask the person before anyone changes the plan|Offer a time when they can talk about it together
academy-assistive-tech|staff|The person wants to try another setting on their chosen device.|Note the old setting, then let him try the new one|Ask the speech or tech specialist to show us
academy-stepping-back|staff|The person completes the next task using an unexpected method.|Say nothing. It worked|Tell the team that there is more than one right way
academy-faith-culture|staff|The proposed celebration is different from what the person wants.|Ask what a good day would look like for her|Help her call someone from her community to ask
academy-social-media|staff|A person changes their mind about sharing a photo with a new audience.|Take the photo down now, and say it’s done|Ask the office to remove it from the flyer, too
academy-working-alone|staff|The hallway is quiet again. The next worker asks, “Anything I should know?”|Say what is done and what is still open|Write it in the log and tell the on-call supervisor
academy-money-help|staff|Alex’s sister asks you how much money he has.|Tell her that only Alex can share that|Ask Alex if he wants to talk to her about it
academy-staff-changes|staff|The new worker says, “I don’t need the list. I like to find out on my own.”|Ask them to read it with Rosa, who wrote it|Tell the supervisor before the first shift
academy-couples|staff|A teammate says, “Those two shouldn’t share a bed.”|Say that it’s their home and their choice|Point to what both plans say, and tell the supervisor
academy-personal-care|staff|A new worker opens Ray’s bathroom door without knocking.|Stop them, and close the door|Tell them the rule later, in private
academy-doctor-visits|staff|At home, Nia says that she doesn’t want the test.|Ask what worries her, and write it down|Help her call the clinic with her questions
academy-support-plan|staff|At the meeting, everyone talks about Omar. Nobody asks him.|Ask Omar what he’d like to say|Stop the talk, and wait for him
academy-scams|staff|A week later, Casey shows you a text: “You won $500! Buy a gift card first.”|Ask what she noticed about having to pay for a prize|Thank her and offer to look together without opening any links
academy-tech-help|staff|A week later, a coworker asks you for Andre’s password, “just in case.”|Say that his password is private. Ask Andre what help he wants.|Ask your supervisor to go over the privacy rules with the team
academy-fire-safety|staff|A month later, Harjit sleeps with earplugs. “It’s so quiet,” he says.|Ask what would wake him, and look at alarms that shake the bed|Go over the way out with him, and see what the earplugs change
`.trim().split("\n");
  const profiles = {
    work: [
      "You have made a first plan, but the task may have changed.",
      "A coworker can help, but they are busy too.",
      "Check the current task instructions",
      "Confirm which steps apply before starting.",
      "Choose a different task while the question is open",
      "The unresolved task can wait until it is checked.",
      "Ask for one example, then decide how to proceed",
      "You can see the step without someone taking over.",
      "Ask the lead to arrange another task or time",
      "The lead can coordinate work without a rushed decision.",
      "The task instructions are clearer, and you have enough information to choose.",
      "Use the plan that fits the instructions",
      "Keep the question open and check back",
      "A different task or time is available to consider.",
      "Try the alternative if it fits my plan",
      "Leave the task pending for now",
      "You made an informed work plan.",
      "You chose another way to take part."
    ],
    money: [
      "The written amount or terms may need another check.",
      "Someone offers to help compare the information, not decide for you.",
      "Compare the two written amounts",
      "You can see which details match and which do not.",
      "Keep the purchase or transaction on hold",
      "You can take time instead of paying while uncertain.",
      "Ask for a plain-word explanation of the difference",
      "You get information without giving away control.",
      "Ask for written options to review later",
      "You have time to decide without pressure.",
      "You have reviewed the fictional amount or terms; nothing requires a purchase.",
      "Choose the option that fits my budget",
      "Wait before committing",
      "There may be another suitable option or no transaction at all.",
      "Choose a different option only if it fits",
      "Leave without making a purchase",
      "You made a choice using the information you had.",
      "You decided not to commit to the first option."
    ],
    health: [
      "You have a question that you want answered before making a health-related decision.",
      "A clinician or pharmacist can clarify the information; your support person can help communicate if you choose.",
      "Write down the question in my preferred way",
      "Your question is ready to share with the appropriate professional.",
      "Tell them I need more time",
      "You do not have to make a practice decision while uncertain.",
      "Ask the professional to explain in plain words",
      "You can ask questions before deciding.",
      "Ask for a written or accessible explanation",
      "You can review the explanation at your own pace.",
      "The question has been discussed in this fictional example. You can choose what to do next.",
      "Say what I understood and ask about anything unclear",
      "Ask to follow up with the professional later",
      "There is still a question or preference to discuss.",
      "Ask about other appropriate options",
      "Wait for more information from the professional",
      "You communicated your question and remained involved.",
      "You kept your options open and asked for an appropriate follow-up."
    ],
    travel: [
      "You want to make sure the next part of the journey fits your plan.",
      "A transit worker or trusted contact is available to help check the travel information.",
      "Check the latest destination and time",
      "You can compare the trip with your plan.",
      "Choose not to continue on this route for now",
      "You can wait safely or make a different plan.",
      "Ask for the route or pickup details in plain words",
      "The travel information is easier to review.",
      "Ask about another suitable route or time",
      "You can consider another option without rushing.",
      "You have checked the trip details in this fictional journey.",
      "Continue only if the route fits my plan",
      "Wait somewhere safe while I check again",
      "The original journey may not work for you today.",
      "Choose a suitable alternative after checking it",
      "Arrange to travel another time",
      "You chose a journey using checked information.",
      "You changed the travel plan rather than rushing."
    ],
    privacy: [
      "The request is still uncertain, and you can decide what information to share.",
      "A trusted contact or official service may help you verify the situation without sharing private details.",
      "Keep private information to myself and review the request",
      "You preserve your information while you check.",
      "Decline the request for now",
      "You do not have to respond to pressure.",
      "Verify through a known contact or official channel",
      "You can compare what the real contact says without using the request's link.",
      "Ask for help reporting or setting a boundary",
      "You choose what support to use; keep private information private.",
      "You have had time to check and still control what you share.",
      "Respond only with information I choose to share",
      "Don't respond until I have enough information",
      "You do not need to share or agree if the request doesn't suit you.",
      "Keep the boundary and use a different option",
      "Leave the request unanswered",
      "You kept control of what you shared.",
      "You chose not to continue with the uncertain request."
    ],
    boundary: [
      "The other person has heard your first response, but the situation may not feel settled.",
      "Someone you trust is available, and you decide whether to involve them.",
      "State my preference or boundary again",
      "Your choice is clear even if the other person disagrees.",
      "Take space before deciding what to do",
      "You are allowed to step away.",
      "Ask for the specific support I want",
      "Support can help you communicate without replacing your choice.",
      "Ask for a different way to discuss it",
      "A different setting or time can reduce pressure.",
      "You have said what you want. The other person's response is not under your control.",
      "Continue only if I still want to",
      "End the interaction for now",
      "The original arrangement may not work for you.",
      "Choose a different arrangement that respects my choice",
      "Decline and leave if I want",
      "You expressed your preference and chose your next step.",
      "You kept your boundary without having to agree."
    ],
    service: [
      "You have a first idea, but the details of the service still matter.",
      "A worker can explain the available options or arrangements.",
      "Review the details I need",
      "You can check whether the service fits.",
      "Set this option aside while I look at another",
      "You are free to change your plan.",
      "Ask the worker for one clear explanation",
      "You receive information without having to decide immediately.",
      "Ask if there is a different arrangement",
      "The worker can explain what is available.",
      "You have more information about what is available.",
      "Choose the option that fits me",
      "Ask for time before deciding",
      "The first option may not be the one you want.",
      "Choose another suitable option",
      "Leave the service for another time",
      "You chose a service that fits your preferences.",
      "You chose a different arrangement or time."
    ],
    safety: [
      "The situation remains uncertain. This is a fictional safety practice, not hands-on training.",
      "An authorized person can help assess the situation without asking you to take an unfamiliar risk.",
      "Stay clear of the uncertain situation",
      "You do not have to attempt something that may be unsafe.",
      "Wait for the appropriate instructions",
      "The task can remain on hold until it is assessed.",
      "Tell the responsible person the facts I observed",
      "They have information to assess it without guessing.",
      "Ask who is responsible for the next step",
      "You can leave action to the appropriate authorized person.",
      "In this practice, the responsible person is reviewing what happened.",
      "Follow the agreed safe plan if it is clear",
      "Stay clear and ask for further clarification",
      "The original plan may need to change for safety.",
      "Choose a suitable alternative that does not involve the hazard",
      "Stop and leave the task with the responsible person",
      "You made a safety-conscious choice in the fictional situation.",
      "You did not attempt a task when safety was uncertain."
    ],
    social: [
      "The other person has their own plans and preferences, too.",
      "You can communicate in another way or ask a question without pressure.",
      "Share my preference and listen to theirs",
      "Both people have room to choose.",
      "Choose a different plan for myself",
      "You do not need to agree on every activity.",
      "Ask what works for the other person",
      "You learn their preference without guessing.",
      "Suggest another time or way to connect",
      "Both people can choose whether to accept.",
      "There is room for both of you to choose.",
      "Continue if we both want to",
      "Leave it for another time",
      "Your plans or preferences may be different.",
      "Choose another activity that works for me",
      "Take a break from the conversation",
      "You made room for both people's preferences.",
      "You chose another way to spend your time."
    ],
    home: [
      "Your home routine or arrangement may need a change.",
      "A housing contact, housemate or person you trust can help explain the options.",
      "Check the arrangement against my own needs",
      "You can decide what feels workable in your home.",
      "Keep my preference and wait before agreeing",
      "You do not have to accept a changed plan immediately.",
      "Ask for the details in a form I can review",
      "The arrangement is easier to understand.",
      "Ask to discuss another arrangement",
      "You can consider alternatives without committing.",
      "You have information about the proposed home arrangement.",
      "Agree only to the arrangement I want",
      "Ask to review the matter later",
      "The first arrangement may not suit your needs.",
      "Choose a different arrangement if it works",
      "Leave the decision open for now",
      "You stayed involved in a decision about your home.",
      "You kept your home preferences in the conversation."
    ],
    access: [
      "The change helps a little, but you can decide what makes participation comfortable.",
      "Support is available without taking away your control.",
      "Try my preferred adjustment and see how it feels",
      "You can try a change and undo it.",
      "Choose a different activity or a break",
      "You do not have to keep trying.",
      "Ask for the specific accessibility support I want",
      "You remain involved in all choices.",
      "Ask to try another format or space",
      "Different ways to participate are valid.",
      "You can decide if the adjusted activity works for you.",
      "Continue if the change works for me",
      "Take more time before continuing",
      "There is another way to access the activity, or to stop.",
      "Choose another way to participate",
      "Stop or rest instead",
      "You chose how to participate.",
      "You made your own choice about taking a break or changing the activity."
    ],
    grief: [
      "This feeling may come back, and there is no required way to respond.",
      "A person you trust is available if you want their company.",
      "Choose what feels manageable for me now",
      "It is okay to take your own time.",
      "Take a quiet break",
      "You don't have to talk or join an activity.",
      "Ask for the kind of company or support I want",
      "Support can be available without pressure.",
      "Ask for time alone or a different kind of support",
      "You can decide what feels right.",
      "You do not have to feel differently or finish a task.",
      "Choose what I want to do next",
      "Leave the decision for another day",
      "There is no schedule for feelings or required activity.",
      "Choose another meaningful or quiet activity",
      "Stop and take time for myself",
      "You chose how you wanted to spend this moment.",
      "You took the time and space you wanted."
    ],
    schedule: [
      "The new time or place may affect another commitment.",
      "Someone can help you check the schedule without choosing for you.",
      "Compare the new information with my plans",
      "You can see whether the change fits.",
      "Keep my current commitment while I review alternatives",
      "You don't have to promise a conflicting time.",
      "Ask the organizer to confirm the changed details",
      "You have information to update the plan.",
      "Ask about another time or arrangement",
      "You can consider a different option.",
      "You have reviewed how the change affects your plans.",
      "Confirm the time only if it works for me",
      "Wait to confirm until my plans are clear",
      "The original schedule may no longer fit.",
      "Choose a suitable different plan",
      "Leave the arrangement open for now",
      "You made a schedule choice that fits your plans.",
      "You avoided committing to an unsuitable time."
    ],
    staff: [
      "The person may have another preference or information to share.",
      "Support and coordination can be offered without taking control.",
      "Check with the person and wait for their response",
      "The person's own communication leads the decision.",
      "Pause the proposed action if there is uncertainty",
      "Do not treat silence or an old choice as agreement.",
      "Offer the support the person requests",
      "The person retains control of the choice.",
      "Consult the appropriate authorized person or process without guessing",
      "The issue can be clarified while preserving privacy and autonomy.",
      "The person's current preference or verified information guides what happens next.",
      "Follow the agreed plan and record only relevant facts",
      "Leave the choice or issue open if it is unresolved",
      "The proposed action may need to change.",
      "Support the person's chosen alternative where appropriate",
      "Respect the person's choice to stop or wait",
      "You supported choice and accurate information.",
      "You left room for the person's own decision or a verified follow-up."
    ],
    food: [
      "The choice of food or service may need another check.",
      "A worker can clarify ingredients or available alternatives without deciding for you.",
      "Review the menu or ingredient information",
      "You can decide with the information available.",
      "Choose to decline this item",
      "You are not required to try anything.",
      "Ask staff to clarify the item or ingredients",
      "You can wait for reliable information.",
      "Ask what other options are available",
      "You can consider an alternative.",
      "You can choose if you have the information you need.",
      "Choose only what fits my preferences and needs",
      "Wait or decline if I am uncertain",
      "The first food choice may not suit you.",
      "Choose an alternative that fits my needs",
      "Skip this food or activity",
      "You made your own informed choice.",
      "You chose not to accept the first option."
    ],
    pet: [
      "The animal may need a different amount of time, space or support.",
      "An owner, trained handler or veterinary professional can clarify appropriate care.",
      "Give the animal space and observe without forcing contact",
      "You can respect the animal's behavior.",
      "Choose a different activity while waiting",
      "There is no need to rush interaction.",
      "Ask the responsible person what care or contact is appropriate",
      "You can get guidance without guessing.",
      "Ask about another suitable activity or arrangement",
      "You can choose a safe alternative.",
      "You have information about the animal's needs in this fictional scene.",
      "Choose an appropriate next step after checking",
      "Give the animal more space and wait",
      "The original plan may need to change.",
      "Choose another suitable activity",
      "Stop the interaction for now",
      "You respected the animal's needs.",
      "You chose not to force the original plan."
    ],
    technology: [
      "The device problem is still uncertain, and your saved information matters.",
      "A trusted support contact can assist without accessing information you do not choose to share.",
      "Check the relevant setting and note the result",
      "You can review what changed without changing unrelated settings.",
      "Stop changing settings until I understand the problem",
      "You can keep the issue open without risking your data.",
      "Ask for an explanation of the next safe check",
      "You choose whether support sees your device.",
      "Ask about official support or another way to use the device",
      "You can consider another option without sharing passwords or codes.",
      "You now have a clearer idea of what remains uncertain.",
      "Try the checked step if I am comfortable",
      "Leave the device as it is and follow up",
      "The first troubleshooting step may not fix the problem.",
      "Use a suitable alternative or official support",
      "Stop troubleshooting for now",
      "You made a deliberate choice about the device.",
      "You kept your information safe while considering next steps."
    ]
  };
  // Ten player pilots use scene-specific later decisions, not just scene-specific introductions.
  // Each contains the same profile fields plus the two second-stage prompts and conditional guidance.
  const pilots = {
    "skill-find": [
      "The ride timetable ends before the shift would finish.",
      "The hiring contact says they can review other shifts tomorrow.",
      "The last shared ride leaves at 6, and the job ends at 7.",
      "The employer offers an earlier shift with fewer hours.",
      "Check whether an earlier shift fits my week",
      "It could fit, but you want time to compare the hours.",
      "Leave this opening aside while I look at other jobs",
      "You keep looking without agreeing to a ride you do not have.",
      "Ask for the proposed hours in writing",
      "You can compare the actual hours and your ride.",
      "Ask if a later start on another day is possible",
      "The employer says they will check the schedule.",
      "You have some possible hours, but nothing has been agreed yet.",
      "Accept the next conversation about hours",
      "Keep looking before I make a decision",
      "The first opening may not match your travel plans.",
      "Look at a different opening that fits my ride",
      "Leave the search for another day",
      "You have a plan to discuss a shift that fits your travel needs.",
      "You kept your options open rather than taking a shift without a ride.",
      "Because you asked about hours, you can compare the proposed shift with the ride timetable.",
      "The ride is still a real part of the decision."
    ],
    "skill-application": [
      "Your reference replies that they are busy this week.",
      "The hiring contact says a different reference may be fine.",
      "You have the person's permission to ask, but not their answer yet.",
      "The hiring contact asks whether a former coworker knows your work.",
      "Save the application until I hear back",
      "The draft stays ready without sharing their details.",
      "Ask another person whether they would be comfortable",
      "They say they need to check their schedule first.",
      "Ask what kind of reference the employer needs",
      "You know what information to request.",
      "Ask for extra time to finish the application",
      "The employer offers to hold the draft for a few days.",
      "A possible reference is available, but they have not yet said yes.",
      "Wait for their permission before sending",
      "Leave the reference field for a later conversation",
      "The first person may not be available by the deadline.",
      "Use another reference after they agree",
      "Save the draft for another opening",
      "You can finish when your reference has agreed.",
      "You did not share another person's details without their permission.",
      "The employer clarified the kind of reference they need; you can check permission next.",
      "You can ask someone else without assuming they will agree."
    ],
    "skill-interview": [
      "The interviewer waits while you think.",
      "The interviewer asks the question with a simpler example.",
      "The question is about a time you changed plans at work.",
      "The new question is clearer, but you still want to think.",
      "Describe one real example in my own words",
      "The interviewer asks what you did next.",
      "Say I need a little more time to think",
      "The interviewer moves to another question for now.",
      "Ask if a school or volunteer example counts",
      "The interviewer says either is fine.",
      "Ask to return to this question after the next one",
      "The interviewer agrees to come back to it.",
      "You have an example and a chance to explain what you learned.",
      "Finish the example in my own way",
      "Ask if I can add the detail later",
      "You do not have to think of an example immediately.",
      "Offer a different example I feel comfortable sharing",
      "Move on to the next question",
      "You communicated in your own words at your own pace.",
      "You chose what and when to share during the interview.",
      "The interviewer clarified the question; you can decide which example fits.",
      "Taking more time is another way to answer."
    ],
    "skill-customer": [
      "The directory says aisle 6, but the shelf is empty.",
      "Your coworker says the item might be in seasonal stock.",
      "The customer says they need the item today.",
      "The coworker offers to check the stock list while you stay with the customer.",
      "Explain that the directory may be out of date",
      "The customer asks whether any similar item is available.",
      "Ask before involving another coworker",
      "The customer says they would like another check.",
      "Tell the customer what we know so far",
      "The customer appreciates the update.",
      "Offer to check with the service desk",
      "The customer says they have only a few minutes.",
      "The item may be available, but its location is still uncertain.",
      "Let the customer choose whether to wait or look elsewhere",
      "Offer to direct them to customer service",
      "The customer may prefer a different item or another store.",
      "Show options if the customer wants them",
      "Let the customer continue on their own",
      "The customer received a clear update and could choose their next step.",
      "You offered another route without promising stock you could not confirm.",
      "Your coworker checked the list; tell the customer what is confirmed and what is not.",
      "The directory was not enough, and that is okay."
    ],
    "skill-bank": [
      "The written account summary lists a different monthly fee.",
      "Your trusted person notices that some benefits depend on how the account is used.",
      "You only came to make a deposit; changing accounts can wait.",
      "The teller offers a side-by-side account summary.",
      "Keep my current account for today",
      "Your deposit continues as planned.",
      "Take the information home to compare later",
      "The teller gives you a copy.",
      "Ask the teller to explain the fee in plain words",
      "You have a clearer account summary.",
      "Ask for time to review without signing anything",
      "The teller says you can decide another day.",
      "You now have information about both accounts; no change has been made.",
      "Review the differences before deciding",
      "Keep my current account while I think",
      "You might find that your current account suits you.",
      "Keep using my current account",
      "Make another appointment if I want",
      "You made space to review the account options before deciding.",
      "You kept control of whether and when to make an account change.",
      "Your trusted person helped compare; the decision still belongs to you.",
      "There is no need to change accounts during a deposit."
    ],
    "skill-checkout": [
      "The receipt shows the same item twice.",
      "The service desk asks to see the receipt and the item.",
      "The store worker says they need to check the register.",
      "The worker finds the second charge and checks the return process.",
      "Wait while the worker checks the receipt",
      "The worker confirms the duplicate charge.",
      "Ask when I could return if I cannot wait",
      "The worker explains the desk hours.",
      "Ask how the duplicate charge will be corrected",
      "The worker explains the store's process.",
      "Ask if I can keep a record of the question",
      "The worker offers a note with the next step.",
      "The duplicate charge has been identified; a correction may take time.",
      "Review the correction before leaving",
      "Ask when to check again",
      "There is still a question about when the correction will appear.",
      "Keep the receipt and follow up later",
      "Leave the question open for now",
      "You know what was corrected or when to follow up.",
      "You kept a record of the issue without having to settle it immediately.",
      "The service desk confirmed the charge; you can review the proposed correction.",
      "The receipt is useful if the first conversation does not settle it."
    ],
    "skill-bus-late": [
      "The destination sign shows a different final stop.",
      "The driver says this bus passes near, but not at, your usual stop.",
      "The printed timetable and the bus sign do not match.",
      "The driver points out a transfer stop you do not know.",
      "Wait and check the route information",
      "The next bus is shown as arriving later.",
      "Ask about a familiar route instead",
      "You learn another route is still running.",
      "Ask the driver where the bus stops and how to transfer",
      "You get the stop names, but must decide if that plan works.",
      "Ask transit staff when the usual bus is due",
      "You learn there is a delay.",
      "You have two possible routes, with different arrival times.",
      "Use a confirmed route that feels right for me",
      "Wait for a route I know",
      "The replacement route may not work for you today.",
      "Change my outing plan",
      "Tell the person expecting me that I may arrive later",
      "You chose a route based on confirmed information.",
      "You changed the plan when the route did not fit your needs.",
      "The driver explained an alternative; you can decide whether the transfer is right for you.",
      "It is okay to wait for a familiar route."
    ],
    "skill-ask-out": [
      "Dana says she appreciates having space.",
      "Dana says she would rather not set a time to discuss it yet.",
      "A few days pass and Dana has not brought up the invitation.",
      "Dana says she enjoys being friends, but is not ready for a date.",
      "Make my own plans without waiting for an answer",
      "You enjoy your afternoon without expecting a reply.",
      "Leave the invitation with Dana",
      "Dana can decide if she wants to return to it.",
      "Say I respect her answer and ask what feels comfortable",
      "Dana says being friends is fine for now.",
      "Let her know she does not need to explain",
      "Dana thanks you for respecting her choice.",
      "You have different preferences about the invitation.",
      "Let the invitation go and keep my own plans",
      "Give both of us more space",
      "You might want time before deciding how to stay in touch.",
      "Take some time for myself",
      "Leave the conversation without another invitation",
      "You respected Dana's choice and made your own plans.",
      "You gave both people room to decide what comes next.",
      "Dana answered in her own time; you can respect that and choose your own next step.",
      "You can choose how to spend your time without asking again."
    ],
    "skill-new-friend": [
      "You make weekend plans on your own.",
      "Your friend replies that they have been busy and may be free later.",
      "You wonder whether to invite them to an event next week.",
      "Your friend says they cannot promise a date yet.",
      "Make an invitation with no pressure to answer",
      "Your friend can decide when they know their plans.",
      "Enjoy the event on my own or with another friend",
      "Your afternoon does not depend on a reply.",
      "Ask whether they would prefer to plan another time",
      "Your friend says they will reach out when free.",
      "Say no worries and keep my own plans",
      "You both have room for your own schedules.",
      "You have not agreed on a time to meet.",
      "Make a plan that does not require their answer",
      "Leave the invitation open without checking again",
      "Your friend may not be free for this event.",
      "Do something I enjoy with my time",
      "Wait to hear from them another day",
      "You kept your plans flexible while respecting your friend's time.",
      "You chose how to spend your time without pressuring your friend.",
      "Your friend shared their schedule; you can leave room for their choice.",
      "Making your own plans does not mean the friendship is over."
    ],
    "skill-library-card": [
      "The card number looks right, but the scanner still does not accept it.",
      "The desk worker says the card may not be activated yet.",
      "The library desk is busy and you have another appointment soon.",
      "The worker offers to look up the fictional account while you wait.",
      "Ask whether the book can be held while I return later",
      "The desk worker puts the book aside for you.",
      "Choose to browse now and borrow another time",
      "You can stay without checking anything out.",
      "Ask what information the library needs to activate the card",
      "The worker explains the next step.",
      "Ask how long the check might take",
      "The worker estimates a few minutes.",
      "The library is checking the card, and you can choose whether to wait.",
      "Wait if I have time and feel comfortable",
      "Ask if I can come back another day",
      "The card question may take longer than your visit.",
      "Keep my book on hold if that is available",
      "Return another day",
      "You know how the library can help with your card.",
      "You kept your own schedule and left borrowing for later.",
      "The desk worker explained the check; you can decide how much time to spend.",
      "You can use the library even while the card question is open."
    ]
  };
  // Immediate response and later consequence are distinct. The middle feedback is based on the remembered route.
  const pilotConsequences = {
    "skill-find": [
      "The employer notes the hours you can work.",
      "The hiring contact checks the earlier shift with you.",
      "Two days later, the employer offers an interview for the earlier shift. You still decide whether to accept it.",
      "The next week, you find another job listing with hours that fit the ride.",
      "You kept your job options open. You can review hours and transportation before deciding on another opening."
    ],
    "skill-application": [
      "The draft remains ready to send when you have permission.",
      "The hiring contact says a reference can be added after you confirm permission.",
      "The next day, a former coworker agrees to be a reference. You can decide when to submit the draft.",
      "A few days later, you find another opening and still have your draft ready.",
      "Your application is still yours to finish. You can wait for permission or decide not to submit it."
    ],
    "skill-interview": [
      "The interviewer listens to your example and asks what happened next.",
      "The interviewer repeats the key part of the question and listens to your example.",
      "After the interview, you can remember which way of answering felt comfortable. You can choose to ask for that again.",
      "The interview moves on. Later, you decide which examples you would like to practice before another interview.",
      "You left the example unfinished for now. You can return to it if you want, or move on."
    ],
    "skill-customer": [
      "The customer decides whether to wait for another check.",
      "Your coworker confirms the stock list with you; the customer chooses what to do.",
      "Later that shift, the customer returns for the item after finding it with another worker. You can update the directory if the lead asks.",
      "The customer decides to look elsewhere. Later, your lead checks the directory so another worker has clearer information.",
      "The customer can decide whether to wait or shop elsewhere. You can return to your own task without promising an answer."
    ],
    "skill-bank": [
      "The teller gives you the account summary and finishes your deposit.",
      "Your trusted person reviews the summary with you, without deciding for you.",
      "At home later, you compare the two summaries. The current account is unchanged while you decide.",
      "Later in the week, you choose whether to make another appointment. Your current account is still open.",
      "Your current account is unchanged. You can keep the written details for a decision another day."
    ],
    "skill-checkout": [
      "The worker gives you the correction details.",
      "The desk worker reviews the receipt with you and explains when the change may show.",
      "A few days later, you can compare the correction with your record. You know who to contact if it is not there.",
      "When you have time, you can return with the receipt and ask about the charge. The issue did not have to be settled during your first visit.",
      "You still have the receipt. You can follow up when you have time."
    ],
    "skill-bus-late": [
      "You choose one of the confirmed travel options.",
      "The transit worker explains where the route goes before you choose.",
      "Later, you reach the destination or update your arrival plan. You can save the confirmed route for future trips.",
      "Later in the day, you decide whether the outing still works with the changed travel plan.",
      "You kept the trip decision open. You can wait for a confirmed route or make another plan later."
    ],
    "skill-ask-out": [
      "Dana hears that you respect her choice.",
      "Dana says she appreciates that she does not have to give an answer today.",
      "Later in the week, you make plans you enjoy. Dana can decide whether she wants to be in touch.",
      "A few days later, you decide whether you would like to spend time with friends or on your own. Dana does not owe an answer.",
      "You left the invitation with Dana. You can make your own plans without asking her again."
    ],
    "skill-new-friend": [
      "Your friend knows the invitation is optional.",
      "Your friend says they will let you know when they are free.",
      "The weekend comes and you enjoy your own plan. Your friend can make an invitation another time.",
      "A few days later, you have your own plans and decide whether to leave the conversation open.",
      "You left the next invitation open. Your friend can decide whether to get in touch."
    ],
    "skill-library-card": [
      "The desk worker explains when the card check can be completed.",
      "The worker checks the fictional card with you and tells you what remains to do.",
      "On your next library visit, you can ask about the card or pick up the book if it is still held.",
      "Later in the week, you decide whether to return. You still have other ways to enjoy the library.",
      "You left borrowing for another visit. You can return when it works for your schedule."
    ]
  };
  /** Each row is id|profile|prompt|first|second; turn it into a frozen follow-up. */
  const entries = rows.map(row => {
    const [id, profile, prompt, first, second] = row.split("|");
    return [id, Object.freeze({ profile, prompt, first, second })];
  });
  const catalog = Object.freeze(Object.fromEntries(entries));
  const ids = Object.freeze(Object.keys(catalog));
  const stop = "Stop here";
  const c = (id, label, next, feedback, sets) => ({ id, label, next, feedback, ...(sets ? { sets } : {}) });
  const n = (text, choices, when) => ({ text, choices, ...(when ? { when } : {}) });
  const end = (outcomeId, text) => ({ outcomeId, text, end: true });

  /**
   * Build a new finite graph from a curated source ID. The base outcome remains complete.
   * Every nonterminal offers two plausible routes and a voluntary stop; later prompts remember
   * the initial support route. Nothing is scored, persisted, collected or sent.
   * @param {string} id ID of the original scenario (not a title or private text).
   * @returns {object} A fresh independent graph for the existing scenario engine.
   */
  function build(id) {
    if (!Object.hasOwn(catalog, id)) throw Error("Unknown curated follow-up");
    const record = catalog[id];
    const pilot = pilots[id];
    const consequences = pilotConsequences[id];
    const profile = pilot ? [...pilot.slice(0, 2), ...pilot.slice(4, 20)] : profiles[record.profile];
    const [
      ownBefore,
      supportBefore,
      ownA,
      ownFeedbackA,
      ownB,
      ownFeedbackB,
      supportA,
      supportFeedbackA,
      supportB,
      supportFeedbackB,
      check,
      checkA,
      checkB,
      alternative,
      alternativeA,
      alternativeB,
      resolved,
      changed
    ] = profile;
    const pause = from => ({ ...c(from + "-stop", stop, "stopped", "Stopping is a valid choice."), exit: true });
    const startChoices = [
      c("start-own", record.first, "own", ownBefore, "own"),
      c("start-support", record.second, "supported", supportBefore, "support"),
      pause("start")
    ];
    const ownChoices = [c("own-check", ownA, "check", ownFeedbackA), c("own-alternative", ownB, "alternative", ownFeedbackB), pause("own")];
    const supportChoices = [
      c("support-check", supportA, "check", supportFeedbackA),
      c("support-alternative", supportB, "alternative", supportFeedbackB),
      pause("support")
    ];
    const checkChoices = [
      c("check-resolve", checkA, "resolved", consequences ? consequences[0] : resolved),
      c("check-defer", checkB, "later", "You can ask for more time or information."),
      pause("check")
    ];
    if (consequences) checkChoices[0].feedbackWhen = [{ has: "support", feedback: consequences[1] }];
    const alternativeChoices = [
      c("alternative-change", alternativeA, "changed", changed),
      c("alternative-defer", alternativeB, "later", "You can leave this decision open."),
      pause("alternative")
    ];
    const checkWhen = [{ has: "support", text: pilot ? pilot[20] : check + " You can use support without taking away anyone's choice." }];
    const alternativeWhen = [{ has: "own", text: pilot ? pilot[21] : alternative + " The first approach is not the only option." }];
    const later = consequences ? consequences[4] : "You chose to leave the decision open. You can revisit it whenever you want.";
    return {
      id: "depth-" + id,
      schemaVersion: 1,
      factRegistry: { own: { type: "boolean", group: "approach" }, support: { type: "boolean", group: "approach" } },
      start: "start",
      nodes: {
        start: n(record.prompt, startChoices),
        own: n(pilot ? pilot[2] : "What if the first step is not enough?", ownChoices),
        supported: n(pilot ? pilot[3] : "What would you like to happen next?", supportChoices),
        check: n(check, checkChoices, checkWhen),
        alternative: n(alternative, alternativeChoices, alternativeWhen),
        resolved: end("resolved", consequences ? consequences[2] : resolved),
        changed: end("changed", consequences ? consequences[3] : changed),
        later: end("later", later),
        stopped: end("stopped", "You stopped this practice. Nothing else is required.")
      }
    };
  }

  return { catalog, ids, pilotIds: Object.freeze(Object.keys(pilots)), build };
})();
if (typeof module === "object" && module.exports) module.exports = scenarioDepth;
else globalThis.scenarioDepth = scenarioDepth;
