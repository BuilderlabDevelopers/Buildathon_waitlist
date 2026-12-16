// ✏️ Edit your event details here — everything on the page reads from this file.
export const EVENT = {
  name: "BUILDATHON",
  host: "BuilderLab",
  tagline: "48 hours. One wild idea. Ship it or it didn't happen.",
  // ISO date with timezone — powers the countdown (midnight 1 Jan, Singapore time)
  registrationOpensAt: "2027-01-01T00:00:00+08:00",
  startsAt: "2027-02-20T09:00:00+08:00",
  dateLabel: "20–22 Feb 2027",
  location: "Singapore · Venue TBA",
  stats: [
    { big: "??", small: "hours" },
    { big: "∞", small: "coffee" },
    { big: "1", small: "demo day" },
  ],
};

export const EXPERIENCE = [
  { id: "first", label: "First buildathon 🐣" },
  { id: "few", label: "Done a few 🔥" },
  { id: "veteran", label: "Seasoned veteran 🧙" },
] as const;

export const TEAM_STATUS = [
  { id: "solo", label: "Flying solo" },
  { id: "has-team", label: "Got a crew" },
  { id: "looking", label: "Find me a team" },
] as const;

export const SKILLS = [
  "Frontend", "Backend", "Mobile", "AI / ML", "Data", "Hardware",
  "UI / UX", "Product", "Marketing", "Pitching", "Web3", "No-code",
];

export const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export const HEARD_FROM = ["Instagram", "LinkedIn", "Telegram", "A friend", "School / Uni", "Other"];
