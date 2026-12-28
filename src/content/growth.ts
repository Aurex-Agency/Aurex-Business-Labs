export const journeys = [
  {
    id: "roofing",
    label: "Roofing",
    title: "A homeowner needs a repair.",
    steps: [
      [
        "First visit",
        "A repair page and short video explain what happens during an inspection. The homeowner requests a time.",
      ],
      [
        "Office handoff",
        "The coordinator sees the original request and calls to confirm access. The scheduled visit replaces the reminder to book.",
      ],
      [
        "Decision",
        "The homeowner asks about a line on the estimate. The follow-up pauses and the question goes back to the estimator.",
      ],
      [
        "After the job",
        "A check-in flags a concern about the cleanup. The office gets a task to resolve it before the next routine message.",
      ],
    ],
  },
  {
    id: "dental",
    label: "Dental",
    title: "A new patient has to reschedule.",
    steps: [
      [
        "First visit",
        "A new-patient page explains the first appointment. A short video introduces the practice and shows how to request a visit.",
      ],
      [
        "Schedule change",
        "The patient asks to move Tuesday’s visit. The front desk gets the request with the original appointment attached.",
      ],
      [
        "Confirmation",
        "Once the new time is confirmed, the old reminder stops. The patient receives the new time and arrival instructions.",
      ],
      [
        "Patient follow-up",
        "The practice sends its approved check-in. Questions go to staff. A future recall reminder stops when the patient books.",
      ],
    ],
  },
  {
    id: "hvac",
    label: "HVAC",
    title: "A past customer is due for service.",
    steps: [
      [
        "Win-back",
        "A seasonal tune-up campaign reaches past customers who agreed to reminders and don’t already have an appointment.",
      ],
      [
        "Service choice",
        "A landing page explains what the visit covers. The customer chooses a time and asks about a second unit.",
      ],
      [
        "Dispatch",
        "The office sees the question, allows time for both units and confirms the visit. The seasonal campaign stops.",
      ],
      [
        "Next season",
        "The completed visit updates the service history. The next reminder uses the new visit date so the customer won’t get a duplicate.",
      ],
    ],
  },
];

export const stages = [
  {
    title: "Give people a reason to book.",
    scope: "Landing pages and video sales letters",
    example:
      "If I’m trying to fix a leak, I shouldn’t have to read about full roof replacements to find out whether you do repairs.",
    build:
      "I build a page around the service someone came for. A short video sales letter (VSL) explains who it’s for, what the first visit looks like and how to take the next step. A form or booking link carries that choice into the customer record.",
    handoff:
      "The office sees the service, the page that led to the inquiry and the customer’s question. The first conversation can start with the answer.",
    measure:
      "Of the people who visited that page, how many requested the right service and how many booked?",
  },
  {
    title: "Ask for the details once.",
    scope: "Intake and team assignments",
    example:
      "If I text a photo and then call, I’m expecting you to know which problem I’m calling about.",
    build:
      "I use GoHighLevel to bring form entries, calls and texts into a shared history. I set rules for routing inquiries by service or location, assigning an owner and alerting a backup when a request sits unanswered.",
    handoff:
      "A missed call can trigger a text, but the task stays open until someone handles it. A customer who replies gets a person who can read the earlier exchange.",
    measure:
      "Which requests still have no owner? How often does a customer repeat information your office already has?",
  },
  {
    title: "Keep the calendar honest.",
    scope: "Booking, reminders and rescheduling",
    example:
      "If I move my appointment to Friday, a reminder for Tuesday makes me wonder whether anyone saw the change.",
    build:
      "I connect booking, confirmation, preparation instructions and reminders to the appointment status. A changed time replaces the old reminders. A missed visit starts a rescheduling invitation for an eligible customer.",
    handoff:
      "If the new time doesn’t work or someone needs special arrangements, staff get the request and the current booking together.",
    measure:
      "Compare bookings with visits kept, rescheduled and missed. Check whether a rebooking actually ended the reminder sequence.",
  },
  {
    title: "Give every open decision an owner.",
    scope: "Estimates and customer questions",
    example:
      "I may be ready to say yes as soon as somebody explains one line of the estimate.",
    build:
      "I separate estimates waiting on a customer from questions waiting on your team. A reminder can bring an open estimate back to the customer. A reply pauses the routine messages and assigns the question. Acceptance or a decline ends the sequence.",
    handoff:
      "The estimator can explain the line item, revise the scope or agree on a better time to reconnect. Your office can see the promise and who made it.",
    measure:
      "How many estimates are waiting on your team? Which follow-ups led to an answer, a revision or a booked job?",
  },
  {
    title: "Take care of people after the visit.",
    scope: "Customer service and patient follow-up",
    example:
      "If I’ve just told you something went wrong, the next thing I want is a person who can help.",
    build:
      "I set up appointment and service updates, completion messages and check-ins around the way your team works. For a practice, that might mean an office-approved post-visit message and a way to reach the front desk.",
    handoff:
      "An unresolved concern pauses routine outreach and goes to a named team member. Staff handle sensitive questions, decide what to do and close the issue when it’s resolved.",
    measure:
      "Which concerns are still open, how long have they been waiting and who owes the customer an update?",
  },
  {
    title: "Know when to invite someone back.",
    scope: "Recall and win-back campaigns",
    example:
      "A reminder for a service I just booked tells me you’re working from an old list.",
    build:
      "I separate customers due for routine service from people who stopped coming back. Each group gets a relevant reason to return. The campaign checks contact preferences, recent activity, future bookings and unresolved issues before sending.",
    handoff:
      "Bookings and opt-outs stop the campaign. A reply goes to someone who can see the last visit and help the customer decide what comes next.",
    measure:
      "Count returning customers who completed a visit. Keep repeat business separate from first-time sales and count each job once.",
  },
];
