import Navbar from "../components/landing/Navbar";
import CallToAction from "../components/landing/CallToAction";
import Footer from "../components/landing/Footer";
import { FeaturesSectionWithHoverEffects } from "@/components/ui/feature-section-with-hover-effects";
import Hero from "@/components/landing/Hero";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <Navbar />
      <Hero />
      <FeaturesSectionWithHoverEffects />
      <section className="border-b border-neutral-200">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">For recruiters</h2>
            <p className="mt-3 text-neutral-600 leading-relaxed">
              Create a company profile, post a role, and review candidates by intent
              and skills. You see identity only after a mutual match.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">For candidates</h2>
            <p className="mt-3 text-neutral-600 leading-relaxed">
              Candidate matching lives in the Saber mobile app. This site is the
              recruiter workspace. The same privacy rule applies: names stay hidden
              until both sides match.
            </p>
          </div>
        </div>
      </section>
      <CallToAction />
      <Footer />
    </div>
  );
}
