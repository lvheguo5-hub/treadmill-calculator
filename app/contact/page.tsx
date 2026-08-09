import type { Metadata } from "next";
import { contactEmail, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${siteConfig.name}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <section className="shell trust-page">
      <h1>Contact {siteConfig.name}</h1>
      <p>Email: {contactEmail}</p>
    </section>
  );
}
