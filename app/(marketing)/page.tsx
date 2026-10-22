import type { Metadata } from "next";
import { ApproachSection } from "@/components/marketing/ApproachSection";
import { HeroSection } from "@/components/marketing/HeroSection";
import { InvitationBand } from "@/components/marketing/InvitationBand";
import { OfferingsSection } from "@/components/marketing/OfferingsSection";
import { StepsSection } from "@/components/marketing/StepsSection";
import {
  heroAssurances,
  offerings,
  principles,
  steps,
} from "@/lib/content/home";

export const metadata: Metadata = {
  title: { absolute: "YogaWithDevotion — Yoga & sound healing, online" },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <HeroSection assurances={heroAssurances} />
      <OfferingsSection offerings={offerings} />
      <ApproachSection principles={principles} />
      <StepsSection steps={steps} />
      <InvitationBand />
    </>
  );
}
