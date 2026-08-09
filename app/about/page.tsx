import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

const description =
  "Learn why Treadmill Lab makes transparent, browser-only treadmill calculators.";

export const metadata: Metadata = {
  title: "About",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Treadmill Lab",
    description,
    url: "/about",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "About Treadmill Lab" }],
  },
  twitter: { card: "summary_large_image", title: "About Treadmill Lab", description, images: ["/og-image.png"] },
};

export default function AboutPage() {
  return (
    <article className="trust-page">
      <p className="eyebrow">About the project</p>
      <h1>About {siteConfig.name}</h1>
      <p>
        {siteConfig.name} is a small collection of treadmill calculation tools. It turns
        speed, pace, time, grade, and body weight into transparent estimates without asking
        for an account.
      </p>
      <h2>Why it exists</h2>
      <p>
        Treadmill displays and online tables often show a number without explaining how it
        was produced. This site keeps the conversion and metabolic formulas visible so you
        can understand the assumptions and compare sessions consistently.
      </p>
      <h2>What it is not</h2>
      <p>
        It is not a coach, medical device, diagnostic service, or training plan. Results are
        estimates and do not replace measurements from a qualified professional or calibrated
        equipment.
      </p>
    </article>
  );
}
