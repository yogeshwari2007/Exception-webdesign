export interface SignalCircleTopic {
  id: string;
  code: string;
  label: string;
  shortLabel: string;
  prompt: string;
  meetingPoint: string;
  tableNumber: string;
  scheduleHint: string;
  description: string;
  attendees: string;
  /** SVG angle in degrees around the circle diagram (0 = top/12 o'clock) */
  angleDeg: number;
  coordinates: string;
}

export const SIGNAL_CIRCLES: SignalCircleTopic[] = [
  {
    id: "ai-systems",
    code: "SC-01",
    label: "AI & Intelligent Systems",
    shortLabel: "AI & Systems",
    prompt:
      "Where do we draw the line between what technology can do and what it should do?",
    meetingPoint: "Future Systems Lounge",
    tableNumber: "Tables 01 – 04 · North Wing",
    scheduleHint: "Peak activity · Day 01, 11:30 AM & Day 02, 12:15 PM",
    description:
      "Join ML engineers, researchers, and ethics leads unpacking model reliability, evaluation craft, agent guardrails, and human-in-the-loop accountability.",
    attendees: "Researchers · AI Engineers · Policy Builders",
    angleDeg: -45,
    coordinates: "SEC-N // 01",
  },
  {
    id: "product-engineering",
    code: "SC-02",
    label: "Product & Engineering",
    shortLabel: "Product & Eng",
    prompt:
      "What breaks first when an ambitious lab prototype meets a million unpredictable users?",
    meetingPoint: "Architecture Commons",
    tableNumber: "Tables 05 – 08 · East Atrium",
    scheduleHint: "Peak activity · Day 01, 01:00 PM & Day 02, 02:00 PM",
    description:
      "Trade war stories on latency budgets, resilient infrastructure, shipping velocity, and turning research demos into calm, dependable software.",
    attendees: "Staff Engineers · PMs · Architects",
    angleDeg: 45,
    coordinates: "SEC-E // 02",
  },
  {
    id: "design-creative-tech",
    code: "SC-03",
    label: "Design & Creative Technology",
    shortLabel: "Design & Tech",
    prompt:
      "When interfaces can adapt in real time, what becomes the new grammar of craft?",
    meetingPoint: "Form & Code Lab",
    tableNumber: "Tables 09 – 12 · West Mezzanine",
    scheduleHint: "Peak activity · Day 01, 12:45 PM & Day 02, 11:30 AM",
    description:
      "Meet interaction designers, creative coders, and typographers exploring motion systems, spatial UI, generative media, and tactile software.",
    attendees: "Designers · Creative Coders · Storytellers",
    angleDeg: 135,
    coordinates: "SEC-W // 03",
  },
  {
    id: "startups-entrepreneurship",
    code: "SC-04",
    label: "Startups & Entrepreneurship",
    shortLabel: "Startups",
    prompt:
      "Which enduring problems still deserve a decade of focus — not just a demo week?",
    meetingPoint: "Founders Signal Table",
    tableNumber: "Tables 13 – 16 · South Terrace",
    scheduleHint: "Peak activity · Day 01, 03:45 PM & Day 02, 12:15 PM",
    description:
      "Connect with early-stage founders, technical operators, and deep-tech investors comparing distribution strategies, hiring principles, and long-horizon bets.",
    attendees: "Founders · Operators · Early Investors",
    angleDeg: 225,
    coordinates: "SEC-S // 04",
  },
];
