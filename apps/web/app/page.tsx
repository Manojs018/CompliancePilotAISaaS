import { Hero } from "@/components/hero";
import { FeatureGrid } from "@/components/feature-grid";
import { SocialProof } from "@/components/social-proof";
import { CTA } from "@/components/cta";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <FeatureGrid />
      <SocialProof />
      <CTA />
    </main>
  );
}

