import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import {
  CreatorsSection,
  FeaturedSection,
  HowItWorks,
  ReviewsSection,
  SellerCTA,
  TrendingSection,
  WhySection,
} from "@/components/home/Sections";
import { AISection } from "@/components/home/AISection";

export const metadata: Metadata = {
  title: "PixelMart — Digital Product Marketplace",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedSection />
      <TrendingSection />
      <CreatorsSection />
      <AISection />
      <WhySection />
      <ReviewsSection />
      <HowItWorks />
      <SellerCTA />
    </>
  );
}
