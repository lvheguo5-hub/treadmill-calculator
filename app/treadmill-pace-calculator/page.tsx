import type { Metadata } from "next";
import Link from "next/link";
import { TreadmillCalculator } from "@/components/TreadmillCalculator";

export const metadata: Metadata = {
  title: "Treadmill Pace Calculator",
  description:
    "Convert treadmill mph, km/h, min/mile, and min/km, then calculate distance for your workout time.",
  alternates: { canonical: "/treadmill-pace-calculator" },
  openGraph: {
    title: "Treadmill Pace Calculator",
    description:
      "Convert treadmill mph, km/h, min/mile, and min/km, then calculate distance for your workout time.",
    url: "/treadmill-pace-calculator",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill pace calculator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Treadmill Pace Calculator",
    description:
      "Convert treadmill mph, km/h, min/mile, and min/km, then calculate distance for your workout time.",
    images: ["/og-image.png"],
  },
};

export default function TreadmillPaceCalculatorPage() {
  return (
    <div className="shell page-content">
      <section className="hero hero--tool">
        <p className="eyebrow">Belt speed ↔ running pace</p>
        <h1>Treadmill Pace Calculator</h1>
        <p className="hero__lede">
          Convert the number on the treadmill into min/km or min/mile, or enter pace to find
          the matching belt speed and distance.
        </p>
      </section>

      <TreadmillCalculator mode="pace" />

      <article className="guide-grid">
        <section>
          <h2>How it works</h2>
          <p>
            Choose Speed or Pace first, then choose metric or imperial units. Distance is belt
            speed multiplied by elapsed time; incline does not change belt distance.
          </p>
        </section>
        <section>
          <h2>Formula</h2>
          <p>
            Pace in min/km = 60 ÷ km/h. Pace in min/mile = 60 ÷ mph. Unit conversion uses
            exactly 1 mile = 1.609344 kilometers.
          </p>
          <p className="source-list">
            Source: <a href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8" target="_blank" rel="noreferrer">NIST Guide to the SI conversion factors</a>.
          </p>
        </section>
        <section>
          <h2>Example</h2>
          <p>
            10 km/h equals 6:00 min/km. A 30-minute session at that speed covers 5 km. In
            imperial units, 6 mph equals 10:00 min/mile.
          </p>
        </section>
        <section>
          <h2>FAQ</h2>
          <h3>Does incline change pace?</h3>
          <p>
            It changes effort, not the belt&apos;s distance calculation. Use the incline tool to
            compare estimated metabolic demand at the same speed.
          </p>
        </section>
      </article>

      <section className="content-section">
        <h2>Other treadmill tools</h2>
        <nav className="inline-links" aria-label="Other treadmill tools">
          <Link href="/treadmill-calorie-calculator">Calorie calculator</Link>
          <Link href="/treadmill-pace-calculator">Pace calculator</Link>
          <Link href="/treadmill-incline-calculator">Incline calculator</Link>
        </nav>
      </section>
    </div>
  );
}
