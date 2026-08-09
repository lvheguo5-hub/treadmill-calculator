import type { Metadata } from "next";
import Link from "next/link";
import { TreadmillCalculator } from "@/components/TreadmillCalculator";

export const metadata: Metadata = {
  title: "Treadmill Incline Calculator",
  description:
    "Compare treadmill incline intensity with an ACSM oxygen-demand estimate based on speed and grade.",
  alternates: { canonical: "/treadmill-incline-calculator" },
  openGraph: {
    title: "Treadmill Incline Calculator",
    description:
      "Compare treadmill incline intensity with an ACSM oxygen-demand estimate based on speed and grade.",
    url: "/treadmill-incline-calculator",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill incline calculator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Treadmill Incline Calculator",
    description:
      "Compare treadmill incline intensity with an ACSM oxygen-demand estimate based on speed and grade.",
    images: ["/og-image.png"],
  },
};

export default function TreadmillInclineCalculatorPage() {
  return (
    <div className="shell page-content">
      <section className="hero hero--tool">
        <p className="eyebrow">Grade changes demand</p>
        <h1>Treadmill Incline Calculator</h1>
        <p className="hero__lede">
          Compare the formula&apos;s estimated oxygen demand at different treadmill grades without
          treating incline as a universal road or race equivalent.
        </p>
      </section>

      <TreadmillCalculator mode="incline" />

      <article className="guide-grid">
        <section>
          <h2>How it works</h2>
          <p>
            Enter belt speed and the machine&apos;s incline percentage, then select Walking or
            Running. The calculator expresses grade as a decimal and applies it to the selected
            ACSM equation.
          </p>
        </section>
        <section>
          <h2>Formula</h2>
          <p>
            Running VO₂ = 0.2 × speed + 0.9 × speed × grade + 3.5. Walking uses 0.1 and
            1.8 coefficients. Speed is meters per minute and grade is incline ÷ 100.
          </p>
          <p className="source-list">
            Source: <a href="https://acsm.org/commonly-used-equations-provided-on-exams/" target="_blank" rel="noreferrer">American College of Sports Medicine (ACSM), Guidelines for Exercise Testing and Prescription, 12th edition, Appendices C and D</a>.
          </p>
        </section>
        <section>
          <h2>Example</h2>
          <p>
            At the same 8 km/h speed, changing incline from 1% to 5% increases the estimated
            oxygen demand, while pace and belt distance remain unchanged.
          </p>
        </section>
        <section>
          <h2>FAQ</h2>
          <h3>Is 1% incline always equal to outdoor running?</h3>
          <p>
            No. Wind, surface, temperature, machine calibration, and the runner all matter.
            This page compares equation inputs; it does not prescribe a training grade.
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
