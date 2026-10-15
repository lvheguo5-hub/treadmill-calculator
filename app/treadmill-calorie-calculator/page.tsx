import type { Metadata } from "next";
import Link from "next/link";
import { TreadmillCalculator } from "@/components/TreadmillCalculator";
import { CalorieEstimateTable } from "@/components/TreadmillTables";

export const metadata: Metadata = {
  title: "Treadmill Calorie Calculator",
  description:
    "Estimate treadmill calories from weight, speed, incline, and workout duration with a transparent ACSM-based formula.",
  alternates: { canonical: "/treadmill-calorie-calculator" },
  openGraph: {
    title: "Treadmill Calorie Calculator",
    description:
      "Estimate treadmill calories from weight, speed, incline, and workout duration with a transparent ACSM-based formula.",
    url: "/treadmill-calorie-calculator",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill calorie calculator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Treadmill Calorie Calculator",
    description:
      "Estimate treadmill calories from weight, speed, incline, and workout duration with a transparent ACSM-based formula.",
    images: ["/og-image.png"],
  },
};

export default function TreadmillCalorieCalculatorPage() {
  return (
    <div className="shell page-content">
      <section className="hero hero--tool">
        <p className="eyebrow">Weight + workload + time</p>
        <h1>Treadmill Calorie Calculator</h1>
        <p className="hero__lede">
          Estimate energy use for one treadmill session. Adjust grade to compare like-for-like
          sessions instead of relying on a generic calories-per-hour table.
        </p>
      </section>

      <TreadmillCalculator mode="calories" />

      <article className="guide-grid">
        <section>
          <h2>How it works</h2>
          <p>
            Enter body weight, belt speed or pace, incline, and active minutes. The calculator
            estimates oxygen demand first, then converts that estimate into kilocalories.
          </p>
        </section>
        <section>
          <h2>Formula</h2>
          <p>
            Calories = VO₂ (ml/kg/min) × weight (kg) ÷ 1,000 × 5 × minutes. Select
            Walking or Running to control the equation. The walking equation is intended for
            speeds up to 6 km/h; the running equation is intended for speeds at or above 8 km/h.
            The selected equation stays in use, with a scope warning outside its intended range.
          </p>
          <p className="source-list">
            Source: <a href="https://acsm.org/commonly-used-equations-provided-on-exams/" target="_blank" rel="noreferrer">American College of Sports Medicine (ACSM), Guidelines for Exercise Testing and Prescription, 12th edition, Appendices C and D</a>.
          </p>
        </section>
        <section>
          <h2>Example</h2>
          <p>
            A 70 kg person at 10 km/h for 30 minutes covers 5 km. Adding incline raises the
            equation&apos;s oxygen and calorie estimate while distance stays the same.
          </p>
        </section>
        <section>
          <h2>FAQ</h2>
          <h3>Why is this different from the treadmill display?</h3>
          <p>
            Machines may use different assumptions or sensor inputs. Treat both as estimates,
            especially if the machine does not know your current weight.
          </p>
          <p className="source-list">
            A <a href="https://pubmed.ncbi.nlm.nih.gov/26679617/" target="_blank" rel="noreferrer">peer-reviewed comparison of walking equations</a> documents prediction error and underestimation in generalized equations.
          </p>
        </section>
      </article>

      <section className="content-section">
        <h2>Treadmill calories by speed and incline</h2>
        <p>
          This chart uses the same ACSM equations as the calculator for a 70 kg (154 lb) person
          over 30 minutes. Calories scale with body weight and time, so a 35 kg heavier person
          burns about half again as much, and a 60-minute session doubles each number.
        </p>
        <CalorieEstimateTable />
      </section>

      <article className="guide-grid">
        <section>
          <h2>Why incline matters so much</h2>
          <p>
            In the walking equation, raising the incline from 0% to 10% at 5 km/h more than
            doubles the estimate. That is why a brisk 6 km/h walk at 10% incline burns about as
            much as an 8 km/h run on a flat belt.
          </p>
          <p>
            If you hold the handrails, you carry less of your own weight up the slope, so the real
            cost is lower than any equation shows.
          </p>
        </section>
        <section>
          <h2>Why your treadmill console shows a different number</h2>
          <p>
            Many consoles use their own formula and a default body weight unless you enter yours.
            Some count total calories, including what you would burn at rest, while others count
            only the extra calories from exercise.
          </p>
          <p>
            Use one method consistently to compare sessions, rather than mixing numbers from the
            console, a watch, and this page.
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
