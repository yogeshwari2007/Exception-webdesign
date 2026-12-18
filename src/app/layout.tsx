import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SummitProvider } from "@/components/SummitContext";
import { AmbientAudioProvider } from "@/components/AmbientAudioContext";
import { CustomCursor } from "@/components/CustomCursor";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "THE NEXT SIGNAL — TS//27 | Technology Summit Bengaluru 2027",
  description:
    "Two days. Four exceptional voices. One room shaping what comes next in technology, design, and intelligent systems. 14–15 November 2027, BIEC, Bengaluru.",
  keywords: [
    "THE NEXT SIGNAL",
    "TS//27",
    "technology summit",
    "Bengaluru",
    "BIEC",
    "AI conference",
    "creative technology",
    "design summit",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${ibmPlexMono.variable} scroll-smooth`}
    >
      <body className="bg-obsidian text-ivory font-sans antialiased selection:bg-signal selection:text-obsidian overflow-x-clip">
        <SummitProvider>
          <AmbientAudioProvider>
            {children}
            <CustomCursor />
          </AmbientAudioProvider>
        </SummitProvider>
      </body>
    </html>
  );
}
