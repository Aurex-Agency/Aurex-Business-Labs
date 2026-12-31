const planId = "plan_uid6VpzUqBsdG";
export const audit = {
  planId,
  name: "Business Checkup",
  price: 299,
  path: "/business-checkup",
  checkout: `https://whop.com/checkout/${planId}/`,
};
export const checkupLabel = "$" + audit.price + " " + audit.name;
export const guarantee = {
  name: "The Worth-It Guarantee",
  page: "If your Checkup doesn't feel worth $299 to you, tell me within 7 days of getting it and I'll refund the full $299. You don't need a reason, there are no forms, and you keep the report.",
  button:
    "Not worth $299 to you? Tell me within 7 days of delivery and you get all $299 back.",
  terms:
    "Worth-It Guarantee. If you feel your Business Checkup was not worth the $299 you paid, request a refund within 7 days of delivery by replying to your delivery email. You do not need to give a reason. We will refund the full $299 to your original payment method, and you keep the report and video. One guarantee applies per business. A refund cancels the 30-day credit toward Setup, and once the credit is applied to a Setup purchase, the Checkup is no longer refundable. This guarantee applies only to the Business Checkup, not to Setup or monthly services.",
  href: "/terms#worth-it-guarantee",
} as const;
export const engine = {
  name: "Aurex Local Growth Engine",
  path: "/local-growth-engine",
  setup: 2500,
  credit: 300,
  creditDays: 30,
  intro: 1500,
  minimumDays: 90,
  monthlyLow: 2000,
  monthlyHigh: 3500,
  adManagement: 1000,
  description:
    "The Aurex Local Growth Engine connects landing pages, video sales letters, booking, customer and patient follow-up, and win-back campaigns in GoHighLevel.",
} as const;
export const dollars = (value: number) => "$" + value.toLocaleString("en-US");
export const netSetup = engine.setup - engine.credit;
export const creditTerms = `Move forward with the ${engine.name} within ${engine.creditDays} days and I’ll credit ${dollars(engine.credit)} toward the ${dollars(engine.setup)} Setup. You pay ${dollars(netSetup)} for Setup.`;
export const rateTerms = `The first ${engine.minimumDays} days cost ${dollars(engine.intro)}/month with a ${engine.minimumDays}-day minimum. From month 4, the rate is ${dollars(engine.monthlyLow)} to ${dollars(engine.monthlyHigh)}/month.`;
export const adTerms = `Paid ad management is optional and costs an additional ${dollars(engine.adManagement)}/month. It’s outside the core retainer.`;
export const notesDate = "2026-12-28";
export const notes = [
  {
    slug: "test-your-contact-form",
    category: "Sales",
    title: "What happens after someone fills out your form?",
    intro:
      "Use a phone and an email address you can check. Give your team a heads-up so a test never turns into a real appointment.",
    steps: [
      "Find the form the way a customer would. Start at your homepage, use one thumb and notice any field you can’t answer.",
      "Send a clearly labeled test. Save the time and the exact confirmation. Close the tab and check your inbox.",
      "Ask the person who received it to show you where it went. Compare the response with what the customer was promised.",
    ],
    fix: "Replace “Thanks” with a specific next step. For example, “Our front desk will call you by noon tomorrow.” Only promise what you can deliver.",
    path: audit.path,
  },
  {
    slug: "local-search-test",
    category: "Local visibility",
    title: "Can customers find you without your business name?",
    intro:
      "Ask someone near your service area to search for the work you want to sell. Stay quiet while they try it.",
    steps: [
      "Write down the exact service, town, device and date. Leave the company name out of the search.",
      "Open the listing and the website side by side. Compare hours, phone number and the places you serve.",
      "Try to request the specific service. Note where you have to guess or go back. Repeat from another nearby location before drawing conclusions.",
    ],
    fix: "Correct one mismatch where customers first see it. Then run the same search again. Results can vary by location.",
    path: engine.path,
  },
  {
    slug: "before-you-buy-more-ads",
    category: "Advertising",
    title: "Should you buy more ads if calls go unanswered?",
    intro:
      "Pull up the last five calls from a campaign. You can learn a lot from a call log before you open an ad dashboard.",
    steps: [
      "Mark each call as answered, missed or irrelevant. Keep repeat calls from the same person together.",
      "For each missed call, find the first callback. Record who made it and whether they reached the customer.",
      "Match each real inquiry to a booking, a decline or an open question. Look for the first place the trail goes cold.",
    ],
    fix: "Give one person the missed-call list and a backup for busy hours. Check another five calls before raising your budget.",
    path: engine.path,
  },
  {
    slug: "what-goes-in-an-ai-brain",
    category: "AI",
    title: "What belongs in an AI brain?",
    intro:
      "Start with one repeat question, a trusted answer and a person responsible for keeping it accurate.",
    steps: [
      "Ask your team to write the questions they answered twice this week. Pick one with a clear answer.",
      "Find the current policy. Remove private customer details and outdated copies. Write down who approves changes.",
      "Try three versions of the question, including an exception. Decide which replies staff can use and which require a manager.",
    ],
    fix: "Build a small answer sheet first. If two people give conflicting answers, settle that difference before automating it.",
    path: audit.path,
  },
];
