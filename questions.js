/**
 * Campus Clash — College-Themed "Would You Rather" Question Bank
 * Organized by category, intensity ("chill" | "spicy" | "chaotic"),
 * and optional club-type tags so orientation leaders can tailor decks.
 * Exposed on window.CAMPUS_WYR_DATA so the app works over both file:// and http://.
 */

window.CAMPUS_WYR_DATA = (function () {
  const CATEGORIES = [
  { id: "all", label: "All Vibes", emoji: "✨" },
  { id: "academics", label: "Classes & Exams", emoji: "📚" },
  { id: "dorm", label: "Dorm & Roommates", emoji: "🛏️" },
  { id: "dining", label: "Dining & Late Night", emoji: "🍕" },
  { id: "campus", label: "Campus & Clubs", emoji: "🎓" },
  { id: "social", label: "Hot Takes", emoji: "🔥" },
  { id: "superpowers", label: "College Superpowers", emoji: "⚡" }
];

  const CLUB_PRESETS = [
  { id: "any", label: "Any Club Orientation", emoji: "🎉", boostCategories: [] },
  { id: "tech", label: "Tech / CS / Robotics", emoji: "💻", boostCategories: ["academics", "superpowers"], tag: "tech" },
  { id: "creative", label: "Art / Design / Media", emoji: "🎨", boostCategories: ["campus", "social"], tag: "creative" },
  { id: "sports", label: "Sports / Outdoors / Rec", emoji: "🏀", boostCategories: ["campus", "dining"], tag: "sports" },
  { id: "music", label: "Music / Theater / Dance", emoji: "🎭", boostCategories: ["social", "dorm"], tag: "music" },
  { id: "business", label: "Business / Debate / Gov", emoji: "🎤", boostCategories: ["campus", "academics"], tag: "business" },
  { id: "volunteer", label: "Service / Cultural / Social", emoji: "🤝", boostCategories: ["dining", "campus", "dorm"], tag: "volunteer" }
];

  const INTENSITIES = [
  { id: "all", label: "Any Heat" },
  { id: "chill", label: "Chill" },
  { id: "spicy", label: "Debate Fuel" },
  { id: "chaotic", label: "Pure Chaos" }
];

  const DEFAULT_QUESTIONS = [
  // ── Classes & Exams ───────────────────────────────────────────────
  {
    id: "ac-1",
    category: "academics",
    intensity: "spicy",
    clubs: ["any", "business"],
    optionA: "Only take 8:00 AM classes every semester (Fridays included)",
    optionB: "Only take 6:30 PM – 9:30 PM night classes (every single day)",
    followup: "Who in the room actually enjoys 8 AMs? Defend yourself."
  },
  {
    id: "ac-2",
    category: "academics",
    intensity: "chill",
    clubs: ["any", "tech"],
    optionA: "Have a 3-hour lecture with zero slides, just pure vibes and rambling",
    optionB: "Have a 50-minute lecture where the professor reads 94 tiny-font slides verbatim",
    followup: "Which one helps you fall asleep faster?"
  },
  {
    id: "ac-3",
    category: "academics",
    intensity: "spicy",
    clubs: ["any", "business", "creative"],
    optionA: "Do a massive group project with 4 strangers who never reply to texts",
    optionB: "Do the entire group project solo, except you also have to present it alone in front of 200 people",
    followup: "Drop your worst group project story in 10 seconds."
  },
  {
    id: "ac-4",
    category: "academics",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Take every exam open-note, but you only get 25 minutes",
    optionB: "Take every exam closed-note, but you get 3 full hours and free snacks",
    followup: "Do snacks change the answer?"
  },
  {
    id: "ac-5",
    category: "academics",
    intensity: "chaotic",
    clubs: ["any", "music"],
    optionA: "Accidentally unmute on Zoom while singing loudly off-key",
    optionB: "Accidentally hit 'Reply All' to a 400-person department email with a dramatic meme",
    followup: "Which one forces you to transfer schools?"
  },
  {
    id: "ac-6",
    category: "academics",
    intensity: "spicy",
    clubs: ["any", "tech"],
    optionA: "Write every essay in a single 4 AM caffeine sprint",
    optionB: "Finish every assignment a week early, but your laptop deletes 10% randomly before submission",
    followup: "Raise a hand if you've ever named a file FINAL_final_v3_ACTUALLY_DONE."
  },
  {
    id: "ac-7",
    category: "academics",
    intensity: "chill",
    clubs: ["any", "business"],
    optionA: "Sit strictly in the very front row of every lecture all year",
    optionB: "Sit strictly in the very back corner where the outlet doesn't work",
    followup: "Is front row power energy or pure stress?"
  },
  {
    id: "ac-8",
    category: "academics",
    intensity: "chaotic",
    clubs: ["any"],
    optionA: "Forget your calculator on exam day for a math-heavy class",
    optionB: "Show up to the wrong exam room, sit down confidently, and only realize 10 minutes in",
    followup: "Do you stay and pretend to take it or sprint out?"
  },
  {
    id: "ac-9",
    category: "academics",
    intensity: "spicy",
    clubs: ["tech"],
    optionA: "Debug someone else's undocumented spaghetti code from 2014",
    optionB: "Explain recursion to your grandparents during Thanksgiving dinner with no whiteboard",
    followup: "Which one takes longer?"
  },
  {
    id: "ac-10",
    category: "academics",
    intensity: "spicy",
    clubs: ["tech"],
    optionA: "Code only using Light Mode at 2:00 AM forever",
    optionB: "Code only with Comic Sans at 22pt font forever",
    followup: "Secret Comic Sans defenders, step forward."
  },
  {
    id: "ac-11",
    category: "academics",
    intensity: "chill",
    clubs: ["any", "creative"],
    optionA: "Take a 10-page research paper with unlimited revisions",
    optionB: "Take a 2-minute live presentation with zero slides and three mystery questions",
    followup: "Talkers vs. writers — let's see the split."
  },
  {
    id: "ac-12",
    category: "academics",
    intensity: "chaotic",
    clubs: ["any", "business"],
    optionA: "Have your professor call on you right when you look up from scrolling memes",
    optionB: "Have your laptop play a loud TikTok audio mid-silence in a packed lecture hall",
    followup: "What's your immediate recovery line?"
  },
  {
    id: "ac-13",
    category: "academics",
    intensity: "chill",
    clubs: ["tech"],
    optionA: "Never have a single merge conflict again",
    optionB: "Have every Wi-Fi network on campus instantly give you 1 Gbps speed",
    followup: "Wait — how bad is campus Wi-Fi right now?"
  },
  {
    id: "ac-14",
    category: "academics",
    intensity: "spicy",
    clubs: ["any"],
    optionA: "Never get an extension on anything, ever",
    optionB: "Get unlimited 48-hour extensions, but you have to ask for every single one in person wearing sunglasses",
    followup: "Cool factor or sheer embarrassment?"
  },

  // ── Dorm & Roommates ──────────────────────────────────────────────
  {
    id: "dm-1",
    category: "dorm",
    intensity: "spicy",
    clubs: ["any", "volunteer"],
    optionA: "Live in a spotless dorm with a roommate who silently judges your laundry pile",
    optionB: "Live in a chaotic mess-zone with a roommate who is your instant best friend",
    followup: "Be honest: are YOU the neat one or the chaos one?"
  },
  {
    id: "dm-2",
    category: "dorm",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Sleep on the top bunk all year (including after leg day)",
    optionB: "Sleep on the bottom bunk and get bonked by your ceiling 3 times a week",
    followup: "Anyone here actually miss bunk beds?"
  },
  {
    id: "dm-3",
    category: "dorm",
    intensity: "chaotic",
    clubs: ["any", "sports"],
    optionA: "Have a dorm fire alarm go off every Tuesday at 3:17 AM",
    optionB: "Have zero hot water in your dorm shower every single Monday morning",
    followup: "Cold plunge fans, your time has come."
  },
  {
    id: "dm-4",
    category: "dorm",
    intensity: "spicy",
    clubs: ["any", "music"],
    optionA: "Live right next door to the campus marching band's unofficial practice room",
    optionB: "Live right above the 24/7 basement laundry room with a squeaky dryer from 1998",
    followup: "At least one gives you free concerts?"
  },
  {
    id: "dm-5",
    category: "dorm",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Share a tiny room with a window overlooking a brick wall",
    optionB: "Have a huge corner room with a gorgeous view, but the heater clicks loudly every 12 seconds",
    followup: "Can white noise save you?"
  },
  {
    id: "dm-6",
    category: "dorm",
    intensity: "spicy",
    clubs: ["any", "volunteer"],
    optionA: "Do communal bathroom duty with zero flip-flops once",
    optionB: "Wear soggy gym socks on the walk back across campus in the rain all week",
    followup: "We don't judge — okay maybe a little."
  },
  {
    id: "dm-7",
    category: "dorm",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Only own one oversized hoodie and one pair of sweatpants for all of finals week",
    optionB: "Have to dress in full business casual just to take out the dorm trash",
    followup: "Suit & tie trash run could become a tradition."
  },
  {
    id: "dm-8",
    category: "dorm",
    intensity: "chaotic",
    clubs: ["any", "music"],
    optionA: "Your roommate practices acoustic guitar Wonderwall for 2 hours every evening",
    optionB: "Your roommate hosts quiet competitive Monopoly tournaments that escalate into whispering screams",
    followup: "Board game rivalries break friendships faster than chores."
  },
  {
    id: "dm-9",
    category: "dorm",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Live on the 5th floor with no elevator, but 1 minute from your classes",
    optionB: "Live on the 1st floor with an elevator, but a 22-minute uphill walk to campus",
    followup: "How many flights before you skip class?"
  },
  {
    id: "dm-10",
    category: "dorm",
    intensity: "spicy",
    clubs: ["any"],
    optionA: "Borrow your roommate's charger every single day for a semester",
    optionB: "Have a roommate who 'tastes' just one spoonful of your leftovers every single night",
    followup: "Which offense gets you evicted from the friend group?"
  },

  // ── Dining & Late Night ───────────────────────────────────────────
  {
    id: "dn-1",
    category: "dining",
    intensity: "chill",
    clubs: ["any", "volunteer"],
    optionA: "Eat nothing but free club event pizza for an entire month",
    optionB: "Eat nothing but microwave ramen & instant noodles for an entire month",
    followup: "Best topping on cheap club pizza — go!"
  },
  {
    id: "dn-2",
    category: "dining",
    intensity: "spicy",
    clubs: ["any", "sports"],
    optionA: "Give up coffee, matcha, and energy drinks for the rest of college",
    optionB: "Give up all food delivery apps and 2 AM snack runs for the rest of college",
    followup: "Watch the room panic on this one."
  },
  {
    id: "dn-3",
    category: "dining",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Always get the best dining hall waffles, but the syrup bottle is perpetually sticky",
    optionB: "Have unlimited iced coffee, but it's always 65% ice and 35% coffee",
    followup: "Iced coffee loyalists, explain the ice ratio."
  },
  {
    id: "dn-4",
    category: "dining",
    intensity: "chaotic",
    clubs: ["any", "volunteer"],
    optionA: "Accidentally drop your entire loaded dining tray right during the silent lunch rush",
    optionB: "Realize you forgot your campus ID after holding up a 14-person coffee line",
    followup: "What's more embarrassing: loud clatter or awkward pockets?"
  },
  {
    id: "dn-5",
    category: "dining",
    intensity: "chill",
    clubs: ["any", "sports"],
    optionA: "Be in charge of choosing where the friend group eats every single Friday",
    optionB: "Never be allowed to veto a restaurant choice ever again",
    followup: "Decisive leaders vs. 'I'm down for whatever.'"
  },
  {
    id: "dn-6",
    category: "dining",
    intensity: "spicy",
    clubs: ["any"],
    optionA: "Have every meal taste slightly like cafeteria mystery stew, but it's totally free",
    optionB: "Have gourmet food every day, but you have to eat it out of a Tupperware with a plastic spork",
    followup: "Aesthetic dining vs. wallet survival!"
  },
  {
    id: "dn-7",
    category: "dining",
    intensity: "chaotic",
    clubs: ["any", "volunteer"],
    optionA: "Always be 5 minutes late to free food events and only get the crusts & warm soda",
    optionB: "Always be 40 minutes early and have to make small talk while setting up folding chairs",
    followup: "Shoutout to everyone who arrived early today!"
  },
  {
    id: "dn-8",
    category: "dining",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Breakfast for dinner every single day",
    optionB: "Leftover cold pizza for breakfast every single morning",
    followup: "Warm it up or eat it straight from the fridge?"
  },
  {
    id: "dn-9",
    category: "dining",
    intensity: "spicy",
    clubs: ["any", "sports"],
    optionA: "Eat spicy ramen with zero water for an hour",
    optionB: "Drink lukewarm dining hall milk with every single meal for a week",
    followup: "Okay, both of these are cursed."
  },
  {
    id: "dn-10",
    category: "dining",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Free boba / specialty drinks every week of the semester",
    optionB: "Free unlimited snacks from the campus convenience store forever",
    followup: "What's your signature boba or late-night snack order?"
  },

  // ── Campus & Clubs ────────────────────────────────────────────────
  {
    id: "cp-1",
    category: "campus",
    intensity: "chill",
    clubs: ["any", "volunteer"],
    optionA: "Join 10 different clubs just for the free T-shirts and stickers",
    optionB: "Go all-in on ONE club and immediately become the person holding the clipboard",
    followup: "How many free club tees are currently in your closet?"
  },
  {
    id: "cp-2",
    category: "campus",
    intensity: "spicy",
    clubs: ["any", "business", "creative"],
    optionA: "Always lead the icebreakers at every single meeting",
    optionB: "Always have to share your 'one fun fact about yourself' first in every circle",
    followup: "Quick! Everyone whisper a backup fun fact to your neighbor."
  },
  {
    id: "cp-3",
    category: "campus",
    intensity: "chaotic",
    clubs: ["any", "sports"],
    optionA: "Wear the school mascot costume for a full rainy homecoming game",
    optionB: "Ride a razor scooter across the main quad yelling club promo flyers during rush hour",
    followup: "Actually, our club might hire whoever picks B."
  },
  {
    id: "cp-4",
    category: "campus",
    intensity: "chill",
    clubs: ["any", "creative"],
    optionA: "Design the club's merch and logo (everyone gives you 'just one quick tweak')",
    optionB: "Manage the club's budget spreadsheet and chase 18 overdue receipts",
    followup: "Every club needs both heroes!"
  },
  {
    id: "cp-5",
    category: "campus",
    intensity: "spicy",
    clubs: ["any", "business"],
    optionA: "Give an impromptu 2-minute TED Talk on something you know nothing about",
    optionB: "Host a live campus tour walking backwards while making continuous eye contact",
    followup: "Best fake TED Talk title wins bragging rights."
  },
  {
    id: "cp-6",
    category: "campus",
    intensity: "chill",
    clubs: ["any", "sports"],
    optionA: "Spend Saturday at a packed tailgate / campus festival",
    optionB: "Spend Saturday in a cozy blankets-and-games hangout with 6 close friends",
    followup: "Recharge mode vs. main character mode!"
  },
  {
    id: "cp-7",
    category: "campus",
    intensity: "chaotic",
    clubs: ["any"],
    optionA: "Wave enthusiastically at someone across the quad who was waving at the person behind you",
    optionB: "Walk straight through a campus tour photo looking like a confused cryptid",
    followup: "Pro tip: turn the wave into scratching your head."
  },
  {
    id: "cp-8",
    category: "campus",
    intensity: "chill",
    clubs: ["sports"],
    optionA: "Win an intramural championship trophy for dodgeball",
    optionB: "Go undefeated in campus lawn games (cornhole, spikeball, giant Jenga)",
    followup: "Which intramural sport causes the most drama?"
  },
  {
    id: "cp-9",
    category: "campus",
    intensity: "spicy",
    clubs: ["any", "creative"],
    optionA: "Only take photos of every event on a blurry 2009 digital camera",
    optionB: "Have to be in every single TikTok / Reel the club posts this semester",
    followup: "Where are our future social media directors?"
  },
  {
    id: "cp-10",
    category: "campus",
    intensity: "chill",
    clubs: ["business", "volunteer"],
    optionA: "Plan a massive 300-person campus gala",
    optionB: "Plan an unforgettable surprise retreat for 20 club members",
    followup: "What's the ONE must-have activity on a club retreat?"
  },
  {
    id: "cp-11",
    category: "campus",
    intensity: "chaotic",
    clubs: ["any"],
    optionA: "Have a campus squirrel steal your lunch in front of your crush",
    optionB: "Get caught in a sudden downpour with an umbrella that instantly flips inside-out",
    followup: "Campus squirrels have zero fear."
  },
  {
    id: "cp-12",
    category: "campus",
    intensity: "chill",
    clubs: ["sports"],
    optionA: "Early morning campus trail hike with sunrise donuts",
    optionB: "Midnight capture-the-flag across the campus quad",
    followup: "Okay wait — we should actually schedule whichever wins."
  },

  // ── Hot Takes ─────────────────────────────────────────────────────
  {
    id: "ht-1",
    category: "social",
    intensity: "spicy",
    clubs: ["any", "creative", "music"],
    optionA: "Listen to the exact same hype playlist on repeat for the entire year",
    optionB: "Only listen to shuffled songs picked randomly by the person sitting to your left",
    followup: "Person to your left — name ONE song right now."
  },
  {
    id: "ht-2",
    category: "social",
    intensity: "chill",
    clubs: ["any", "tech"],
    optionA: "Lose your phone for 48 hours during a normal week",
    optionB: "Lose your laptop charger for 48 hours during midterm week",
    followup: "Both feel mildly illegal."
  },
  {
    id: "ht-3",
    category: "social",
    intensity: "spicy",
    clubs: ["any", "music"],
    optionA: "Always sing karaoke completely solo to a silent room",
    optionB: "Always do interpretive dance backup while someone else sings",
    followup: "What's your undisputed karaoke anthem?"
  },
  {
    id: "ht-4",
    category: "social",
    intensity: "chill",
    clubs: ["any", "creative"],
    optionA: "Reply to every group chat message with only GIFs and stickers for a month",
    optionB: "Reply to every group chat message with only dramatic 2-minute voice notes for a month",
    followup: "Voice note listeners at 2x speed — confess."
  },
  {
    id: "ht-5",
    category: "social",
    intensity: "chaotic",
    clubs: ["any"],
    optionA: "Have your Spotify Wrapped displayed on the jumbo screen at graduation",
    optionB: "Have your camera roll 'Screenshots' folder projected for 30 seconds at orientation",
    followup: "What's the weirdest screenshot hiding on your phone?"
  },
  {
    id: "ht-6",
    category: "social",
    intensity: "spicy",
    clubs: ["any", "business"],
    optionA: "Be permanently 10 minutes early to everything (even when you try to be late)",
    optionB: "Be permanently 4 minutes late with a mysteriously full iced coffee in hand",
    followup: "Does the iced coffee justify the 4 minutes?"
  },
  {
    id: "ht-7",
    category: "social",
    intensity: "chill",
    clubs: ["creative", "music"],
    optionA: "Have every outfit you wear for a month color-coordinated in one bold color",
    optionB: "Have every outfit you wear look like you're about to star in a 90s sitcom",
    followup: "Drop your signature color if you picked A."
  },
  {
    id: "ht-8",
    category: "social",
    intensity: "spicy",
    clubs: ["any", "music"],
    optionA: "Give up headphones in public for a week",
    optionB: "Wear headphones with ZERO audio playing just to avoid small talk for a year",
    followup: "Be real: who has done Option B already?"
  },
  {
    id: "ht-9",
    category: "social",
    intensity: "chaotic",
    clubs: ["any", "creative"],
    optionA: "Accidentally double-tap a 2021 post of your new club president",
    optionB: "Accidentally wave back at your professor's dog while ignoring the professor",
    followup: "Honestly, the dog deserves the wave."
  },
  {
    id: "ht-10",
    category: "social",
    intensity: "chill",
    clubs: ["music"],
    optionA: "Front row at a tiny chaotic basement gig with an underground band",
    optionB: "Nosebleed seats at a massive sold-out stadium tour with confetti cannons",
    followup: "Best live show you've ever been to?"
  },
  {
    id: "ht-11",
    category: "social",
    intensity: "spicy",
    clubs: ["any", "business"],
    optionA: "Never use emojis again in any message ever",
    optionB: "End every single email to professors with a tasteful sparkle emoji ✨",
    followup: "Imagine: 'Please see attached resume ✨'"
  },
  {
    id: "ht-12",
    category: "social",
    intensity: "chill",
    clubs: ["any"],
    optionA: "Keep a giant friend group of 25 casual acquaintances",
    optionB: "Keep a tight core squad of 4 chaotic ride-or-dies",
    followup: "Plot twist: you can meet both right here."
  },

  // ── College Superpowers ───────────────────────────────────────────
  {
    id: "sp-1",
    category: "superpowers",
    intensity: "chill",
    clubs: ["any", "tech"],
    optionA: "Instantly absorb a whole textbook just by sleeping with it under your pillow",
    optionB: "Instantly find the single best quiet study spot with an open outlet in any building",
    followup: "Gatekeepers, are you willing to share your secret study spot?"
  },
  {
    id: "sp-2",
    category: "superpowers",
    intensity: "spicy",
    clubs: ["any"],
    optionA: "Never need sleep again (you have 8 extra free hours every night)",
    optionB: "Teleport anywhere on campus in 0.5 seconds (never walk in rain or be late)",
    followup: "What would you actually do from 2 AM to 6 AM?"
  },
  {
    id: "sp-3",
    category: "superpowers",
    intensity: "chill",
    clubs: ["any", "volunteer"],
    optionA: "Always know exactly which campus event has free food within a 1-mile radius",
    optionB: "Always hit every single crosswalk light on green without breaking stride",
    followup: "Financial ROI says Option A wins by a landslide."
  },
  {
    id: "sp-4",
    category: "superpowers",
    intensity: "chaotic",
    clubs: ["any", "creative"],
    optionA: "Pause time for 15 minutes right before every exam starts",
    optionB: "Have a dramatic background soundtrack play whenever you enter a room (you pick the song)",
    followup: "What is your official walk-in anthem?"
  },
  {
    id: "sp-5",
    category: "superpowers",
    intensity: "chill",
    clubs: ["any", "tech"],
    optionA: "Your laptop battery never drops below 100%",
    optionB: "Your pens never run out of ink, your printing quota is infinite, and staples never jam",
    followup: "Zero-percent laptop anxiety sounds unreal."
  },
  {
    id: "sp-6",
    category: "superpowers",
    intensity: "spicy",
    clubs: ["any", "business"],
    optionA: "Read anyone's vibe instantly so networking is effortless",
    optionB: "Always deliver a 10/10 comeback 10 seconds *before* the conversation moves on",
    followup: "No more shower-thought comebacks at 1 AM!"
  },
  {
    id: "sp-7",
    category: "superpowers",
    intensity: "chill",
    clubs: ["any", "sports"],
    optionA: "Never get brain fog during afternoon classes",
    optionB: "Run on a full 8 hours of sleep even if you only got 4.5",
    followup: "Finals week literally solved."
  },
  {
    id: "sp-8",
    category: "superpowers",
    intensity: "chaotic",
    clubs: ["tech"],
    optionA: "Every piece of code you write compiles cleanly on the very first run",
    optionB: "Automatically understand any professor's handwriting on the whiteboard",
    followup: "First-try compile would feel suspiciously terrifying."
  },
  {
    id: "sp-9",
    category: "superpowers",
    intensity: "chill",
    clubs: ["any", "creative"],
    optionA: "Always remember everyone's name on the very first introduction",
    optionB: "Always know the exact movie/show reference everyone else is making",
    followup: "Try remembering 3 names around you right after this round!"
  },
  {
    id: "sp-10",
    category: "superpowers",
    intensity: "spicy",
    clubs: ["any"],
    optionA: "Control the exact AC/heat temperature of every classroom you enter",
    optionB: "Guarantee a perfect parking spot or bike rack right outside the front door",
    followup: "Why are lecture halls either Antarctica or a sauna?"
  },
  {
    id: "sp-11",
    category: "superpowers",
    intensity: "chill",
    clubs: ["any", "volunteer"],
    optionA: "Instantly speak every language spoken on campus fluently",
    optionB: "Instantly play any musical instrument at an open-mic-ready level",
    followup: "Which song or phrase are you trying first?"
  },
  {
    id: "sp-12",
    category: "superpowers",
    intensity: "chaotic",
    clubs: ["any"],
    optionA: "Swap your worst class grade with your best gym score",
    optionB: "Skip every syllabus week forever with zero attendance penalty",
    followup: "Okay, syllabus week is basically a holiday anyway."
  }
];

// Remix ingredients so users can generate endless spontaneous prompts
  const REMIX_PARTS = {
  academics: {
    options: [
      "Give a surprise 5-minute presentation with slides your roommate made 10 minutes ago",
      "Take a final exam with only a dull crayon and pure optimism",
      "Sit through a 3-hour review session where the professor says 'this won't be on the test' 40 times",
      "Write a 2,000-word essay with autocorrect permanently set to pirate speak",
      "Take every quiz as a relay race across the library",
      "Accidentally bring your middle-school diary instead of your lab notebook"
    ],
    followups: [
      "Rate your survival odds from 1 to 10.",
      "Who here could actually pull this off?",
      "Tag your study buddy in spirit."
    ]
  },
  dorm: {
    options: [
      "Decorate your entire dorm solely using posters from campus club fairs",
      "Live with a mysterious roommate who only appears between midnight and 4 AM to make toast",
      "Share a mini-fridge that hums the exact pitch of an approaching microwave",
      "Do laundry only at 6:00 AM on Sundays for the rest of the semester",
      "Have a bright neon exit sign glowing directly over your pillow all year",
      "Trade your desk chair for a giant beanbag during finals week"
    ],
    followups: [
      "Dorm veteran check — would you survive?",
      "Bonus points for the weirdest dorm decor you own."
    ]
  },
  dining: {
    options: [
      "Drink your morning coffee out of a soup bowl for a whole week",
      "Trade your meal swipes for unlimited late-night waffle fries",
      "Only eat foods that can be eaten with chopsticks for 14 days",
      "Eat every campus meal standing up while pretending to check your email",
      "Never use ketchup, hot sauce, or ranch again in college",
      "Survive an entire weekend solely on vending machine trail mix and hope"
    ],
    followups: [
      "What's your emergency dorm snack right now?",
      "Defend your condiment choices!"
    ]
  },
  campus: {
    options: [
      "High-five every single person wearing school colors for a whole day",
      "Give a dramatic sports-commentary play-by-play of your club's next meeting",
      "Rename your club after the last food you ate today",
      "Wear sunglasses and carry a lanyard everywhere like an undercover campus legend",
      "Turn every meeting agenda into a PowerPoint night with zero warning",
      "Replace 'hello' with finger guns for all of orientation week"
    ],
    followups: [
      "Wait — what WOULD this club's name be?",
      "Who's brave enough to try this after orientation?"
    ]
  },
  social: {
    options: [
      "Let the person across from you pick your profile picture for a week",
      "Speak only in movie quotes during the next 15 minutes of club hangout",
      "Only reply 'real.' or 'so true.' to every story your friends tell today",
      "Start a slow clap at an awkward moment and commit all the way through",
      "Reveal your most-played guilty-pleasure song to the whole circle",
      "Swap Spotify playlists with the newest person in the room"
    ],
    followups: [
      "Zero judgment zone — mostly.",
      "Let's hear the guilty pleasure song!"
    ]
  },
  superpowers: {
    options: [
      "Instantly fold a mountain of laundry by snapping your fingers",
      "Never spill iced coffee on a white shirt ever again",
      "Always know the exact answer when a professor pauses for 7 silent seconds",
      "Auto-save every Google Doc, Figma board, and brainwave inside your head",
      "Spawn a comfy folding chair anywhere there's a long campus line",
      "Turn awkward elevator silences into instant trivia wins"
    ],
    followups: [
      "Which minor superpower would save you the most stress?",
      "Tell your neighbor your dream lazy superpower."
    ]
  }
  };

  return {
    CATEGORIES,
    CLUB_PRESETS,
    INTENSITIES,
    DEFAULT_QUESTIONS,
    REMIX_PARTS
  };
})();
