import type { Metadata } from "next";
import Link from "next/link";
import { TreadmillCalculator } from "@/components/TreadmillCalculator";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Treadmill Calculator – Pace, Speed, Steps & Calories",
  description:
    "Calculate treadmill pace, speed, distance, steps and calories in mph or km/h. Free, no sign-up, with focused calculators for pace, incline and steps.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Treadmill Calculator – Pace, Speed, Steps & Calories",
    description:
      "Calculate treadmill pace, speed, distance, steps and calories in mph or km/h. Free, no sign-up, with focused calculators for pace, incline and steps.",
    url: "/",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill Lab calculator results" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Treadmill Calculator – Pace, Speed, Steps & Calories",
    description:
      "Calculate treadmill pace, speed, distance, steps and calories in mph or km/h. Free, no sign-up, with focused calculators for pace, incline and steps.",
    images: ["/og-image.png"],
  },
};

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Treadmill Calculator",
    url: siteConfig.url,
    applicationCategory: "HealthApplication",
    operatingSystem: "Any",
    description: metadata.description,
  };

  return (
    <div className="shell page-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <section className="hero hero--home">
        <div>
          <p className="eyebrow">Treadmill numbers, made useful</p>
          <h1>Treadmill Calculator</h1>
          <p className="hero__lede">
            Turn speed or pace, incline, weight, and time into a clear session estimate.
            No account, no upload, and no training prescription.
          </p>
          <a className="button button--primary" href="#calculator-all">
            Calculate a session
          </a>
        </div>
        <div className="hero__stats" aria-label="Calculator outputs">
          <span>Pace</span>
          <span>Distance</span>
          <span>Calories</span>
          <span>Incline effort</span>
        </div>
      </section>

      <TreadmillCalculator mode="all" />

      <section className="content-section">
        <p className="eyebrow">Pick one job</p>
        <h2>Focused treadmill tools</h2>
        <div className="tool-card-grid">
          <Link className="tool-card" href="/treadmill-calorie-calculator">
            <span>Energy estimate</span>
            <strong>Treadmill Calorie Calculator</strong>
            <small>Use weight, speed, incline, and time.</small>
          </Link>
          <Link className="tool-card" href="/treadmill-pace-calculator">
            <span>Speed conversion</span>
            <strong>Treadmill Pace Calculator</strong>
            <small>Convert mph, km/h, min/mile, and min/km.</small>
          </Link>
          <Link className="tool-card" href="/treadmill-incline-calculator">
            <span>Grade comparison</span>
            <strong>Treadmill Incline Calculator</strong>
            <small>See how grade changes the equation result.</small>
          </Link>
          <Link className="tool-card" href="/treadmill-pace-conversion-chart">
            <span>Quick reference</span>
            <strong>Treadmill Pace Conversion Chart</strong>
            <small>Read mph and km/h tables with mile and kilometer pace.</small>
          </Link>
          <Link className="tool-card" href="/treadmill-steps-calculator">
            <span>Steps estimate</span>
            <strong>Treadmill Steps Calculator</strong>
            <small>Estimate steps and steps per minute from speed and time.</small>
          </Link>
        </div>
      </section>

      <section className="content-section content-section--split">
        <div>
          <p className="eyebrow">Transparent method</p>
          <h2>What this calculator does</h2>
        </div>
        <div>
          <p>
            It converts units exactly, derives distance from speed and time, and applies the
            ACSM walking or running metabolic equation. Results are estimates for comparison,
            not readings from your treadmill or body.
          </p>
          <p className="source-list">
            Method references: the{" "}
            <a href="https://acsm.org/commonly-used-equations-provided-on-exams/" target="_blank" rel="noreferrer">
              American College of Sports Medicine (ACSM), Guidelines for Exercise Testing and
              Prescription, 12th edition, Appendices C and D
            </a>
            , the{" "}
            <a href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8" target="_blank" rel="noreferrer">
              NIST unit conversion table
            </a>
            , and a{" "}
            <a href="https://pubmed.ncbi.nlm.nih.gov/26679617/" target="_blank" rel="noreferrer">
              peer-reviewed walking-equation comparison
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
