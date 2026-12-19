import type { Metadata } from "next";
import AboutContent from "./content";

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Bechedaw.com is a community marketplace for pre-owned goods with verified sellers, reviewed listings, secure payments and honest reviews.",
};

export default function AboutPage() {
  return <AboutContent />;
}