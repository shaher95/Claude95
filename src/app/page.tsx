import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Workflow from "@/components/Workflow";
import Audiences from "@/components/Audiences";
import Stats from "@/components/Stats";
import Testimonials from "@/components/Testimonials";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import DemoCTA from "@/components/DemoCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      {/* Keyboard users can jump past the navigation; it stays off screen until it has focus. */}
      <a
        href="#main"
        className="fixed top-3 left-4 z-[60] -translate-y-24 rounded-lg bg-primary-dark px-4 py-3 text-sm font-semibold text-white shadow-lg focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="scroll-mt-16">
        <Hero />
        <Workflow />
        <Audiences />
        <Stats />
        <Testimonials />
        <Pricing />
        <FAQ />
        <DemoCTA />
      </main>
      <Footer />
    </>
  );
}
