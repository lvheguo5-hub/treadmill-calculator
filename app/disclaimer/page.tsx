import type { Metadata } from "next";

const description = "Important limits of Treadmill Lab pace, incline, and calorie estimates.";

export const metadata: Metadata = {
  title: "Disclaimer",
  description,
  alternates: { canonical: "/disclaimer" },
  openGraph: {
    title: "Treadmill Lab Disclaimer",
    description,
    url: "/disclaimer",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill Lab disclaimer" }],
  },
  twitter: { card: "summary_large_image", title: "Treadmill Lab Disclaimer", description, images: ["/og-image.png"] },
};

export default function DisclaimerPage() {
  return (
    <article className="trust-page">
      <p className="eyebrow">Read before using a result</p>
      <h1>Disclaimer</h1>
      <p>
        Treadmill Lab results are general estimates. These estimates are not medical advice,
        diagnosis, exercise clearance, a training prescription, or a measurement of your body.
      </p>
      <h2>Formula limits</h2>
      <p>
        Pace and distance depend on the speed and time entered. Calorie and oxygen-demand
        results use generalized ACSM equations and cannot account for individual movement
        economy, fitness, age, health, treadmill calibration, handrail use, temperature, or
        every other factor that changes actual energy use.
      </p>
      <p>
        The calculator does not infer your gait from belt speed. You select Walking or Running,
        and that explicit choice controls the equation. The walking equation is intended for
        speeds up to 6 km/h (approximately 3.73 mph); the running equation is intended for speeds
        at or above 8 km/h (approximately 4.97 mph). A result outside the selected equation&apos;s
        intended range shows a scope warning rather than silently switching formulas.
      </p>
      <p>
        The displayed ±10% calorie band is illustrative, not a statistical confidence interval.
      </p>
      <h2>Safety</h2>
      <p>
        Stop exercise and seek appropriate professional help if you feel unwell. Follow your
        treadmill manufacturer&apos;s limits and safety instructions. Ask a qualified clinician
        about medical conditions, symptoms, exercise clearance, or individualized advice.
      </p>
    </article>
  );
}
