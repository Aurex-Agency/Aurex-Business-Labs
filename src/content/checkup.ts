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
    "I repeat the story. The caller confirms the location and asks which room was affected.",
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
export const actions = [
  [
    "Today",
    "Office lead",
    "Protect the 3 PM promise",
    "Pull every open callback. Give each a name and due time. Send an update even if the schedule is still open.",
    "At close, match due tasks to outbound messages. Review every missed deadline.",
  ],
  [
    "This week",
    "Dispatcher",
    "Cover the inbox",
    "Assign primary and backup coverage. Add a 10-minute alert. Keep the text thread and callback on one record.",
    "Review 10 consecutive staffed inquiries. Compare reply times and count repeated questions.",
  ],
  [
    "By day 30",
    "Owner",
    "Test the booking step",
    "Use the two-window script when possible. Label outcomes as offered, booked, declined or waiting.",
    "Compare bookings per qualified inquiry with the prior 30 days. Note differences in lead sources or storm activity.",
  ],
];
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
export const campaigns = [
  [
    "Search ad",
    "“Kitchen leak? Check inspection times.”",
    "People searching for local leak repair during staffed hours.",
    "Use a repair page with actual service areas and a call button. Match the ad to the dispatcher’s first question.",
    "Tag repair calls. Divide spend by completed qualified inspections. Pause if calls go unassigned.",
  ],
  [
    "Facebook ad",
    "“What does that ceiling stain mean?”",
    "Homeowners within the crew’s service area.",
    "Pair a permission-cleared photo of a stain with a short checklist of what to tell the office. Invite a message about an inspection.",
    "Track unique threads through attended inspections. Pause if the team misses promised updates.",
  ],
  [
    "Estimate follow-up",
    "“Still weighing your repair options?”",
    "Customers with open estimates who agreed to follow-up. Exclude closed jobs and opt-outs.",
    "Explain the estimate in plain language. Ask which part needs clarification. Route replies to the estimator.",
    "Track replies, revised proposals and signed jobs separately. Stop when someone answers or declines.",
  ],
];
