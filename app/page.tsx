import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Marquee from "@/components/Marquee";
import Record from "@/components/Record";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <Statement />
      <Marquee />
      <Record />
      <Contact />
    </main>
  );
}
