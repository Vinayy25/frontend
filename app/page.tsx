import NavbarDemo from "@/components/site/NavbarDemo";
import Hero from "@/components/sections/Hero";
import Problem from "@/components/sections/Problem";
import Solution from "@/components/sections/Solution";
import HowItWorks from "@/components/sections/HowItWorks";
import Value from "@/components/sections/Value";
import SocialProof from "@/components/sections/SocialProof";
import FinalCTA from "@/components/sections/FinalCTA";
import Pricing from "@/components/sections/Pricing";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <div className="font-sans">
      <NavbarDemo />
      <Hero />
      <Problem />
      <Solution />
      <HowItWorks />
      <Value />
      <Pricing />
      <SocialProof />
      <FinalCTA />
      <Contact />
      <Footer />
    </div>
  );
}
