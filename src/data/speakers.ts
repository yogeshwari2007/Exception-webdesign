export interface Speaker {
  id: string;
  number: string;
  name: string;
  role: string;
  organization: string;
  sessionTitle: string;
  category: string;
  bio: string;
  day: string;
  slot: string;
  venue: string;
  /** Centralized path to the actual uploaded portrait inside /public/speakers/ */
  imageSrc: string;
  imageAlt: string;
  /** CSS object-position tuning so every portrait frames faces cleanly */
  objectPosition: string;
  accentNote: string;
}

/**
 * Centralized speaker-to-image mapping.
 * Source files originate from ./speakers/ and are copied untouched to ./public/speakers/.
 * Update `imageSrc` here if you ever want to swap which portrait belongs to which speaker.
 */
export const SPEAKERS: Speaker[] = [
  {
    id: "aarav-mehta",
    number: "01 / 04",
    name: "Aarav Mehta",
    role: "Founder",
    organization: "Nucleus Labs",
    sessionTitle: "Beyond the Interface: Building AI-Native Experiences",
    category: "AI-NATIVE PRODUCT",
    bio: "Aarav explores how intelligent systems are changing the way people interact with digital products. His work focuses on turning complex technology into intuitive human experiences.",
    day: "DAY 01 · 14 NOV",
    slot: "10:45 AM – 11:30 AM",
    venue: "Studio One",
    imageSrc: "/speakers/speaker 4.webp",
    imageAlt: "Portrait of Aarav Mehta, Founder of Nucleus Labs, in a navy suit and striped tie",
    objectPosition: "50% 16%",
    accentNote: "Also leading Day 02 · Building Products for an Intelligent World",
  },
  {
    id: "mira-rao",
    number: "02 / 04",
    name: "Dr. Mira Rao",
    role: "Director",
    organization: "Responsible Systems Lab",
    sessionTitle: "The Human Side of Intelligent Systems",
    category: "RESPONSIBLE AI",
    bio: "Mira works at the intersection of technology, research and responsible innovation. She examines how intelligent systems can be developed with people, trust and accountability at their centre.",
    day: "DAY 01 · 14 NOV",
    slot: "09:45 AM – 10:30 AM",
    venue: "Main Signal Hall",
    imageSrc: "/speakers/speaker 3.jpg",
    imageAlt: "Portrait of Dr. Mira Rao, Director of Responsible Systems Lab, in a black blazer and white shirt",
    objectPosition: "50% 14%",
    accentNote: "Also leading Day 02 · Responsible Innovation by Design",
  },
  {
    id: "zoya-khan",
    number: "03 / 04",
    name: "Zoya Khan",
    role: "Creative Technologist",
    organization: "Form/Function Studio",
    sessionTitle: "Designing for a World That Thinks Back",
    category: "CREATIVE TECH",
    bio: "Zoya experiments with the boundaries between design, code and emerging technology. Her work investigates how interactive experiences can become more expressive, adaptive and meaningful.",
    day: "DAY 01 · 14 NOV",
    slot: "12:00 PM – 12:45 PM",
    venue: "Creative Lab",
    imageSrc: "/speakers/speaker 1.webp",
    imageAlt: "Portrait of Zoya Khan, Creative Technologist at Form/Function Studio, against a deep teal studio backdrop",
    objectPosition: "50% 16%",
    accentNote: "Also leading Day 02 · The New Creative Toolkit",
  },
  {
    id: "kabir-sen",
    number: "04 / 04",
    name: "Kabir Sen",
    role: "VP, Future Systems",
    organization: "Orbit Cloud",
    sessionTitle: "From Prototype to Planet Scale",
    category: "SYSTEMS & SCALE",
    bio: "Kabir specialises in building scalable digital systems and translating emerging technological ideas into products and infrastructure that can operate at scale.",
    day: "DAY 01 · 14 NOV",
    slot: "02:00 PM – 02:45 PM",
    venue: "Main Signal Hall",
    imageSrc: "/speakers/speaker 2.jpg",
    imageAlt: "Portrait of Kabir Sen, VP of Future Systems at Orbit Cloud, in a charcoal checked suit",
    objectPosition: "50% 12%",
    accentNote: "Also leading Day 02 · Scaling Beyond the Prototype",
  },
];
