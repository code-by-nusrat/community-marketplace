import { HeroSlider } from "@/components/site/Hero";
import { HowItWorks } from "./how-it-works/page";
import { WhyChoose } from "./Choose.tsx/page";
import { FeaturedListings } from "./featured-listings";
import { Testimonials } from "./sell/page";
import { SellCTA } from "./SellCTA/page";
import { PopularCategories } from "./popular-categories/page";



export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <HowItWorks />
      <PopularCategories></PopularCategories>
      <FeaturedListings />
      <WhyChoose />
      <Testimonials />
      <SellCTA />
    </>
  );
}