# Where each activity opens

These 154 entries include Practice, Play, Town, the quick links and Talk. A second name in parentheses is the original tile label. The prefix on a door names the loading group or the initial scripts.

Keep this list under review. For an intentional change, read the diff from `node scripts/activity-list.js` and commit it with the source. A missing activity needs restoring.

| Page | ID | Name | Door |
| --- | --- | --- | --- |
| practice/at-home · At home | `stories-home` | Stories | `stories.openSkillsPractice("homelife")` |
| practice/at-home · At home | `my-home` | Try it yourself (Running my home) | `kits.openKits("home")` |
| practice/at-home · At home | `cook-along` | Cook it on screen | `cookAlong.openCookAlong()` |
| practice/at-home · At home | `daily-routine` | Get ready for the day | `start.launchPractice("daily:routine")` |
| practice/at-home · At home | `recipes` | Recipes | `living.openRecipes()` |
| practice/at-home · At home | `daily-laundry` | Do laundry | `start.launchPractice("daily:laundry")` |
| practice/at-home · At home | `chores` | Chore chart | `living.openChores()` |
| practice/at-home · At home | `daily-tidy` | Tidy the room | `start.launchPractice("daily:tidy")` |
| practice/at-home · At home | `washer` | Washer settings | `games.openSortGame("washer")` |
| practice/at-home · At home | `smoke-alarm` | The smoke alarm | `smokeAlarm.openSmokeAlarm()` |
| practice/people · People | `stories-people` | Stories | `stories.openSkillsPractice("friends")` |
| practice/people · People | `people-feelings` | Try it yourself (People and feelings) | `kits.openKits("people")` |
| practice/people · People | `situations` | Practice real situations | `lessons.openLessons("student", true)` |
| practice/people · People | `conversations` | Conversations | `talk.openConversation()` |
| practice/people · People | `feelings` | How do they feel? | `practice.openFeelingsPractice()` |
| practice/people · People | `tone` | Tone of voice | `talk.openToneGame()` |
| practice/people · People | `ai-partner` | Practice partner | `talk.openAIPartner() or talk.openConversation()` |
| practice/people · People | `join-in` | Join a group | `joinIn.openJoinIn()` |
| practice/people · People | `my-people` | Living together and getting help | `kits.openKits("support")` |
| practice/people · People | `my-door` | Someone’s at my door | `myDoor.openMyDoor()` |
| practice/health · Health and safety | `stories-health` | Stories | `stories.openSkillsPractice("health")` |
| practice/health · Health and safety | `health-visits` | Try it yourself (Health visits, my way) | `kits.openKits("health")` |
| practice/health · Health and safety | `body-map` | Show where it hurts | `health.openBodyMap()` |
| practice/health · Health and safety | `calm-plan` | My calm plan | `health.openCalmPlan()` |
| practice/health · Health and safety | `stories-safe` | Staying safe | `stories.openSkillsPractice("homesafety")` |
| practice/health · Health and safety | `health-cards` | My health cards | `health.openHealthCards()` |
| practice/health · Health and safety | `meds` | Pill organizer practice | `living.openMedRoutine()` |
| practice/health · Health and safety | `wind-down` | Winding down | `health.openWindDown()` |
| practice/health · Health and safety | `food-labels` | Read a food label | `health.openFoodLabels()` |
| practice/health · Health and safety | `check-in` | Check in for a visit | `checkIn.openCheckIn()` |
| practice/at-work · At work | `stories-work` | Stories | `stories.openSkillsPractice("work")` |
| practice/at-work · At work | `work-hands-on` | Payslips, hours and forms (Work and money, hands on) | `kits.openKits("work")` |
| practice/at-work · At work | `job-tasks` | Try a job task (Hands-on job tasks) | `jobTasks.openJobTasks()` |
| practice/at-work · At work | `workday` | A full workday | `work.openWorkday()` |
| practice/at-work · At work | `work-week` | A whole work week | `workMore.openWorkWeek()` |
| practice/at-work · At work | `work-supports` | What helps me at work | `rights.openWorkSupports()` |
| practice/at-work · At work | `small-business` | My market stall | `business.openSmallBusiness()` |
| practice/at-work · At work | `first-shift` | Start my shift | `firstShift.openFirstShift()` |
| practice/at-work · At work | `call-work` | I can’t come in today | `callWork.openCallWork()` |
| practice/at-work · At work | `loud-work` | Too loud at work | `loudWork.openLoudWork()` |
| practice/out · Out and about | `stories-out` | Stories | `stories.openSkillsPractice("town")` |
| practice/out · Out and about | `out-in-town` | Try it yourself (Out in town) | `kits.openKits("town")` |
| practice/out · Out and about | `cross-street` | Cross the street | `crossStreet.openCrossStreet()` |
| practice/out · Out and about | `travel-training` | Travel training | `travel.openTravelTraining()` |
| practice/out · Out and about | `ride-bus` | Ride the bus | `rideBus.openRideBus()` |
| practice/out · Out and about | `elevator` | Take the elevator | `elevator.openElevator()` |
| practice/out · Out and about | `my-ride` | Is this my ride? | `myRide.openMyRide()` |
| practice/out · Out and about | `time` | Time skills | `living.openTimeSkills()` |
| practice/out · Out and about | `place-sounds` | The sound of each place | `placeSounds.openPlaceSounds()` |
| practice/out · Out and about | `laundromat` | At the laundromat | `laundryTrip.openLaundryTrip()` |
| practice/money · Money | `stories-money` | Stories | `stories.openSkillsPractice("money")` |
| practice/money · Money | `money2` | Everyday money | `living.openMoney2()` |
| practice/money · Money | `money-practice` | Money practice | `practice.openMoneyPractice()` |
| practice/money · Money | `pay-basics` | My pay, step by step | `workMore.openPayBasics()` |
| practice/money · Money | `benefits` | Work and benefits basics | `work.openBenefits()` |
| practice/money · Money | `pay-checkout` | At the checkout | `payCheckout.openPayCheckout()` |
| practice/money · Money | `order-counter` | Order at the counter | `orderCounter.openOrder()` |
| practice/money · Money | `strange-call` | A strange call | `strangeCall.openStrangeCall()` |
| practice/money · Money | `grocery-trip` | Grocery trip | `living.openGroceryTrip()` |
| practice/money · Money | `lend-money` | Can I borrow some money? | `lendMoney.openLendMoney()` |
| practice/find-job · Find a job | `stories-job` | Stories | `stories.openSkillsPractice("job")` |
| practice/find-job · Find a job | `careers` | Career explorer | `work.openCareers()` |
| practice/find-job · Find a job | `resume` | My resume | `work.openResume()` |
| practice/find-job · Find a job | `interview` | Interview studio | `interview.openInterviewStudio()` |
| practice/find-job · Find a job | `job-shadow` | Follow a day at work | `workMore.openJobShadow()` |
| practice/find-job · Find a job | `job-site` | Apply for a job online | `workMore.openJobSite()` |
| practice/find-job · Find a job | `application` | Job application | `work.openJobApplication()` |
| practice/find-job · Find a job | `skills-tried` | Skills I’ve tried | `skillsTried.openSkillsTried()` |
| practice/find-job · Find a job | `interview-day` | The day of my interview | `interviewDay.openInterviewDay()` |
| practice/find-job · Find a job | `interview-ride` | My interview time changed | `interviewRide.openInterviewRide()` |
| practice/phone · Phone and online | `stories-phone` | Stories | `stories.openSkillsPractice("digital")` |
| practice/phone · Phone and online | `phone-safety` | Try it yourself (Phone and online, hands on) | `kits.openKits("phone")` |
| practice/phone · Phone and online | `practice-phone` | Practice phone | `phone.openPracticePhone()` |
| practice/phone · Phone and online | `texting` | Texting | `talk.openTexting()` |
| practice/phone · Phone and online | `phone` | Phone calls | `talk.openPhoneCalls()` |
| practice/phone · Phone and online | `video` | Video calls | `talk.openVideoCall()` |
| practice/phone · Phone and online | `social` | TownSquare (pretend social app) | `talk.openSocialSim()` |
| practice/phone · Phone and online | `should-answer` | Should I answer? | `shouldAnswer.openShouldAnswer()` |
| practice/phone · Phone and online | `lost-phone` | Where is my phone? | `lostPhone.openLostPhone()` |
| practice/phone · Phone and online | `share-screen` | Can they see my screen? | `shareScreen.openShareScreen()` |
| practice/rights · My rights | `stories-rights` | Stories | `stories.openSkillsPractice("mychoice")` |
| practice/rights · My rights | `my-choice` | Try it yourself (My life, my choice) | `kits.openKits("mylife")` |
| practice/rights · My rights | `decide` | Help me decide | `rights.openDecide()` |
| practice/rights · My rights | `meeting` | My meeting | `practice.openMyMeeting()` |
| practice/rights · My rights | `advocacy` | Speak-up cards | `talk.openAdvocacyCards()` |
| practice/rights · My rights | `letters` | Write a letter | `rights.openLetterBuilder()` |
| practice/rights · My rights | `voting` | Voting practice | `rights.openVoting()` |
| practice/rights · My rights | `home-choice` | Choosing where I live | `rights.openHomeChoice()` |
| practice/rights · My rights | `haircut` | A haircut my way | `haircut.openHaircut()` |
| practice/rights · My rights | `plan-meeting` | At my plan meeting | `planMeeting.openPlanMeeting()` |
| practice/getting-help · Getting help | `stories-help` | Stories | `stories.openSkillsPractice("understood")` |
| practice/getting-help · Getting help | `broken-talker` | My talker is broken | `brokenTalker.openBrokenTalker()` |
| practice/getting-help · Getting help | `let-me-try` | Let me try first | `letMeTry.openLetMeTry()` |
| practice/getting-help · Getting help | `other-helper` | I need a different helper | `otherHelper.openOtherHelper()` |
| practice/getting-help · Getting help | `find-group` | I can’t find my group | `findGroup.openFindGroup()` |
| practice/getting-help · Getting help | `power-out` | The power went out | `powerOut.openPowerOut()` |
| practice/getting-help · Getting help | `lost-keys` | I lost my keys | `lostKeys.openLostKeys()` |
| practice/getting-help · Getting help | `stories-staff` | Me and my staff | `stories.openSkillsPractice("mystaff")` |
| practice/getting-help · Getting help | `stories-emergency` | Emergencies | `stories.openSkillsPractice("emergency")` |
| practice/getting-help · Getting help | `stories-helpers` | Police and first responders | `stories.openSkillsPractice("helpers")` |
| play/games · Games | `memory` | Memory match | `games.openMemoryGame()` |
| play/games · Games | `find` | Find it | `games.openFindGame()` |
| play/games · Games | `jigsaw` | Jigsaw puzzles | `jigsaw.openJigsaw()` |
| play/games · Games | `together` | Play together | `together.openTogether()` |
| play/games · Games | `sort` | Sort it | `games.openSortGame()` |
| play/games · Games | `route` | Bus route puzzle | `games.openRouteGame()` |
| play/games · Games | `words` | Word and picture games | `words.openWordGames()` |
| play/games · Games | `lemonade` | Lemonade stand | `games.openLemonadeStand()` |
| play/games · Games | `cafe-snack` | Make a café snack | `start.launchPractice("snack")` |
| play/games · Games | `grocery-game` | Go grocery shopping | `start.launchPractice("shop")` |
| play/hobbies · Hobbies | `fishing` | Lakeside fishing | `fishing.openFishing()` |
| play/hobbies · Hobbies | `bowling` | Go bowling | `start.launchPractice("bowling")` |
| play/hobbies · Hobbies | `music-maker` | Beat maker | `musicMaker.openMusicMaker()` |
| play/hobbies · Hobbies | `golf` | Miniature golf | `miniGolf.openMiniGolf()` |
| play/hobbies · Hobbies | `photo` | Photography walk | `photography.openPhotographyWalk()` |
| play/hobbies · Hobbies | `gallery` | Artwork gallery | `hobbyRooms.openRecreation("gallery")` |
| play/hobbies · Hobbies | `music` | Write a melody | `hobbyRooms.openRecreation("music")` |
| play/hobbies · Hobbies | `movement` | Move my way | `movement.openMovement()` |
| play/make · Make things | `paint` | Paint studio | `paintStudio.openPaint()` |
| play/make · Make things | `comic` | Comic maker | `comic.openComicMaker()` |
| play/make · Make things | `make-story` | Make a story | `storyMaker.openStoryMaker()` |
| play/make · Make things | `scene-maker` | Picture maker | `sceneMaker.openSceneMaker()` |
| play/make · Make things | `album` | Photo album | `chapters.openPhotoAlbum()` |
| play/make · Make things | `stickers` | Sticker book | `stickerBook.openStickerBook()` |
| play/make · Make things | `art-studio` | Make a mosaic | `mosaicTable.openMosaic()` |
| play/pets · Pets and garden | `my-garden` | My garden | `garden.openMyGarden()` |
| play/pets · Pets and garden | `pet-school` | Pet school | `petSchool.openPetSchool()` |
| play/pets · Pets and garden | `pet-play` | Play with a pet | `start.launchPractice("pet")` |
| play/pets · Pets and garden | `pet-room` | My pet | `myPet.openMyPet()` |
| play/pets · Pets and garden | `garden-beds` | Potted plants | `start.launchPractice("garden")` |
| play/pets · Pets and garden | `dog-walk` | Walk the dog | `dogWalk.openDogWalk()` |
| play/tales · Adventures | `chapters` | Story chapters | `chapters.openChapters()` |
| play/tales · Adventures | `adventure-picnic` | Plan a park picnic | `start.openAdventure("picnic")` |
| play/tales · Adventures | `adventure-market` | Visit the weekend market | `start.openAdventure("market")` |
| play/tales · Adventures | `adventure-library` | Find a new hobby | `start.openAdventure("library")` |
| play/tales · Adventures | `adventure-concert` | Catch a live show | `start.openAdventure("concert")` |
| play/tales · Adventures | `fair-day` | A day at the fair | `fairDay.openFairDay()` |
| play/tales · Adventures | `camping` | A night of camping | `camping.openCamping()` |
| play/tales · Adventures | `karaoke` | Karaoke night | `karaoke.openKaraoke()` |
| play/tales · Adventures | `fly-kite` | Fly a kite | `flyKite.openFlyKite()` |
| play/tales · Adventures | `pool-day` | A day at the pool | `poolDay.openPoolDay()` |
| town · Town | `street-walk` | Walk down Main Street | `street.openStreet()` |
| town · Town | `main-street` | Places to visit (Main Street) | `mainStreet.openMainStreet()` |
| town · Town | `town-map` | Town map | `street.openTownMap()` |
| town · Town | `my-apartment` | My apartment | `apartment.openApartment()` |
| town · Town | `event` | This week's town event | `chapters.openTownEvent()` |
| town · Town | `explore-town` | Explore the town | `townWalk.openTownWalk()` |
| town · Town | `downtown` | Walkable downtown | `townWalk.openDowntown()` |
| town · Town | `recreation-center` | Recreation center | `townWalk.openCenter()` |
| town · Town | `celebrate` | What I celebrate | `celebrations.openCelebrations()` |
| practice/quick | `lessons` | Everyday lessons | `lessons.openLessons("student")` |
| play/quick | `pick-for-me` | Pick something for me | `start.openPickForMe()` |
| play/quick | `surprise` | Today’s surprise | `surprise.openSurprise()` |
| Talk, in the main menu | `talk-board` | Talk board | `start.openTalkBoard()` |

## Optional walks in staff courses

Each of the 26 links has a starting point. The round numbers here start at 1. Check the opening against the course question before accepting a change.

| Course | Activity | Door | Round | Meaning and first step |
| --- | --- | --- | --- | --- |
| `doctor-visits` | `check-in` | `openCheckIn` | Default | I’m here · arrive |
| `job-coach` | `first-shift` | `openFirstShift` | 2 | A job I don’t know · maker |
| `personal-care` | `haircut` | `openHaircut` | 2 | That’s too much · ear |
| `mealtime` | `order-counter` | `openOrder` | Default | What I want · menu |
| `money-help` | `pay-checkout` | `openPayCheckout` | Default | A short line · line |
| `scams` | `strange-call` | `openStrangeCall` | 3 | I already told them · shared |
| `stepping-back` | `elevator` | `openElevator` | Default | Up to the library · call |
| `transport` | `ride-bus` | `openRideBus` | Default | 7 / square / grocery · stop |
| `teaching` | `laundromat` | `openLaundryTrip` | Default | Wash and dry · choose |
| `inclusion` | `join-in` | `openJoinIn` | Default | Can I join? · watch |
| `relationships` | `join-in` | `openJoinIn` | 3 | My space · hug |
| `social-media` | `should-answer` | `openShouldAnswer` | 3 | A picture of me · photo |
| `decisions` | `plan-meeting` | `openPlanMeeting` | 3 | Sign here · sign |
| `deescalation` | `loud-work` | `openLoudWork` | 3 | A break, now · now |
| `sensory` | `loud-work` | `openLoudWork` | Default | What is too much? · find |
| `support-plan` | `plan-meeting` | `openPlanMeeting` | Default | They talk about me · about |
| `communication` | `interview-day` | `openInterviewDay` | 2 | A long question · long |
| `boundaries` | `lend-money` | `openLendMoney` | 2 | Again · again |
| `assistive-tech` | `lost-phone` | `openLostPhone` | 2 | I’m out without it · out |
| `tech-help` | `share-screen` | `openShareScreen` | 2 | A message pops up · popup |
| `person-centered` | `fair-day` | `openFairDay` | 3 | The lights go on · evening |
| `privacy` | `my-door` | `openMyDoor` | 2 | A friend, but not now · friend |
| `mobility` | `let-me-try` | `openLetMeTry` | 2 | Someone takes my arm · arm |
| `staff-changes` | `other-helper` | `openOtherHelper` | 3 | I pick my helper · cards |
| `fire-safety` | `smoke-alarm` | `openSmokeAlarm` | 2 | Real smoke · smoke |
| `emergency-prep` | `elevator` | `openElevator` | 3 | When it stops · call |
