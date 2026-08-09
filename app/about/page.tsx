import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn what ${siteConfig.name} does and who it is for.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <section className="shell trust-page">
      <h1>About {siteConfig.name}</h1>
      <p>{siteConfig.description}</p>
    </section>
  );
}
