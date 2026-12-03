// The built-in scripts. Edits made on the Scripts tab are saved in the database and override these;
// "Reset to default" brings these back.

export type ScriptCategory = "call" | "objection" | "facebook" | "email" | "meeting" | "other";

export type ScriptDef = {
  key: string;
  category: ScriptCategory;
  title: string;
  short?: string; // button label on the call screen (objections)
  subject?: string; // emails and invites
  body: string; // the script; ARA for objections
  body2?: string; // ACE for objections
  note?: string; // shown beside the script where it's used
  order: number;
  custom?: boolean; // added on the Scripts tab, not built in
};

export const CATEGORY_LABELS: Record<ScriptCategory, string> = {
  call: "Calls",
  objection: "Objections",
  facebook: "Facebook",
  email: "Email",
  meeting: "Meetings",
  other: "Other",
};

export const DEFAULT_SCRIPTS: ScriptDef[] = [
  // ---------- Calls ----------
  {
    key: "call.followup",
    category: "call",
    order: 1,
    title: "Script 1 · Follow-up call",
    note: `Same as the cold call, but "full disclosure" admits you already emailed them. About 30 seconds.`,
    body: `{if:name} Hey {name}, it's Chris with Beyond Belief Web Design. Full disclosure, I emailed you {since}, so this is only half a cold call. But I'm local in Monroe, so if you hang up on me, we'll probably run into each other at Lowe's and it'll be awkward. Give me 30 seconds, and then you can decide if it's worth hanging up?
{if:!name} Hey, it's Chris with Beyond Belief Web Design. Full disclosure, I emailed you {since}, so this is only half a cold call. But I'm local in Monroe, so if you hang up on me, we'll probably run into each other at Lowe's and it'll be awkward. Give me 30 seconds, and then you can decide if it's worth hanging up?

(Wait for the yes. Almost everyone says "go ahead.")

{if:starsite} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Your reviews are great, but your site looks like every other {tradeOne} site in {county}. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:plainsiteopen} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. I pulled up your site, and it looks like every other {tradeOne} site in {county}. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:starnosite} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Your reviews are great, but right now there's no website to send all those people to. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:plainnosite} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Right now there's no website for people to find when they look you up, so they find your competitors instead. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?

[They pick a time] Perfect, see you then. I'll send you a calendar invite.

[Neither works] No problem. What does early next week look like?

[No to 30 seconds] Fair enough. Better to call back this afternoon, or first thing tomorrow?`,
  },
  {
    key: "call.cold",
    category: "call",
    order: 2,
    title: "Script 2 · Cold call",
    note: `About 30 seconds. Own the cold call, get one laugh, then about 20 seconds of pitch and two specific times. Say "full disclosure" flat, like you're admitting something. Wait for the yes before the pitch. One joke per call is plenty.`,
    body: `{if:name} Hey {name}, it's Chris with Beyond Belief Web Design. Full disclosure, this is a cold call. But I'm local in Monroe, so if you hang up on me, we'll probably run into each other at Lowe's and it'll be awkward. Give me 30 seconds, and then you can decide if it's worth hanging up?
{if:!name} Hey, it's Chris with Beyond Belief Web Design. Full disclosure, this is a cold call. But I'm local in Monroe, so if you hang up on me, we'll probably run into each other at Lowe's and it'll be awkward. Give me 30 seconds, and then you can decide if it's worth hanging up?

(Wait for the yes. Almost everyone says "go ahead.")

{if:starsite} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Your reviews are great, but your site looks like every other {tradeOne} site in {county}. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:plainsiteopen} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. I pulled up your site, and it looks like every other {tradeOne} site in {county}. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:starnosite} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Your reviews are great, but right now there's no website to send all those people to. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:plainnosite} I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Right now there's no website for people to find when they look you up, so they find your competitors instead. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's {day1} at 7 or {day2} at 7?

[They pick a time] Perfect, see you then. I'll send you a calendar invite.

[Neither works] No problem. What does early next week look like?

[No to 30 seconds] Fair enough. Better to call back this afternoon, or first thing tomorrow?`,
  },
  {
    key: "call.quick",
    category: "call",
    order: 2.5,
    title: `Neighborly version`,
    note: `The softer, drop-in-at-the-office version. Use it when the straight-talk opener doesn't fit the person you get.`,
    body: `Hey, {greeting}, it's Chris from Beyond Belief Web Design. How's it going?

(Stop and let them answer. Don't start the pitch until they do.)

Doing good, thanks. I'll be quick, I know you're probably in the middle of something.

{if:site} I'm Chris, I do websites for local businesses right here in Monroe. I was looking at your site the other day, and honestly, it makes y'all look smaller and less established than you are, especially next to the other {trade} around here. I jotted down a few ideas, and I'd love to put together a homepage concept to show you what I have in mind. No prep work on your end, and no strings attached.
{if:!site} I'm Chris, I do websites for local businesses right here in Monroe. I was looking y'all up the other day and noticed you don't have a website, so when people compare you to the other {trade} around here, they only see your competitors. I jotted down a few ideas, and I'd love to put together a homepage concept to show you what I have in mind. No prep work on your end, and no strings attached.

I can swing by with my laptop wherever you are, or we can hop on a quick call. It only takes 15 minutes. Does {day1} or {day2} work best for you?`,
  },
  {
    key: "call.frontdesk",
    category: "call",
    order: 3,
    title: "Front desk",
    body: `Hey, this is Chris with Beyond Belief Web Design. Is {owner} around?

[What's it regarding?] I'm a local web designer {monroeShort}. I've got some ideas for {newHomepage} for {business} and I'm setting up a quick call to show them. Are you the one who handles the website, or is that them?

[Owner's not in] No problem. When's usually the best time to catch them?

(Log Front desk and set the callback to the time they gave you. Ask for their name too.)`,
  },
  {
    key: "call.voicemail",
    category: "call",
    order: 4,
    title: "Voicemail",
    body: `Hey {name}, it's Chris with Beyond Belief Web Design {monroeShort}. I've got some ideas for {newHomepage} for {business}, to help you stand out against your competitors and bring in more business. Let's grab 15 minutes {day1} or {day2} so I can walk you through it. Call me back at 980-290-7034. Again, that's Chris, 980-290-7034. Talk soon.

(Under 20 seconds. Say the number slowly both times.)`,
  },
  {
    key: "call.prep",
    category: "call",
    order: 5,
    title: "Pre-meeting prep call",
    note: "For booked meetings where they haven't accepted the invite yet.",
    body: `Hey {name}, it's Chris with Beyond Belief. I was getting your homepage ready for {when} and realized I forgot to ask you two quick things that'll make it more useful.

First, what's the one service you'd want more calls for right now?

And when new customers find you today, is it mostly Google, referrals, or Facebook?

Perfect, that helps a lot. I'll work that in and talk to you {when}.

(Actually use their answers to tweak the homepage before the meeting.)`,
  },

  // ---------- Objections ----------
  {
    key: "objection.goto",
    category: "objection",
    short: "Go-to response",
    order: -2,
    title: "Go-to for any pushback",
    body: `Totally fair, and honestly, I'd probably say the same thing. I'm not asking you to buy anything today. Here's the thing though: when someone pulls you up next to {rivals}, whoever looks more legit gets the call. I want that to be you. Fifteen minutes, I'll show you a free homepage design, and if you're not obsessed with it, you never hear from me again. How's {day1} at 7 or {day2} at 7?`,
    body2: "Totally fair. When you pull up your site next to your competitors', which one would you call first? The reason I ask is that's really the test. Most people call whoever looks the most established and trustworthy, and that's exactly what I'd show you on the homepage.",
    note: `Your first answer to almost anything: not interested, already have a site, too busy, just send it. Acknowledge first, every time. If they push back a second time, tap the specific objection.`,
  },
  {
    key: "objection.brochure",
    category: "objection",
    short: "Brochure",
    order: -1.5,
    title: "Brochure, not a lead machine",
    note: `The point to keep coming back to. Ask, let them say "I don't know," then land it.`,
    body: `Quick question, and be honest: do you know how many people called you from your website last month?
(Pause. Let them answer.)
Yeah, almost nobody does. Which means it's a brochure. A nice brochure, maybe, but a brochure. The sites I build count every call, every form, every visitor, so you actually know what it's doing for you. Let me show you. How's {day1} at 7 or {day2} at 7?`,
  },
  {
    key: "objection.who-is-this",
    category: "objection",
    short: "Who is this?",
    order: -1,
    title: "Who is this?",
    body: `{if:contacted} Fair, you've never talked to me. It's Chris, web designer, local in Monroe. I sent you {sentNote} {since}. Not overseas, not selling SEO, just a guy with a few ideas for your site. Fifteen minutes. How's {day1} at 7 or {day2} at 7?
{if:!contacted} Fair, you've never heard of me. It's Chris, web designer, local in Monroe. Not overseas, not selling SEO, just a guy with a few ideas for your site. Fifteen minutes. How's {day1} at 7 or {day2} at 7?`,
    body2: "Fair question. I found {business} on Google, and I only call a handful of local businesses I think I can actually help. I'm not selling you anything over the phone. I just want 15 minutes to show you {homepage}. How's {day1} at 7 or {day2} at 7?",
    note: `Usually they just didn't catch your name. Say it slower and warmer than the first time.`,
  },
  {
    key: "objection.bad-time",
    category: "objection",
    short: "Bad time",
    order: 0,
    title: "Bad time / I'm on a job",
    body: `No worries, go get it done. When's better for a quick call back, end of the day or first thing tomorrow?`,
    body2: "Totally. Is earlier or later in the day usually better for you? I just want to catch you when you're not up on a roof or under a sink.",
    note: `Don't pitch. Get a specific time, repeat it back ("Perfect, I'll call you at 4:30"), then hit Call back (C) and set it. If they're just busy in general, use Slammed instead.`,
  },
  {
    key: "objection.calls-all-time",
    category: "objection",
    short: "Calls all day",
    order: 0.5,
    title: "We get these calls all the time / Is this a sales call?",
    body: `Oh, I believe it. I get them too, and I build websites. The difference is I'm right down the road, and if this goes sideways, you know where to find me. Fifteen minutes, no strings. How's {day1} at 7 or {day2} at 7?`,
    body2: "Totally fair. Are most of those calls trying to get you to buy a package right there on the phone? The reason I ask is that's not what this is. I just want to show you what I'd do with your homepage. No money, no commitment, and if you don't like it, we shake hands and move on. I'm local, and I like working with the people I build for directly, not through an account manager.",
    note: `Lean on being local. Offer to come by in person when they're close enough to drive to.`,
  },
  {
    key: "objection.whats-wrong",
    category: "objection",
    short: "What's wrong?",
    order: 0.7,
    title: "What's wrong with my website? / Name one thing",
    body: `{if:issues} Fair, and you should ask. Honestly, {issues}, for starters. But the bigger thing is, when someone puts you next to {rivals}, you should be the obvious pick, and right now it's a coin flip. I'll show you exactly what I mean. How's {day1} at 7 or {day2} at 7?
{if:!issues} Fair, and you should ask. Honestly, one thing that jumped out: {angle}. But the bigger thing is, when someone puts you next to {rivals}, you should be the obvious pick, and right now it's a coin flip. I'll show you exactly what I mean. How's {day1} at 7 or {day2} at 7?`,
    body2: "Totally fair. When you pull up your site next to your competitors', which one would you call first? The reason I ask is that's really the test. Most people call whoever looks the most established and trustworthy, and that's exactly what I'd show you on the homepage.",
    note: `The highlighted parts come from the Research box. Rattle off the issues quickly, then name the competitors. Save the technical explanation for the meeting.`,
  },
  {
    key: "objection.send",
    category: "objection",
    short: "Just send it",
    order: 1,
    title: "Just send it over",
    body: `I can, and I will if you want. But let's be honest, my email's going in the same pile as the guy from overseas. Fifteen minutes and you'll actually see it. How's {day1} at 7 or {day2} at 7?`,
    body2: "Totally, I'll send it. Quick question so I send the right thing: when you look at it, what would make it worth a conversation for you? More calls, looking more professional, something else? The reason I ask is most owners care about one of those a lot more than the other, and I'd rather focus the homepage on the parts that matter to you than send something generic.",
    note: `If they insist, send a couple of sites you've built, then follow up with the same two times.`,
  },
  {
    key: "objection.have-site",
    category: "objection",
    short: "Have a site",
    order: 2,
    title: "We already have a website",
    note: `Ask the question and stop. Let them say "I don't know."`,
    body: `Good, and honestly, that puts you ahead of half the guys out there. Quick question though: do you know how many calls it brought in last month?
(Pause.)
Yeah, most people don't. That's what I'd fix. Your site should be telling you who called, who filled out the form, and how many people looked. Let me show you what that looks like. How's {day1} at 7 or {day2} at 7?`,
    body2: "Got it. Is the site bringing in the kind of calls you want right now, or is it more of an online business card? The reason I ask is a lot of sites I see show up fine, but they look like every other {tradeOne} out there, so people don't have a reason to pick them. That usually comes down to the design and how the homepage is laid out. If yours is already doing that, I'll tell you.",
  },
  {
    key: "objection.have-guy",
    category: "objection",
    short: "Have a guy",
    order: 2.5,
    title: "We already have a guy",
    note: `Never knock their guy. A second opinion and a free look is the whole ask.`,
    body: `Keep him, seriously. I'm not here to get anybody fired. Think of it as a second opinion that costs you nothing. If what I show you isn't better, you got a free look and a story about the web guy you almost hung up on. How's {day1} at 7 or {day2} at 7?`,
  },
  {
    key: "objection.referrals",
    category: "objection",
    short: "Don't need one",
    order: 3,
    title: "We don't need a website / It's all word of mouth",
    body: `Honestly, if word of mouth keeps you busy, you're doing it right. Here's the funny thing though: when a neighbor recommends you, the person they tell still Googles you first. If they don't find much, they call the next guy, and you never even know it happened. Let me show you what I mean. How's {day1} at 7 or {day2} at 7?`,
    body2: "Love that. When someone gets your name from a friend, what do you think they do before they call? Google you, check Facebook? The reason I ask is that's usually where the website either seals it or makes them second-guess, and that's a lot of what I'd build the homepage around.",
  },
  {
    key: "objection.busy",
    category: "objection",
    short: "Slammed",
    order: 4,
    title: "Slammed right now",
    body: `I figured. You sound busy, which is a good sign. That's why I'm asking for 15 minutes first thing in the morning, before you're out on a job. How's {day1} at 7 or {day2} at 7?`,
    body2: "Is it busy right now because of the season, or is that pretty much year-round for you? I only ask because if you've got a slower stretch coming, that's usually the best time to get a new site live so it's already working when things pick back up.",
  },
  {
    key: "objection.plenty-of-work",
    category: "objection",
    short: "Plenty of work",
    order: 4.5,
    title: "We're already busy / We have plenty of customers",
    body: `That's a great problem to have, and honestly, congrats. Here's the thing though: busy now doesn't always mean busy in February. A good site keeps the phone ringing when word of mouth slows down. Let me show you. How's {day1} at 7 or {day2} at 7?`,
    body2: "Totally fair. If you could fill next month with one kind of job, what would it be? The reason I ask is most busy owners I talk to don't need more calls, they need better ones, and the homepage can lead with exactly that service so the right customers pick you.",
    note: `Don't argue that they need more work. Make it about keeping the phone ringing when things slow down.`,
  },
  {
    key: "objection.cost",
    category: "objection",
    short: "What's it cost?",
    order: 5,
    title: "What's it cost / no budget",
    body: `Fair question, and I'm not going to be weird about it. There's no upfront cost, and plans start at $149 a month. But honestly, the number matters a lot less than what you'd get for it, and that's what I want to show you. We'll go over all of it on the call. How's {day1} at 7 or {day2} at 7?`,
    body2: "Totally fair. Roughly what are you paying for the current site right now, between hosting and whoever updates it? The reason I ask is a lot of owners are already paying something every month and not getting much back for it, so sometimes it's less about new budget and more about where that money's going.",
    note: `Give the starting number straight, then go right back to the time.`,
  },
  {
    key: "objection.not-interested",
    category: "objection",
    short: "Not interested",
    order: 6,
    title: "Not interested",
    body: `That's fair. Nobody wakes up interested in a website. My wife isn't either, and she's married to me. What people are interested in is the phone ringing. Let me show you a free homepage design, and if it doesn't make sense, we shake hands and I'm gone. How's {day1} at 7 or {day2} at 7?`,
    body2: "Fair enough. Is that more \"not interested in a new website, period,\" or more \"not right now\"? I only ask because those are pretty different. If it's just not a priority, I'll leave you alone. If it's timing, I'll check back when it makes more sense.",
  },

  {
    key: "objection.different",
    category: "objection",
    short: "Why you?",
    order: 7,
    title: "Why you? / Everyone does websites",
    body: "Got it, fair question, there are a lot of options. The short version is every site is designed from scratch around your brand, and I handle everything after launch, so you never have to touch it. That's a lot easier to show you than tell you. How's {day1} at 7 or {day2} at 7?",
    body2: "Totally fair. Have you worked with a web company before? The reason I ask is most owners I talk to got burned somewhere along the way: a big bill up front, a template site, or someone who won't hand over the keys. If I know what went wrong last time, I can tell you straight whether I'm actually any different.",
    note: "Don't list everything here. Hand-coding, no upfront bill, owning everything, one company per county: that's all for the meeting.",
  },

  {
    key: "objection.ai",
    category: "objection",
    short: "Why AI?",
    order: 8,
    title: "Why does AI matter? / My customers just call me",
    body: "Got it, makes sense. More and more people are asking ChatGPT or Gemini for a {tradeOne} near them, and those tools pull from your website. This wouldn't be about chasing AI today. It's really just showing you the homepage, and I'll walk you through how it's set up for that when we meet. How's {day1} at 7 or {day2} at 7?",
    body2: "Have you ever asked ChatGPT for a {tradeOne} in {town}? The reason I ask is it's a quick way to see if you show up. If you're not in that answer, it's usually because your site and Google listing aren't giving it enough to go on, and that part's very fixable.",
    note: "One sentence about AI, then back to the meeting. The how (hand-coded, fast, clear service and town pages, Google listing, reviews) is for the meeting. Say \"more and more people,\" never \"more than Google.\"",
  },
  {
    key: "objection.no-video",
    category: "objection",
    short: "No video call",
    order: 9,
    title: "Can we just do a phone call? / I don't do video",
    body: "Totally fine, you don't need to be on camera at all. It's just a link that opens right on your phone, nothing to download. Or since I'm {monroe}, I can bring my laptop by and show you in person, wherever you're going to be. How's {day1} at 7 or {day2} at 7?",
    body2: "No problem. Would it be easier to look at it on your phone or a computer? I only ask because the homepage is something you really have to see, so I'd rather set it up however's easiest for you.",
    note: "Offer in person when they're close enough to drive to. Otherwise send a Google Meet link and say \"no download, no camera needed.\" If they still push back: \"I'll just call you at that time and text you the link while we're talking.\"",
  },

  {
    key: "objection.google-listing",
    category: "objection",
    short: "Google Maps",
    order: 10,
    title: "We get calls from Google Maps / Google listing",
    body: `{if:rating} That's great, the map listing is where a lot of local calls come from, and your website plays a big part in how that listing ranks. This wouldn't be about changing anything today. It's really just showing you the homepage and how it backs up your listing. How's {day1} at 7 or {day2} at 7?
{if:!rating} Got it. When I looked, I couldn't find a Google listing for you, so that's worth a look too. This wouldn't be about changing anything today. It's really just showing you the homepage and where your listing fits in. How's {day1} at 7 or {day2} at 7?`,
    body2: "When someone searches \"{tradeOne} near me\" around {town}, do you know where you land in that top three on the map? The reason I ask is most of the calls go to those three spots, and it usually comes down to a complete profile, steady reviews, and a website that backs it up. If you're already up there, I'll tell you.",
    note: "Check their Google listing before the call. Their rating and review count are on the left. Before the meeting, search their trade and town on Google Maps and screenshot where they land.",
  },

  // ---------- Facebook ----------
  // Connor's Who > Why > What, kept short for Messenger.
  {
    key: "facebook.first",
    category: "facebook",
    order: 1,
    title: "First message",
    note: "Same pitch as the cold call: who, why, what, then two specific mornings. Use \"Hey!\" instead of \"Hey man\" if a woman runs the page. No links in the first message.",
    body: `{if:!contacted} Hey man, {greeting}! I'm Chris, a web designer {where}. Not an overseas agency or one of those AI website things, just a local guy.
{if:contacted} Hey man, I sent you {sentNote} {since} but figured it might have gotten buried.

Quick reason I'm reaching out: when people compare three or four {trade} online, they almost always call the one that looks the most trustworthy. That's what I build.

{if:site} I pulled up your site next to {rivals}, and I've got a few ideas to make {businessShort} the obvious pick.
{if:!site} I noticed you don't have a website yet, so when people compare you against {rivals}, those calls are going to them.

Let's grab 15 minutes so I can show you what that could look like. Does {day1Name} or {day2Name} morning work best? I can swing by with my laptop too if that's easier.`,
  },
  {
    key: "facebook.followup",
    category: "facebook",
    order: 2,
    title: "Follow-up",
    note: "For prospects with no email. Goes out the day after your call attempt, in the same Messenger conversation.",
    body: "Hey, just bumping this in case it got buried. Let's grab 15 minutes so I can show you what I'd do for {businessShort}. Does {day1Name} or {day2Name} morning work best?",
  },

  // ---------- Email ----------
  // First email and Follow-up 1 use the cold call pitch (who, why, what, two mornings). Follow-ups 2 and 3
  // are still Connor Murray's short ones, in the same thread.
  {
    key: "email.first",
    category: "email",
    order: 1,
    title: "First email",
    subject: "{if:name} {name} // Chris | Intro\n{if:!name} {business} | Standing out online",
    note: "Same pitch as the cold call, in writing: who, why, what, then two specific mornings. Always \"I\", never \"we\": they're working with you, not an agency. The research fills in their issues and competitors. Also the next touch for anyone you've only messaged on Facebook. Tomorrow they're on your call list.",
    body: `{if:name} Good morning {name},
{if:!name} Good morning,

{if:!contacted} I'm Chris, a web designer {monroe}.
{if:contacted} I'm Chris, a web designer {monroe}. I also sent you {sentNote} {since}, in case that got buried.

Quick reason I'm reaching out: when people compare three or four {trade} online, they almost always call the one that looks the most trustworthy. That's what I build.

{if:issues} I pulled up {businessShort} next to {rivals}, and a few things are holding your site back, like {issues}.
{if:plainsite} I pulled up {businessShort} next to {rivals}, and I've got a few ideas to make you the obvious pick.
{if:!site} I noticed {businessShort} doesn't have a website yet, so when people compare you against {rivals}, those calls are going to them.

Let's grab 15 minutes so I can show you {homepage}. Does {day1Name} or {day2Name} morning work best for you? I can come by in person too, since I'm local.

Thanks,
{sig}

P.S. If this isn't a fit, just reply and let me know and I won't reach out again.`,
  },
  {
    key: "email.f1",
    category: "email",
    order: 2,
    title: "Follow-up 1 · The competition",
    note: "The day after your first call attempt, in the same thread. Names their competitors and asks for two specific mornings again.",
    body: `{if:name} Hi {name},
{if:!name} Hi,

Quick follow-up. When someone in {town} searches for a {tradeOne}, you're up against {rivals}. Whoever looks the most established usually gets the call.

Looking like that one is exactly what I build. It's just me, so you'd be working directly with the person designing your site, and I handle every edit and update after launch so you never have to touch it.

Let's grab 15 minutes and I'll show you {homepage}. Does {day1Name} or {day2Name} morning work best?

Thanks,
{sig}`,
  },
  {
    key: "email.f2",
    category: "email",
    order: 3,
    title: "Follow-up 2 · Direct request",
    note: "The day after your second call attempt, in the same thread. Short on purpose: no new pitch, just the two mornings again.",
    body: `{if:name} Hi {name},
{if:!name} Hi,

Bumping this up for you. Let's grab 15 minutes so I can show you what I'd do for {businessShort}. Does {day1Name} or {day2Name} morning work best?

Thanks,
{sig}`,
  },
  {
    key: "email.f3",
    category: "email",
    order: 4,
    title: "Follow-up 3 · Close the loop",
    note: "The day after your third call attempt, in the same thread. Last email: two mornings or a set month to circle back. No guilt, no fake deadline.",
    body: `{if:name} Hi {name},
{if:!name} Hi,

I'm planning the next couple of weeks and wanted to close the loop. Let's either grab 15 minutes {day1Name} or {day2Name}, or I'll circle back in {laterMonth}. Which works better for you?

Thanks,
{sig}`,
  },

  // ---------- Reference ----------
  {
    key: "other.playbook",
    category: "other",
    order: 1,
    title: "Outreach playbook",
    note: "How every channel works. Read before editing the scripts.",
    body: `THE GOAL
Every call, email, and Facebook message asks for one thing: "Why don't we hop on a call, and let me show you a homepage redesign: what that could look like for your business, how it could bring you more business, and how it helps you stand out against your competitors?" Never say it's already built. Build it after they say yes, before the meeting.

LEAD WITH DESIGN, NOT RANKINGS
Everyone pitches "more calls from Google." Most agency sites rank with stuffed keywords and templates, and they still don't make anyone want to call. You sell the opposite: a design that makes them the most trusted name in their area, and a site they never have to deal with. Rankings are a side effect, never the hook.

WHAT MAKES YOU DIFFERENT (lead with the first two, then use one or two more, never the whole list)
Design that stands out: built from scratch around their brand, so even the smallest shop looks like the most trusted, reputable choice next to bigger competitors.
Hands-off: you handle the build, edits, and upkeep. The site runs 24/7, and they change anything anytime by just contacting you.
No big upfront bill: one monthly plan, where most agencies charge thousands up front.
You own everything: domain, site, and accounts. No platform lock-in, nothing held hostage.
Hand-coded by you, never Wix or Squarespace bloat: it's what you've specialized in for over 10 years, and a fast, clean site ranks better on Google and in AI search as a byproduct. Touch it lightly, never in an opener.
One company per industry per county: you never build for their competition.
No-risk meeting: you're not asking them to buy or sign up, just 15 minutes to see the homepage. No money, no commitment. If they don't like it, shake hands and move on.
Local, in person if they want: most of these calls come from out of state or overseas. You live in Monroe and can bring your laptop to their shop or job site.
A personal partnership: they deal with you directly, not an account manager or an overseas team.
They know the site needs work but don't have the time: that's the point, you handle all of it.
They see the homepage before committing to anything.

THE FRAMEWORK: OWN THE COLD CALL (about 30 seconds)
"Hey Mike, it's Chris with Beyond Belief Web Design. Full disclosure, this is a cold call. But I'm local in Monroe, so if you hang up on me, we'll probably run into each other at Lowe's and it'll be awkward. Give me 30 seconds, and then you can decide if it's worth hanging up?" Wait for the yes.
"I've been building websites for over 10 years, since long before anyone's cousin discovered ChatGPT. Your reviews are great, but your site looks like every other plumbing company site in Union County. I'd like to mock up a homepage concept that makes you the obvious pick and walk you through it. Fifteen minutes. How's Thursday at 7 or Friday at 7?"
Follow-ups: "Full disclosure, I emailed you last week, so this is only half a cold call."
Say "full disclosure" flat, like you're admitting something. One joke per call is plenty. Price only if they ask: no upfront cost, plans start at $149 a month, then right back to the time.

REBUTTALS: ARA, ACKNOWLEDGE FIRST
Acknowledge what they said, in their words, before anything else. Reassert one point. Advance back to the time. The core point to keep coming back to: most owners have no idea how many people visit their site or call from it. That's a brochure, not a lead machine. The sites you build track every call, form and visitor.
Then stop talking. Whatever they say next is an objection: use the board.
Never hand them an easy no. The one permission ask is the "Give me 30 seconds" joke on calls, which is an easy yes. No "Is this a bad time", "Would you be open" or "Do you have a minute". The close always names two specific times, on calls, emails and Facebook.

THE ABAB CADENCE
Every prospect alternates writing and calling, one business day apart:
Day 1 first email, day 2 call, day 3 follow-up 1, day 4 call, day 5 follow-up 2, day 6 call, day 7 follow-up 3. Then stop.
After an email, you call before anything else goes out. The Today page won't show the next email until you've tried calling.
Only messaged on Facebook so far? Email them next, then call.
No email on file: Facebook takes the email slots (first message, one follow-up). No email or Facebook: calls only.
Mornings: send the follow-ups and today's new prospects. Afternoons (or whenever you have an hour): work the call list.
Two lists, A and B, happen on their own: whoever you emailed yesterday is today's call list, and whoever you called yesterday gets today's email.
No reply after the round: they rest about 5 weeks, then come back for a new round automatically.
Stop the moment they reply or book. Honor every opt-out.

CHEAT SHEET
Relevance beats trivia: their trade, their town, their site. Skip "saw your post" openers.
Never claim results, clients, or work you can't back up.
Email: plain text, no images, no links in the first email, steady volume.
Facebook: no links in the first message.
Metrics: replies, positive replies, meetings set, meetings held. Opens are noisy, ignore them. Change one thing at a time.
After a yes: reply fast, build the homepage, and send an invite with an agenda.`,
  },

  // ---------- Meetings ----------
  {
    key: "meeting.invite",
    category: "meeting",
    order: 1,
    title: "Calendar invite",
    subject: "Beyond Belief + {business} | Your new homepage",
    body: `{if:name} Hey {name}, looking forward to it. Here's what we'll cover:
{if:!name} Hey, looking forward to it. Here's what we'll cover:

1. A walkthrough of {newHomepage} for {business}
{if:site} 2. How it helps you stand out in {area} and bring in more calls and quote requests
{if:!site} 2. What a site built around your brand would do for your calls
3. Next steps, once you've seen it

Chris Nervegna
Beyond Belief Web Design
(980) 290-7034`,
  },
];

export type Library = {
  byKey: Map<string, ScriptDef>;
  list: (category: ScriptCategory) => ScriptDef[];
  get: (key: string) => ScriptDef;
};

/** Built-ins, with saved edits on top, plus any custom scripts. */
export function makeLibrary(saved: ScriptDef[] = []): Library {
  const byKey = new Map<string, ScriptDef>();
  for (const s of DEFAULT_SCRIPTS) byKey.set(s.key, s);
  // Saved edits to built-in scripts that no longer exist are ignored; custom scripts always show.
  for (const s of saved) if (s.custom || byKey.has(s.key)) byKey.set(s.key, { ...(byKey.get(s.key) ?? {}), ...s });
  return {
    byKey,
    list: (category) =>
      [...byKey.values()]
        .filter((s) => s.category === category)
        .sort((a, b) => Number(!!a.custom) - Number(!!b.custom) || a.order - b.order || a.title.localeCompare(b.title)),
    get: (key) => byKey.get(key) ?? DEFAULT_SCRIPTS.find((s) => s.key === key)!,
  };
}

export const DEFAULT_LIBRARY = makeLibrary();
