import { Beyond } from "@/components/sections/Beyond";
import { ContactCard } from "@/components/sections/ContactCard";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { HowIWork } from "@/components/sections/HowIWork";
import { Intro } from "@/components/sections/Intro";
import { Marquee } from "@/components/sections/Marquee";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Services } from "@/components/sections/Services";
import { Testimonials } from "@/components/sections/Testimonials";
import { Tools } from "@/components/sections/Tools";

/* Abdullah order: hero → work → about → services → process → experience → tools → beyond → words → contact */
export default function Home() {
  return (
    <>
      {/* ScrollTrigger pins wrap their section in a pin-spacer; a React-owned parent keeps route changes from tripping over it */}
      <div>
        <Hero />
      </div>
      <div>
        <SelectedWork />
      </div>
      <Intro />
      <Services />
      <HowIWork />
      <Experience />
      <Tools />
      <Beyond />
      <Testimonials />
      <Marquee />
      <ContactCard />
    </>
  );
}
