import { LegalLayout, LegalSection } from "@/components/marketplace/legal-layout";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Terms of Service | Bechedaw",
  description: "The rules for buying, selling and using the Bechedaw community marketplace.",
};

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Accepting these terms",
    paragraphs: [
      "By creating an account, browsing, buying or selling on Bechedaw, you agree to these Terms of Service. If you do not agree, please do not use the platform.",
    ],
  },
  {
    id: "accounts",
    title: "Your account",
    bullets: [
      "You must be at least 18 years old, or have a parent or guardian's permission.",
      "Give accurate information and keep your login details private.",
      "You are responsible for everything that happens under your account.",
      "Tell us right away if you think someone else has accessed it.",
    ],
  },
  {
    id: "our-role",
    title: "Our role as a marketplace",
    paragraphs: [
      "Bechedaw is a platform that connects buyers and sellers in the community. We are not the seller of the items listed, and we do not own, inspect or guarantee them. Each sale is a contract between the buyer and the seller.",
    ],
  },
  {
    id: "listings",
    title: "Listings and content",
    paragraphs: ["When you post a listing, photo, review or message, you confirm that you have the right to share it. You keep ownership, but you give us permission to display it on the platform."],
    bullets: [
      "Describe items honestly, including their condition and any defects.",
      "Use real photos of the actual item.",
      "Set a fair price in the listed currency.",
      "Listings may be reviewed, edited or removed by our team if they break these terms.",
    ],
  },
  {
    id: "buying",
    title: "Buying and payments",
    bullets: [
      "When you press Buy now, an order is created and you are taken to payment.",
      "The final amount is always verified on our server before payment is confirmed.",
      "Card payments are processed by a third-party payment provider. We do not store your full card details.",
      "Some environments run in demo mode, where no real money moves.",
      "Provide a correct shipping address. We are not responsible for delivery problems caused by incorrect details.",
    ],
  },
  {
    id: "selling",
    title: "Selling on Bechedaw",
    bullets: [
      "To sell, you may need to submit a seller application that we review and approve.",
      "Only list items you legally own and are allowed to sell.",
      "Ship sold items promptly and keep buyers updated through order status.",
      "We may hold, delay or reverse payouts in cases of fraud, disputes or policy violations.",
    ],
  },
  {
    id: "prohibited",
    title: "What is not allowed",
    bullets: [
      "Illegal, stolen, counterfeit or dangerous items.",
      "Fake listings, fake reviews or manipulating ratings.",
      "Harassment, hate speech, spam or misleading messages.",
      "Taking payments or deals off the platform to avoid our protections.",
      "Scraping, hacking or interfering with the platform or other users' accounts.",
    ],
  },
  {
    id: "reviews",
    title: "Reviews and testimonials",
    paragraphs: [
      "Reviews must reflect a genuine experience. We may remove reviews that are abusive, fake or unrelated to the transaction. Testimonials you submit may be shown publicly on our site.",
    ],
  },
  {
    id: "assistant",
    title: "AI assistant",
    paragraphs: [
      "Our assistant uses artificial intelligence to answer questions. Its replies can be incomplete or wrong, so please double-check anything important, and do not treat it as legal, financial or professional advice. Do not share passwords or sensitive personal data in the chat.",
    ],
  },
  {
    id: "suspension",
    title: "Suspension and termination",
    paragraphs: [
      "We may warn, restrict or close accounts that break these terms or put other users at risk. You can stop using Bechedaw at any time and may ask us to delete your account.",
    ],
  },
  {
    id: "liability",
    title: "Disclaimers and liability",
    paragraphs: [
      "The platform is provided \"as is\" and \"as available\". To the fullest extent allowed by law, we are not liable for the quality, safety or legality of listed items, for disputes between users, or for indirect or consequential losses. Nothing in these terms limits rights you have under applicable consumer law.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    paragraphs: [
      "We may update these terms from time to time. When we do, we will change the date at the top of this page. Continuing to use Bechedaw after an update means you accept the new terms.",
    ],
  },
  {
    id: "law",
    title: "Governing law",
    paragraphs: [
      "These terms are governed by the laws of Bangladesh. Any dispute will be handled by the courts with jurisdiction in Dhaka, unless the law says otherwise.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalLayout
      kind="terms"
      title="Terms of Service"
      intro="Plain-language rules for buying, selling and being a good neighbor on Bechedaw. Please read them before you start."
      updated="December 22, 2026"
      sections={sections}
    />
  );
}