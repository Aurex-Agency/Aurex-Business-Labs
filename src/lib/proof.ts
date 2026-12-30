export type ProofRecord = {
  id: string;
  clientDisplayName: string;
  anonymized: boolean;
  trade: string;
  location: string;
  problem?: string;
  baseline?: string;
  workPerformed: string[];
  dateRange?: { start: string; end: string; label: string };
  results: { amount: number; currency: string; label: string }[];
  resultType: "tracked revenue" | "collected revenue";
  attributionStatus: "tracked" | "influenced" | "estimated";
  screenshots: { src: string; alt: string; caption: string }[];
  testimonialUrl?: string;
  video?: {
    title: string;
    summary: string;
    thumbnail: string;
    uploadDate: string;
    duration?: string;
    transcript?: string;
  };
  permissionToPublish: boolean;
  verificationStatus: "pending" | "verified";
  methodologyNotes: string;
  disclaimer: string;
  publishedAt?: string;
  updatedAt?: string;
};
export function publishableProof(
  record: Pick<ProofRecord, "verificationStatus" | "permissionToPublish">,
) {
  return record.verificationStatus === "verified" && record.permissionToPublish;
}
export const roofingProof: ProofRecord & { giveaway: string } = {
  id: "roofing-revenue-system",
  clientDisplayName: "roofing company",
  anonymized: true,
  trade: "Roofing",
  location: "Withheld",
  workPerformed: [
    "GoHighLevel CRM",
    "website",
    "organic search content system",
  ],
  results: [{ amount: 500000, currency: "USD", label: "$500K+" }],
  resultType: "tracked revenue",
  attributionStatus: "tracked",
  giveaway:
    "A separate $250 Facebook roof giveaway brought in 75 signups and 66 inspections in 3 days.",
  screenshots: [],
  permissionToPublish: true,
  verificationStatus: "verified",
  methodologyNotes:
    "Tracked revenue is the amount recorded in the system. It doesn’t tell us how much cash was collected or how much the marketing alone caused.",
  disclaimer:
    "These are unusual results from one roofing client. They aren’t typical or what the $299 Business Checkup delivers.",
};

// Naming permission covers this giveaway only. Keep the broader case anonymous.
export const roofGiveaway = {
  clientDisplayName: "Shurden’s Roofing",
  adSpend: 250,
  estimatedTotalCost: 8000,
  collectedRevenue: 280000,
  verificationStatus: "verified",
  permissionToPublish: true,
} as const;

// This aggregate and the roofing case have different scopes. Never sum them.
export const clientRevenue = {
  label: "$1.2M+",
  since: "May 2026",
  metric: "in client revenue generated",
  verificationStatus: "verified",
  permissionToPublish: true,
  disclaimer:
    "This is a total across clients. Individual results vary. It’s not a forecast or an outcome of the $299 Business Checkup.",
} as const;

// Permission for these specific interviews is independent of the anonymous case study.
export const clientInterviews = [
  {
    company: "Shurden’s Roofing",
    clip: "roof",
    duration: "0:29",
    quote:
      "When you’re busy and you’re running your own company and you’re out there hustling every day, you need that kind of help.",
    verificationStatus: "verified",
    permissionToPublish: true,
  },
  {
    company: "Swanky Balloon Co.",
    clip: "balloon",
    duration: "0:24",
    quote: "I can text him any time of day and I get a response.",
    verificationStatus: "verified",
    permissionToPublish: true,
  },
] as const;
