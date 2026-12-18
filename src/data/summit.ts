export const SUMMIT = {
  name: "THE NEXT SIGNAL",
  brandMark: "TS//27",
  tagline: "The future doesn't announce itself. We build it.",
  closingLine: "THE FUTURE IS A DIRECTION. NOT A DESTINATION.",
  datesShort: "NOV 14–15, 2027",
  datesFull: "14–15 November 2027",
  datesUpper: "NOVEMBER 14–15, 2027",
  venueShort: "BIEC, Bengaluru",
  venueFull: "Bangalore International Exhibition Centre (BIEC)",
  location: "Bengaluru, Karnataka, India",
  locationUpper: "BENGALURU, INDIA",
  format: "Two-day technology summit",
  formatUpper: "TWO-DAY TECHNOLOGY SUMMIT",
  transmissionCode: "SIGNAL TRANSMISSION // 001",
  coordinates: "13.0630° N, 77.4754° E",
  copyright: "© 2027 THE NEXT SIGNAL.",
  email: "signal@thenextsignal.in",
  heroDescription:
    "Two days. Four exceptional voices. One room full of people shaping what comes next in technology, design and intelligent systems.",
} as const;

export const NAV_LINKS = [
  { label: "About", href: "#about", chapterId: "about", index: "01", title: "THE IDEA" },
  { label: "Speakers", href: "#speakers", chapterId: "speakers", index: "02", title: "THE VOICES" },
  { label: "Agenda", href: "#agenda", chapterId: "agenda", index: "03", title: "THE PROGRAM" },
  { label: "Tickets", href: "#tickets", chapterId: "tickets", index: "04", title: "THE PASSES" },
  { label: "Connect", href: "#connect", chapterId: "connect", index: "05", title: "CONNECTIONS" },
] as const;

export const CHAPTERS = [
  { id: "hero", index: "00", title: "TRANSMISSION" },
  { id: "about", index: "01", title: "THE IDEA" },
  { id: "speakers", index: "02", title: "THE VOICES" },
  { id: "agenda", index: "03", title: "THE PROGRAM" },
  { id: "tickets", index: "04", title: "THE PASSES" },
  { id: "connect", index: "05", title: "CONNECTIONS" },
  { id: "footer", index: "06", title: "SIGN OFF" },
] as const;

export const ABOUT_PILLARS = [
  {
    number: "01",
    keyword: "BUILD",
    subtitle: "Ideas engineered into working reality.",
    description:
      "Theory is cheap. We gather engineers, founders, and makers who prototype fast, interrogate constraints, and ship resilient systems people actually rely on.",
  },
  {
    number: "02",
    keyword: "QUESTION",
    subtitle: "Challenge every default assumption.",
    description:
      "Automation shouldn't outrun judgment. Across keynotes and panels, interrogate trust, accountability, and the human trade-offs baked into intelligent software.",
  },
  {
    number: "03",
    keyword: "REIMAGINE",
    subtitle: "Design interfaces that feel alive.",
    description:
      "Step beyond static screens. Explore expressive code, adaptive environments, and new forms of interaction where technology amplifies human curiosity.",
  },
] as const;

// Actual uploaded hero animation sequence: 96 sequential 1920x1080 JPEG frames
// Copied unchanged from ./animations/ to ./public/sequence/
export const HERO_SEQUENCE = {
  frameCount: 96,
  folder: "/sequence",
  prefix: "ezgif-frame-",
  extension: ".jpg",
  digits: 3,
} as const;

export function getHeroFrameSrc(indexZeroBased: number): string {
  const clamped = Math.max(0, Math.min(HERO_SEQUENCE.frameCount - 1, indexZeroBased));
  const frameNumber = String(clamped + 1).padStart(HERO_SEQUENCE.digits, "0");
  return `${HERO_SEQUENCE.folder}/${HERO_SEQUENCE.prefix}${frameNumber}${HERO_SEQUENCE.extension}`;
}

// Actual uploaded About human-mind animation sequence: 94 sequential 1920x1080 JPEG frames
// Copied unchanged from ./about_animations/ to ./public/about-sequence/
export const ABOUT_SEQUENCE = {
  frameCount: 94,
  folder: "/about-sequence",
  prefix: "ezgif-frame-",
  extension: ".jpg",
  digits: 3,
} as const;

export function getAboutFrameSrc(indexZeroBased: number): string {
  const clamped = Math.max(0, Math.min(ABOUT_SEQUENCE.frameCount - 1, indexZeroBased));
  const frameNumber = String(clamped + 1).padStart(ABOUT_SEQUENCE.digits, "0");
  return `${ABOUT_SEQUENCE.folder}/${ABOUT_SEQUENCE.prefix}${frameNumber}${ABOUT_SEQUENCE.extension}`;
}
