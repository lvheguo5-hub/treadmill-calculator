import type { Metadata } from "next";
import Link from "next/link";
import { TreadmillCalculator } from "@/components/TreadmillCalculator";
import { PaceConversionTable } from "@/components/TreadmillTables";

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
        <h2>Treadmill pace chart: mph to min/mile and min/km</h2>
        <p>
          Find your belt speed in the left column to read the matching pace per mile, pace per
          kilometer, and how long a 5K takes at that speed. Every row uses the same conversion as
          the calculator above, so the chart and the tool always agree.
        </p>
        <p>
          For every 0.1 mph step from 1.0 to 12.0 mph and a metric table, see the{" "}
          <Link href="/treadmill-pace-conversion-chart">Treadmill Pace Conversion Chart</Link>.
        </p>
        <PaceConversionTable />
      </section>

      <article className="guide-grid">
        <section>
          <h2>Reading the chart for a workout</h2>
          <p>
            Pick your goal pace first, then look up the belt speed to type into the console. For a
            10:00 min/mile easy run, set 6.0 mph. For a 5K in under 25 minutes, you need about
            7.5 mph, which is 8:00 min/mile.
          </p>
          <p>
            Interval sessions work the same way: look up one speed for the fast repeats and a
            slower speed for the recovery jogs, and write both down before you start.
          </p>
          <p>
            Want to know roughly how many steps a session adds up to? Try the{" "}
            <Link href="/treadmill-steps-calculator">Treadmill Steps Calculator</Link>.
          </p>
        </section>
        <section>
          <h2>Why the same pace can feel different</h2>
          <p>
            Pace on a treadmill is set by the belt, so it stays perfectly even. Outdoors you push
            against air and change speed on hills and corners, which is why an outdoor run at the
            same pace often feels a little harder.
          </p>
          <p>
            Many runners add a small incline, often 1%, to make flat treadmill running feel closer
            to running outside. This changes effort but not the belt distance or the pace shown in
            the chart.
          </p>
        </section>
        <section>
          <h2>Is my treadmill speed accurate?</h2>
          <p>
            Consoles are not always calibrated, and a watch indoors guesses distance from arm
            swing because GPS cannot follow a run that stays in one place. When the two disagree,
            neither number is automatically right.
          </p>
          <p>
            To check a machine, mark the belt, measure its full length, then count how many times
            the mark passes in one minute at a set speed. Belt length times revolutions per minute
            gives the real speed.
          </p>
        </section>
        <section>
          <h2>More pace questions</h2>
          <h3>How do I convert km/h to mph?</h3>
          <p>Divide km/h by 1.609344. For example, 10 km/h is about 6.2 mph.</p>
          <h3>What pace is 7 mph?</h3>
          <p>7 mph is 8:34 per mile, or 5:20 per kilometer.</p>
        </section>
      </article>

      <section className="content-section">
        <h2>Other treadmill tools</h2>
        <nav className="inline-links" aria-label="Other treadmill tools">
          <Link href="/treadmill-calorie-calculator">Calorie calculator</Link>
          <Link href="/treadmill-pace-calculator">Pace calculator</Link>
          <Link href="/treadmill-incline-calculator">Incline calculator</Link>
          <Link href="/treadmill-steps-calculator">Steps calculator</Link>
        </nav>
      </section>
    </div>
  );
}
