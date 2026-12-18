export type SignalProfileId =
  | "artificial-intelligence"
  | "creative-technology"
  | "intelligent-systems"
  | "digital-experiences";

export interface SignalProfile {
  id: SignalProfileId;
  code: string;
  field: string;
  cardTagline: string;
  identity: string;
  description: string;
  frequency: string;
  accent: "signal" | "amber";
  /** References actual entries inside SPEAKERS and ALL_SESSIONS — zero duplicated timings */
  speakerId: string;
  primarySessionId: string;
  secondarySessionId: string;
  /** Unique waveform geometry signature per identity (SVG viewBox 0 0 360 88) */
  waveformPath: string;
  secondaryWavePath: string;
  harmonicDots: { cx: number; cy: number }[];
}

export const SIGNAL_PROFILES: SignalProfile[] = [
  {
    id: "artificial-intelligence",
    code: "SIGNAL_01",
    field: "ARTIFICIAL INTELLIGENCE",
    cardTagline: "Building systems that think beyond the expected.",
    identity: "THE VISIONARY",
    description:
      "You look past today's constraints toward software that reasons, adapts, and expands what human intelligence can reach.",
    frequency: "842.0 MHz",
    accent: "signal",
    speakerId: "aarav-mehta",
    primarySessionId: "d1-aarav",
    secondarySessionId: "d2-aarav",
    waveformPath:
      "M0 44 C22 44, 34 10, 56 10 C78 10, 90 78, 112 78 C134 78, 148 18, 170 18 C192 18, 206 70, 228 70 C250 70, 264 14, 286 14 C308 14, 326 44, 360 44",
    secondaryWavePath:
      "M0 44 C30 28, 60 60, 90 44 C120 28, 150 60, 180 44 C210 28, 240 60, 270 44 C300 28, 330 60, 360 44",
    harmonicDots: [
      { cx: 56, cy: 10 },
      { cx: 170, cy: 18 },
      { cx: 286, cy: 14 },
    ],
  },
  {
    id: "creative-technology",
    code: "SIGNAL_02",
    field: "CREATIVE TECHNOLOGY",
    cardTagline: "Where imagination meets emerging technology.",
    identity: "THE CREATOR",
    description:
      "You work at the seam between code, aesthetics, and curiosity — turning emerging tools into expressive worlds people can feel.",
    frequency: "618.4 MHz",
    accent: "amber",
    speakerId: "zoya-khan",
    primarySessionId: "d1-zoya",
    secondarySessionId: "d2-zoya",
    waveformPath:
      "M0 44 Q18 8, 36 44 T72 44 Q90 80, 108 44 T144 44 Q162 4, 180 44 T216 44 Q234 76, 252 44 T288 44 Q306 14, 324 44 T360 44",
    secondaryWavePath:
      "M0 44 C28 16, 56 16, 84 44 C112 72, 140 72, 168 44 C196 16, 224 16, 252 44 C280 72, 308 72, 360 44",
    harmonicDots: [
      { cx: 18, cy: 26 },
      { cx: 162, cy: 24 },
      { cx: 306, cy: 29 },
    ],
  },
  {
    id: "intelligent-systems",
    code: "SIGNAL_03",
    field: "INTELLIGENT SYSTEMS",
    cardTagline: "Designing the infrastructure behind tomorrow.",
    identity: "THE ARCHITECT",
    description:
      "You're drawn to the systems, structures and ideas that shape what comes next — turning ambitious prototypes into dependable scale.",
    frequency: "528.9 MHz",
    accent: "signal",
    speakerId: "kabir-sen",
    primarySessionId: "d1-kabir",
    secondarySessionId: "d2-kabir",
    waveformPath:
      "M0 44 H28 V20 H64 V68 H100 V14 H144 V74 H188 V26 H232 V62 H276 V18 H316 V44 H360",
    secondaryWavePath:
      "M0 44 H46 V32 H92 V56 H138 V30 H184 V58 H230 V32 H276 V56 H322 V44 H360",
    harmonicDots: [
      { cx: 100, cy: 14 },
      { cx: 188, cy: 26 },
      { cx: 276, cy: 18 },
    ],
  },
  {
    id: "digital-experiences",
    code: "SIGNAL_04",
    field: "DIGITAL EXPERIENCES",
    cardTagline: "Creating meaningful experiences through technology.",
    identity: "THE EXPERIENCE DESIGNER",
    description:
      "You measure innovation by clarity, trust, and human impact — crafting intelligent interactions with people and accountability at the centre.",
    frequency: "432.6 MHz",
    accent: "amber",
    speakerId: "mira-rao",
    primarySessionId: "d1-mira",
    secondarySessionId: "d2-mira",
    waveformPath:
      "M0 44 C45 44, 58 22, 102 22 C146 22, 152 66, 196 66 C240 66, 250 20, 294 20 C328 20, 338 44, 360 44",
    secondaryWavePath:
      "M0 44 C40 62, 80 62, 120 44 C160 26, 200 26, 240 44 C280 62, 320 62, 360 44",
    harmonicDots: [
      { cx: 102, cy: 22 },
      { cx: 196, cy: 66 },
      { cx: 294, cy: 20 },
    ],
  },
];
