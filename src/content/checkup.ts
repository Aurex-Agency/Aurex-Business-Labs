// Fictional example, separate from verified client evidence.
export const log = [
  [
    "Tue 9:12 AM",
    "Call",
    "No answer. Greeting names Cedar Bend Roofing. I leave my number and a message about a kitchen leak.",
  ],
  [
    "9:14 AM",
    "Text",
    "I ask if someone can look at the leak in my neighborhood this week.",
  ],
  [
    "9:16 AM",
    "Auto-text",
    "“Thanks for reaching out.” No contact name or reply window.",
  ],
  [
    "11:42 AM",
    "Text",
    "Mia introduces herself, confirms coverage and asks if it’s still leaking. I say it stopped.",
  ],
  [
    "11:49 AM",
    "Callback",
    "I repeat the story. The caller confirms the location and room. I ask if I’ll see photos. The caller says the inspector takes them but can’t say when I’ll receive them.",
  ],
  [
    "11:55 AM",
    "Call ends",
    "Someone will confirm availability by 3 PM. No name or appointment options.",
  ],
  [
    "3:00 PM",
    "Checkpoint",
    "No update by the promised time. I leave the conversation open.",
  ],
  [
    "Wed 9:12 AM",
    "Follow-up",
    "I text again. At 9:26 Mia offers two inspection windows. I end the test before booking.",
  ],
];
export const grades = [
  [
    "Phone pickup",
    "C",
    "01 · I reached a named greeting during business hours.",
    "I know I called the right place but have to decide whether to wait.",
    "Route unanswered calls to a backup. State a realistic callback window in the greeting.",
    "Call again during staffed hours. Log who answers or what deadline the greeting gives.",
  ],
  [
    "Text acknowledgment",
    "B",
    "02–03 · A receipt came back in two minutes without a timeline.",
    "I know the message arrived. I still wonder when a person will see it.",
    "Name the company and give a staffed response window. Set a different expectation after hours.",
    "Test once during and once outside business hours. Compare both windows with the roster.",
  ],
  [
    "Human response time",
    "D",
    "02–04 · 148 minutes from my text to Mia’s answer, excluding the auto-reply.",
    "I could call several other roofers in that gap. One test can’t establish your usual response time.",
    "Assign the inbox to one dispatcher per shift. Alert a backup after 10 minutes without a human reply.",
    "Compare median and slowest first human reply times for the next 10 staffed inquiries. Start at the inbound message.",
  ],
  [
    "Understanding the job",
    "A",
    "04–05 · Mia checks coverage and whether water is still coming in. The caller confirms the affected room.",
    "I know you serve my area and understand what’s happening.",
    "Keep those questions and save the answers for the next person.",
    "Review five inquiry notes for service area, room and active leak status.",
  ],
  [
    "Call and text handoff",
    "C",
    "04–05 · The phone conversation starts over seven minutes after the texts.",
    "Repeating myself makes me wonder if I’m dealing with two offices.",
    "Match calls and texts by number in one contact record.",
    "Have a colleague summarize a test inquiry from the notes before calling back.",
  ],
  [
    "Path to booking",
    "C",
    "06, 08 · I only see two inspection options after asking again on Wednesday.",
    "I can’t plan my week without a window.",
    "Offer two real windows or name who will check availability and when.",
    "Divide conversations ending with options or a named next step by all qualified conversations.",
  ],
  [
    "Follow-through",
    "F",
    "06–08 · I restart the conversation 18 hours and 12 minutes after the missed deadline.",
    "The customer is doing the follow-up. This is my first priority.",
    "Assign a task with a reminder 15 minutes before each promised update.",
    "For a week divide updates sent on time by promises due. Count a late reply as late even if the job books.",
  ],
].map(([title, grade, evidence, impact, fix, verify]) => ({
  title,
  grade,
  evidence,
  impact,
  fix,
  verify,
}));
export const scripts = [
  [
    "First reply",
    "Hi, this is Mia at Cedar Bend Roofing. I saw your note about the kitchen leak. Is water still coming in, and which neighborhood are you in?",
  ],
  [
    "Before a deadline",
    "I’m still checking the crew schedule. I promised you an answer by 3, so I wanted to update you now. I’ll call by 4 with the next available times.",
  ],
  [
    "Offer a choice",
    "We have Tuesday morning or Wednesday afternoon open for an inspection. Would either work for you? I can confirm the window by text.",
  ],
];

export const chapters = [
  ["summary", "Overview"],
  ["market", "Local competition"],
  ["brand", "Brand & reviews"],
  ["ads", "Ads & landing page"],
  ["sales", "Sales numbers"],
  ["log", "Call & text log"],
  ["grades", "Seven grades"],
  ["campaigns", "Campaigns"],
  ["plan", "30-day plan"],
] as const;

export const comparison = [
  [
    "Local search",
    "General roofing page. The repair link is in the footer.",
    "Dedicated leak page with towns served and repair examples.",
    "Lists neighborhoods and the next inspection days.",
  ],
  [
    "Reason to call",
    "Finished roof photos and a quote button.",
    "Explains when a small repair can make sense.",
    "Offers a choice of visit windows before a callback.",
  ],
  [
    "Trust",
    "Reviews mention clear explanations. The feed shows mostly completed jobs.",
    "Pinned repair video shows the inspector explaining a choice.",
    "Shows who will arrive and what the homeowner receives.",
  ],
  [
    "First click",
    "The ad opens the homepage. The homeowner has to find repairs again.",
    "A repair ad opens a repair form. No example of the report.",
    "Booking is clear. No explanation of how repair options are weighed.",
  ],
];

export const campaigns = [
  {
    channel: "Facebook video",
    title: "Two houses. Same stain.",
    reason:
      "Start here. Cedar Bend already has a story customers remember. This uses the crew’s own judgment to answer a question the finished-roof posts leave open. Try it with the existing audience before paying for reach.",
    audience:
      "Local homeowners weighing a repair against a replacement. Start with one neighborhood the crew can serve this week.",
    hook: "Both calls started with a brown spot on the ceiling. Here’s why we recommended different work.",
    steps: [
      "Open on two anonymized inspection photos, labeled Home A and Home B. Use only jobs with permission. Show what the inspector found beyond the visible stain.",
      "Have the estimator explain the repair in one case, the wider damage in the other and what evidence would change the advice. Never diagnose from the stain alone.",
      "End on the marked-up photo the owner gets to keep. Pin the video. Link to the inspection page and invite viewers to request a visit.",
    ],
    destination:
      "Show the same two examples above the form. Use “Request a photo inspection” only once the team can deliver one. Carry the campaign name into the office notes.",
    measure:
      "Compare a finished-roof opening against the two-house opening with the same offer, audience and page. Count completed inspections per unique inquiry and the signed jobs that follow.",
    decision:
      "If people watch but don’t inquire, check whether the inspection and next step are clear. If inquiries go unanswered, fix coverage before promoting the post.",
  },
  {
    channel: "Local search ad",
    title: "Can someone check this leak?",
    reason:
      "Run second. This meets a homeowner with an immediate problem. It will waste a click if the office cannot give a realistic inspection window.",
    audience:
      "Searchers in staffed service areas looking for a roof leak inspection or roof repair. Separate replacement queries. Review unrelated searches for jobs, supplies and DIY instructions.",
    hook: "Roof leak in Cedar Bend? See what we check, how we document it and when you can speak to the office.",
    steps: [
      "Group leak repair searches separately. Match the town in the ad to a real coverage area. Check hours and crew capacity before switching on spend.",
      "Show the actual inspection process, sample output and next available contact window. Keep the call button visible on a phone.",
      "Give the dispatcher the ad wording. Tag the first call and any later text as one inquiry. Record whether the request was in area and a service the crew offers.",
    ],
    destination:
      "Send clicks directly to the leak page. Test the phone link, the form confirmation and the after-hours reply from a mobile device before launch.",
    measure:
      "Compare cost per completed inspection and cost per signed job with other paid repair traffic. Use the same date range and allow open estimates time to resolve.",
    decision:
      "If valid requests fall outside the service area, tighten geography. If suitable callers leave without a next step, review the call notes before changing the ad.",
  },
  {
    channel: "Estimate follow-up",
    title: "What’s still unclear?",
    reason:
      "Use third, once the estimator has a clean list of outstanding decisions. This tests whether customers need help understanding the scope of work.",
    audience:
      "Homeowners who received an estimate, agreed to follow-up and have an open decision. Remove completed, declined and opted-out contacts. Assign each estimate to one person.",
    hook: "Hi, it’s Mia at Cedar Bend Roofing. Would it help if I walked you through the photos or explained a line on the estimate?",
    steps: [
      "Check the estimator’s notes first. If the customer already asked a question, answer it directly instead of sending a template.",
      "Use the customer’s agreed channel. Offer a brief explanation of the repair scope, exclusions or next step. Never attach someone else’s inspection photos.",
      "Route replies to the estimator. Stop automated outreach on a response, a decision or an opt-out. Record what was unclear in the estimate.",
    ],
    destination:
      "Use the existing estimate thread. Give the homeowner a way to ask one question without booking another site visit. Confirm the next step in writing.",
    measure:
      "Track replies, clarified estimates, declines, pending decisions and signed work separately. Compare similar open estimates by job type and age.",
    decision:
      "If the same question recurs, rewrite that part of the original estimate. If replies rise without more informed decisions, inspect the answers before sending more messages.",
  },
];

export const actions = [
  [
    "Today",
    "Office lead",
    "Protect the next promise",
    "List open callbacks, assign each to one person and set a reminder 15 minutes before it’s due. Keep call and text notes together.",
    "At close, match each due time to a sent update. Review every late one, even if the job booked.",
  ],
  [
    "Days 2–7",
    "Owner + estimator",
    "Agree on the photo handoff",
    "Choose who marks up the inspection photos, when the homeowner gets them and how the office describes that step. Practice the wording with a test inquiry.",
    "Compare what the dispatcher promised with what the estimator can send. Resolve differences before changing the ad.",
  ],
  [
    "Week 2",
    "Marketing lead",
    "Make the repair decision visible",
    "Review ten posts against ten reviews. Select two cleared jobs, film the repair comparison and build the matching page. Check both contact routes.",
    "Have a colleague find the service area, inspection deliverable and next step on a phone without help.",
  ],
  [
    "Week 3",
    "Owner",
    "Launch the first idea",
    "Pin the two-house video. Label each inquiry by source and reason for calling. Check the inbox and crew calendar before considering paid distribution.",
    "Review actual inspection attendance alongside missed updates. Keep the paid test on hold if the office is behind.",
  ],
  [
    "Day 30",
    "Owner + office lead",
    "Decide what earns another month",
    "Reconcile leads, visits, estimates and signed jobs. Separate repair from replacement and note storms or changes in crew availability.",
    "Compare equal follow-up windows. Keep collecting evidence if too few decisions have closed. Assign one next test and a review date.",
  ],
];
