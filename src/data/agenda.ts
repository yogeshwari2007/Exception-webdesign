export type AgendaDayKey = "day1" | "day2";

export interface AgendaSession {
  id: string;
  dayKey: AgendaDayKey;
  dayLabel: string;
  dateLabel: string;
  timeRange: string;
  startMinutes: number; // for sorting inside My Signal
  duration: string;
  title: string;
  speaker?: string;
  category: string;
  venue: string;
  description: string;
  isBreak?: boolean;
}

export interface AgendaDay {
  key: AgendaDayKey;
  label: string;
  shortLabel: string;
  date: string;
  theme: string;
  sessions: AgendaSession[];
}

export const AGENDA_DAYS: AgendaDay[] = [
  {
    key: "day1",
    label: "DAY 01 / 14 NOVEMBER",
    shortLabel: "DAY 01",
    date: "14 November 2027",
    theme: "Signal Foundations — Human Systems, Interfaces & Scale",
    sessions: [
      {
        id: "d1-reg",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "09:00 AM – 09:45 AM",
        startMinutes: 540,
        duration: "45 min",
        title: "Registration & Morning Coffee",
        category: "Networking",
        venue: "Signal Foyer",
        description:
          "Pick up your TS//27 credentials, explore the foyer installations, and connect with fellow builders, researchers, and designers over South Indian filter coffee before the opening signal.",
        isBreak: true,
      },
      {
        id: "d1-mira",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "09:45 AM – 10:30 AM",
        startMinutes: 585,
        duration: "45 min",
        title: "The Human Side of Intelligent Systems",
        speaker: "Dr. Mira Rao",
        category: "Opening Keynote",
        venue: "Main Signal Hall",
        description:
          "An opening keynote exploring trust, responsibility and the human decisions shaping intelligent technology.",
      },
      {
        id: "d1-aarav",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "10:45 AM – 11:30 AM",
        startMinutes: 645,
        duration: "45 min",
        title: "Beyond the Interface: Building AI-Native Experiences",
        speaker: "Aarav Mehta",
        category: "Product Talk",
        venue: "Studio One",
        description:
          "Discover how intelligent interfaces are changing product thinking and redefining digital interaction.",
      },
      {
        id: "d1-coffee",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "11:30 AM – 12:00 PM",
        startMinutes: 690,
        duration: "30 min",
        title: "Coffee & Conversation",
        category: "Networking",
        venue: "Connection Lounge",
        description:
          "Step out between sessions for unstructured conversations with speakers, product engineers, and creative technologists at the Connection Lounge.",
        isBreak: true,
      },
      {
        id: "d1-zoya",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "12:00 PM – 12:45 PM",
        startMinutes: 720,
        duration: "45 min",
        title: "Designing for a World That Thinks Back",
        speaker: "Zoya Khan",
        category: "Creative Tech",
        venue: "Creative Lab",
        description:
          "An exploration of adaptive design, creative technology and new forms of interactive storytelling.",
      },
      {
        id: "d1-lunch",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "01:00 PM – 02:00 PM",
        startMinutes: 780,
        duration: "60 min",
        title: "Lunch & Open Networking",
        category: "Networking",
        venue: "Community Hall",
        description:
          "Curated communal dining and themed Signal Circle tables where attendees swap prototypes, critiques, and field notes across disciplines.",
        isBreak: true,
      },
      {
        id: "d1-kabir",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "02:00 PM – 02:45 PM",
        startMinutes: 840,
        duration: "45 min",
        title: "From Prototype to Planet Scale",
        speaker: "Kabir Sen",
        category: "Systems Engineering",
        venue: "Main Signal Hall",
        description:
          "Learn what it takes to turn experimental technology into dependable systems used at scale.",
      },
      {
        id: "d1-panel",
        dayKey: "day1",
        dayLabel: "DAY 01",
        dateLabel: "14 NOV 2027",
        timeRange: "03:00 PM – 03:45 PM",
        startMinutes: 900,
        duration: "45 min",
        title: "The Next Signal: A Conversation Across Disciplines",
        speaker: "All four speakers",
        category: "Panel Discussion",
        venue: "Main Signal Hall",
        description:
          "A panel discussion about the opportunities, tensions and decisions that will shape the next decade of technology.",
      },
    ],
  },
  {
    key: "day2",
    label: "DAY 02 / 15 NOVEMBER",
    shortLabel: "DAY 02",
    date: "15 November 2027",
    theme: "Signal Execution — Craft, Governance & Production Reality",
    sessions: [
      {
        id: "d2-aarav",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "09:30 AM – 10:15 AM",
        startMinutes: 570,
        duration: "45 min",
        title: "Building Products for an Intelligent World",
        speaker: "Aarav Mehta",
        category: "Applied Product",
        venue: "Studio One",
        description:
          "A practical exploration of product design in an environment where software can adapt and learn.",
      },
      {
        id: "d2-mira",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "10:30 AM – 11:15 AM",
        startMinutes: 630,
        duration: "45 min",
        title: "Responsible Innovation by Design",
        speaker: "Dr. Mira Rao",
        category: "Governance & Trust",
        venue: "Main Signal Hall",
        description:
          "How to make responsibility an essential part of the technology development process.",
      },
      {
        id: "d2-zoya",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "11:30 AM – 12:15 PM",
        startMinutes: 690,
        duration: "45 min",
        title: "The New Creative Toolkit",
        speaker: "Zoya Khan",
        category: "Creative Workshop",
        venue: "Creative Lab",
        description:
          "The role of experimentation and emerging tools in creating more expressive experiences.",
      },
      {
        id: "d2-lunch",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "12:15 PM – 01:15 PM",
        startMinutes: 735,
        duration: "60 min",
        title: "Lunch & Networking",
        category: "Networking",
        venue: "Community Hall",
        description:
          "Reconnect with contacts from Day 01, trade demos at the open showcase tables, and refuel ahead of the closing afternoon.",
        isBreak: true,
      },
      {
        id: "d2-kabir",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "01:15 PM – 02:00 PM",
        startMinutes: 795,
        duration: "45 min",
        title: "Scaling Beyond the Prototype",
        speaker: "Kabir Sen",
        category: "Infrastructure",
        venue: "Main Signal Hall",
        description: "From early experiments to production-grade technology.",
      },
      {
        id: "d2-panel",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "02:15 PM – 03:00 PM",
        startMinutes: 855,
        duration: "45 min",
        title: "Ideas into Action: Closing Panel",
        speaker: "All four speakers",
        category: "Closing Panel",
        venue: "Main Signal Hall",
        description:
          "Bringing two days of ideas together and identifying what should happen next.",
      },
      {
        id: "d2-close",
        dayKey: "day2",
        dayLabel: "DAY 02",
        dateLabel: "15 NOV 2027",
        timeRange: "03:00 PM – 03:30 PM",
        startMinutes: 900,
        duration: "30 min",
        title: "Closing Remarks & Farewell",
        category: "Closing",
        venue: "Signal Hall",
        description:
          "Final reflections from the TS//27 curatorial team, highlights from two days in Bengaluru, and an open farewell reception as the signal moves forward.",
      },
    ],
  },
];

export const ALL_SESSIONS: AgendaSession[] = AGENDA_DAYS.flatMap((d) => d.sessions);
