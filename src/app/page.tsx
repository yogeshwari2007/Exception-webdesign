import { Navbar } from "@/components/Navbar";
import { SignalProgress } from "@/components/SignalProgress";
import { HeroSequence } from "@/components/HeroSequence";
import { AboutSection } from "@/components/AboutSection";
import { SpeakerSection } from "@/components/SpeakerSection";
import { PersonaliseSignalSection } from "@/components/PersonaliseSignalSection";
import { AgendaSection } from "@/components/AgendaSection";
import { EventCountdown } from "@/components/EventCountdown";
import { TicketSection } from "@/components/TicketSection";
import { NetworkingSection } from "@/components/NetworkingSection";
import { Footer } from "@/components/Footer";
import { MySignalPlanner } from "@/components/MySignalPlanner";
import { RegistrationModal } from "@/components/RegistrationModal";
import { SignalTerminal } from "@/components/SignalTerminal";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-obsidian text-ivory">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-signal focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-obsidian"
      >
        Skip to main content
      </a>

      <SignalProgress />
      <Navbar />

      <main>
        <HeroSequence />
        <AboutSection />
        <SpeakerSection />
        <PersonaliseSignalSection />
        <AgendaSection />
        <EventCountdown />
        <TicketSection />
        <NetworkingSection />
      </main>

      <Footer />

      {/* Global Interactive Overlays */}
      <MySignalPlanner />
      <RegistrationModal />
      <SignalTerminal />
    </div>
  );
}
