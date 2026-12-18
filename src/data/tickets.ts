export type TicketId = "standard" | "vip";

export interface TicketTier {
  id: TicketId;
  code: string;
  name: string;
  shortLabel: string;
  priceInr: number;
  priceFormatted: string;
  badge: string;
  subtitle: string;
  seatZone: string;
  ctaLabel: string;
  benefits: string[];
  accessSummary: {
    days: string;
    seating: string;
    lounge: string;
    meetAndGreet: string;
    merchandise: string;
    checkIn: string;
  };
}

export const TICKET_TIERS: Record<TicketId, TicketTier> = {
  standard: {
    id: "standard",
    code: "PASS // STD-01",
    name: "STANDARD PASS",
    shortLabel: "Standard",
    priceInr: 2499,
    priceFormatted: "₹2,499",
    badge: "FULL TWO-DAY ACCESS",
    subtitle:
      "Built for developers, designers, students, and curious builders who want every keynote, session, and Signal Circle conversation.",
    seatZone: "General Hall Admission",
    ctaLabel: "RESERVE STANDARD PASS — ₹2,499",
    benefits: [
      "Access to both summit days.",
      "All keynote and regular conference sessions.",
      "Conference digital materials.",
      "Networking lounge access.",
      "Refreshments during scheduled breaks.",
    ],
    accessSummary: {
      days: "Day 01 & Day 02",
      seating: "Open hall seating",
      lounge: "Connection Lounge",
      meetAndGreet: "—",
      merchandise: "Digital edition",
      checkIn: "Standard foyer desk",
    },
  },
  vip: {
    id: "vip",
    code: "PASS // VIP-02",
    name: "VIP PASS",
    shortLabel: "VIP",
    priceInr: 6999,
    priceFormatted: "₹6,999",
    badge: "PRIORITY ALL-ACCESS",
    subtitle:
      "Designed for founders, engineering leads, and executives seeking front-section sightlines, deeper speaker access, and curated lounges.",
    seatZone: "Reserved Front Section",
    ctaLabel: "RESERVE VIP PASS — ₹6,999",
    benefits: [
      "Everything included in the Standard Pass.",
      "Reserved front-section seating.",
      "VIP networking lounge access.",
      "Speaker meet-and-greet session.",
      "Exclusive summit merchandise.",
      "Priority registration desk.",
    ],
    accessSummary: {
      days: "Day 01 & Day 02",
      seating: "Reserved front rows",
      lounge: "VIP + Connection Lounge",
      meetAndGreet: "Included",
      merchandise: "Exclusive TS//27 kit",
      checkIn: "Priority fast-track",
    },
  },
};

export const TICKET_LIST: TicketTier[] = [TICKET_TIERS.standard, TICKET_TIERS.vip];
