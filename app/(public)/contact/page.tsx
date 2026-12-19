import type { Metadata } from "next";
import ContactContent from "./content";

export const metadata: Metadata = {
  title: "Contact Us | Bechedaw.com",
  description:
    "Questions about an order, a payment, a seller application or a listing? Send Bechedaw.com a message and a real person will reply.",
};

export default function ContactPage() {
  return <ContactContent />;
}