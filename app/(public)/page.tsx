import { HeroSlider } from "@/components/site/Hero";
import { HowItWorks } from "./how-it-works/page";
import { PopularCategories } from "./categories/page";
import { WhyChoose } from "./Choose.tsx/page";
import { Testimonials } from "./sell/page";
import { SellCTA } from "./SellCTA/page";


export default function HomePage() {
  return (
    <>
  <HeroSlider />
  <HowItWorks></HowItWorks>
  <PopularCategories></PopularCategories>
  <WhyChoose></WhyChoose>
  <Testimonials></Testimonials>
  <SellCTA></SellCTA>
  </>);
}
