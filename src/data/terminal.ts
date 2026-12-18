import { SUMMIT } from "./summit";
import { SPEAKERS } from "./speakers";
import { AGENDA_DAYS } from "./agenda";
import { TICKET_TIERS } from "./tickets";
import { SIGNAL_CIRCLES } from "./networking";

export interface TerminalCommandResult {
  lines: string[];
  action?: "open-register" | "open-my-signal" | "clear";
  accent?: "default" | "orange" | "amber" | "error";
}

export const TERMINAL_CHIPS = [
  "help",
  "speakers",
  "agenda",
  "tickets",
  "venue",
  "networking",
  "register",
  "my-signal",
] as const;

export const TERMINAL_WELCOME = [
  "SIGNAL TERMINAL // TS27",
  "",
  "Connection established.",
  "Welcome to The Next Signal.",
  "",
  "Type `help` to explore the summit, or ask a question.",
];

export function evaluateTerminalInput(rawInput: string): TerminalCommandResult {
  const input = rawInput.trim();
  const q = input.toLowerCase();

  if (!q) {
    return {
      lines: ["No signal received. Type `help` for available commands."],
      accent: "amber",
    };
  }

  // Exact commands first
  switch (q) {
    case "clear":
    case "cls":
      return { lines: [], action: "clear" };

    case "help":
    case "commands":
    case "?":
      return {
        accent: "orange",
        lines: [
          "AVAILABLE COMMANDS:",
          "  help        — Show all available commands",
          "  about       — Overview & mission of The Next Signal",
          "  speakers    — List all four keynote voices & sessions",
          "  agenda      — Two-day summit schedule overview",
          "  tickets     — Compare Standard & VIP pass pricing",
          "  venue       — Dates, exhibition centre & location",
          "  networking  — Explore The Signal Circle lounges",
          "  register    — Open the pass registration modal",
          "  my-signal   — Open your saved personal itinerary",
          "  clear       — Reset terminal output",
          "",
          "Or ask naturally, e.g. \"How much is VIP?\" or \"What happens on day two?\"",
        ],
      };

    case "about":
      return {
        lines: [
          `${SUMMIT.name} (${SUMMIT.brandMark})`,
          `"${SUMMIT.tagline}"`,
          "",
          "A two-day technology summit exploring intelligent systems,",
          "creative innovation, responsible AI, digital experiences,",
          "and the next generation of human-machine interaction.",
          "",
          `${SUMMIT.datesFull} · ${SUMMIT.venueFull}`,
        ],
      };

    case "speakers":
      return {
        accent: "amber",
        lines: [
          "KEYNOTE VOICES // TS27:",
          ...SPEAKERS.map(
            (s) => `  [${s.number.slice(0, 2)}] ${s.name} (${s.role}, ${s.organization})\n       → ${s.sessionTitle}`
          ),
        ],
      };

    case "agenda":
      return {
        lines: [
          "TWO-DAY PROGRAMME OVERVIEW:",
          ...AGENDA_DAYS.flatMap((day) => [
            "",
            `  ${day.label}`,
            ...day.sessions.map(
              (s) => `    ${s.timeRange.split("–")[0].trim()}  ${s.title}${s.speaker ? ` — ${s.speaker}` : ""}`
            ),
          ]),
        ],
      };

    case "tickets":
    case "passes":
    case "price":
    case "pricing":
      return {
        accent: "orange",
        lines: [
          "SUMMIT PASSES (INR):",
          `  STANDARD PASS  ${TICKET_TIERS.standard.priceFormatted}  — Full 2-day access, sessions, materials & lounge.`,
          `  VIP PASS       ${TICKET_TIERS.vip.priceFormatted}  — All Standard benefits + front seating, VIP lounge,`,
          "                          speaker meet-and-greet, merch & priority desk.",
          "",
          "Type `register` to open the demo registration form.",
        ],
      };

    case "venue":
    case "location":
    case "where":
    case "when":
      return {
        lines: [
          "EVENT COORDINATES:",
          `  Dates     : ${SUMMIT.datesFull}`,
          `  Venue     : ${SUMMIT.venueFull}`,
          `  Location  : ${SUMMIT.location}`,
          `  Format    : ${SUMMIT.format}`,
          `  Geo       : ${SUMMIT.coordinates}`,
        ],
      };

    case "networking":
    case "connect":
    case "circles":
      return {
        accent: "amber",
        lines: [
          "THE SIGNAL CIRCLE — CURATED LOUNGES:",
          ...SIGNAL_CIRCLES.map(
            (c) => `  [${c.code}] ${c.label}\n       → ${c.meetingPoint} (${c.tableNumber})`
          ),
        ],
      };

    case "register":
    case "signup":
    case "book":
      return {
        accent: "orange",
        action: "open-register",
        lines: [
          "Opening registration interface...",
          "Note: This is a frontend demo flow. No payment is processed.",
        ],
      };

    case "my-signal":
    case "mysignal":
    case "saved":
    case "itinerary":
      return {
        accent: "orange",
        action: "open-my-signal",
        lines: ["Opening your personal My Signal itinerary..."],
      };
  }

  // Natural-language keyword matching
  if (/vip|6,?999|front.?seat|meet.?and.?greet|merch/.test(q)) {
    return {
      accent: "orange",
      lines: [
        `The VIP PASS is ${TICKET_TIERS.vip.priceFormatted}.`,
        "Includes everything in Standard plus reserved front-section seating,",
        "VIP networking lounge access, speaker meet-and-greet session,",
        "exclusive TS//27 merchandise, and a priority registration desk.",
        "",
        "Type `register` to reserve a demo pass.",
      ],
    };
  }

  if (/standard|2,?499|cheap|ticket|pass|cost|price|much|inr|rupee/.test(q)) {
    return evaluateTerminalInput("tickets");
  }

  if (/day\s*(2|two)|15\s*nov|second day|closing/.test(q)) {
    const day2 = AGENDA_DAYS[1];
    return {
      lines: [
        `${day2.label} — ${day2.theme}:`,
        "",
        ...day2.sessions.map(
          (s) => `  ${s.timeRange}  ${s.title}${s.speaker ? ` (${s.speaker})` : ""}`
        ),
      ],
    };
  }

  if (/day\s*(1|one)|14\s*nov|first day|opening/.test(q)) {
    const day1 = AGENDA_DAYS[0];
    return {
      lines: [
        `${day1.label} — ${day1.theme}:`,
        "",
        ...day1.sessions.map(
          (s) => `  ${s.timeRange}  ${s.title}${s.speaker ? ` (${s.speaker})` : ""}`
        ),
      ],
    };
  }

  if (/speaker|who|voice|aarav|mira|zoya|kabir|keynote/.test(q)) {
    const matched = SPEAKERS.find((s) =>
      q.includes(s.name.toLowerCase().split(" ").pop() ?? "") ||
      q.includes(s.name.toLowerCase().split(" ")[0] ?? "")
    );
    if (matched) {
      return {
        accent: "amber",
        lines: [
          `${matched.name} — ${matched.role}, ${matched.organization}`,
          `Session: ${matched.sessionTitle}`,
          `When: ${matched.day} · ${matched.slot} · ${matched.venue}`,
          "",
          matched.bio,
        ],
      };
    }
    return evaluateTerminalInput("speakers");
  }

  if (/where|venue|biec|bengaluru|bangalore|india|location|address/.test(q)) {
    return evaluateTerminalInput("venue");
  }

  if (/when|start|date|november|time|schedule|session|agenda|program/.test(q)) {
    if (/session|agenda|schedule|program|available/.test(q)) {
      return evaluateTerminalInput("agenda");
    }
    return {
      lines: [
        `${SUMMIT.name} runs on ${SUMMIT.datesFull}.`,
        "Day 01 doors open at 09:00 AM with Registration & Morning Coffee.",
        "Day 02 opens at 09:30 AM and closes at 03:30 PM.",
        `Location: ${SUMMIT.venueFull}, ${SUMMIT.location}.`,
      ],
    };
  }

  if (/register|sign\s*up|join|attend|book|buy/.test(q)) {
    return {
      accent: "orange",
      lines: [
        "To register for TS//27, pick Standard (₹2,499) or VIP (₹6,999)",
        "and open the registration form. Type `register` to launch it right now.",
      ],
    };
  }

  if (/network|circle|lounge|coffee|meet|people/.test(q)) {
    return evaluateTerminalInput("networking");
  }

  if (/my\s*signal|save|bookmark|plan|itinerary/.test(q)) {
    return {
      lines: [
        "Click `ADD TO MY SIGNAL` inside any expanded agenda session",
        "to save it locally in your browser. Type `my-signal` to open your list.",
      ],
    };
  }

  if (/about|what is|theme|mission|purpose/.test(q)) {
    return evaluateTerminalInput("about");
  }

  if (/hi|hello|hey|namaste/.test(q)) {
    return {
      accent: "amber",
      lines: [
        "Signal received loud and clear.",
        "Ask about speakers, agenda, tickets, venue, or type `help`.",
      ],
    };
  }

  return {
    accent: "error",
    lines: [
      `Signal interference: unrecognized query "${input}".`,
      "Try `help`, `speakers`, `agenda`, `tickets`, `venue`, or `networking`.",
    ],
  };
}
