import type { Metadata } from "next";
import Link from "next/link";
import { StepsCalculator } from "@/components/StepsCalculator";
import {
  StepsPerMinuteTable,
  STEP_TABLE_HEIGHTS_CM,
  STEP_TABLE_MID_HEIGHT_CM,
  TotalStepsTable,
} from "@/components/TreadmillTables";
import { siteConfig } from "@/lib/site";
import {
  estimateTreadmillSteps,
  STEP_LENGTH_FACTORS,
  type ActivityType,
  type SpeedUnit,
} from "@/lib/treadmill-calculations.mjs";

const title = "Treadmill Steps Calculator – Steps per Minute by Speed";
const description =
  "Enter your treadmill speed and time to estimate how many steps you take. Includes a steps-per-minute chart for every speed from 2.0 to 6.0 mph, in mph or km/h.";
const route = "/treadmill-steps-calculator";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: route },
  openGraph: {
    title,
    description,
    url: route,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill Lab steps calculator" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

function estimate(
  speed: number,
  speedUnit: SpeedUnit,
  minutes: number,
  heightCm: number,
  activityType: ActivityType = "walking",
) {
  return estimateTreadmillSteps({
    speed,
    speedUnit,
    durationMinutes: minutes,
    activityType,
    height: heightCm,
    lengthUnit: "cm",
  });
}

const formatCount = (value: number) => value.toLocaleString("en-US");
const [shortCm, midCm, tallCm] = STEP_TABLE_HEIGHTS_CM;

export default function TreadmillStepsCalculatorPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Treadmill Steps Calculator",
    url: new URL(route, `${siteConfig.url}/`).toString(),
    applicationCategory: "HealthApplication",
    operatingSystem: "Any",
    description,
  };

  // Every number in the FAQ comes from the same function as the calculator.
  const speed3Short = estimate(3, "mph", 16, shortCm);
  const speed3Mid = estimate(3, "mph", 16, midCm);
  const speed3Tall = estimate(3, "mph", 16, tallCm);
  const twoMph = estimate(2, "mph", 30, midCm);
  const twoKmh = estimate(2, "kmh", 30, midCm);
  const oneMile = estimate(3, "mph", 20, midCm);
  const oneMileRun = estimate(6, "mph", 10, midCm, "running");
  const measuredExample = estimateTreadmillSteps({
    speed: 3,
    speedUnit: "mph",
    durationMinutes: 16,
    activityType: "walking",
    stepLength: 75,
    lengthUnit: "cm",
  });

  return (
    <div className="shell page-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <section className="hero hero--tool">
        <p className="eyebrow">Speed × time ÷ step length</p>
        <h1>Treadmill Steps Calculator</h1>
        <p className="hero__lede">
          Enter the speed on your treadmill and how long you went to estimate your steps, steps
          per minute, and distance. Use mph or km/h, and your height or your own step length.
        </p>
        <nav className="inline-links" aria-label="Page sections">
          <a href="#steps-per-minute">Steps per minute chart</a>
          <a href="#total-steps">Total steps chart</a>
          <Link href="/">Treadmill calculator</Link>
          <Link href="/treadmill-pace-calculator">Pace calculator</Link>
        </nav>
      </section>

      <StepsCalculator />

      <article className="guide-grid">
        <section>
          <h2>How it works</h2>
          <p>
            Distance is belt speed multiplied by time. Your step length is estimated from your
            height, and steps are the distance divided by that step length. Incline does not
            change the belt distance, so it is not an input here.
          </p>
          <p>
            If you know your own step length, switch on &ldquo;I know my step length&rdquo; and the
            height estimate is ignored.
          </p>
        </section>
        <section>
          <h2>Formula</h2>
          <p>
            Walking step length = height × {STEP_LENGTH_FACTORS.walking}, a common rule of thumb.
            Running step length = height × {STEP_LENGTH_FACTORS.running}, a simple approximation
            we chose because running steps are longer; it is not a published constant.
          </p>
          <p>
            Steps = distance ÷ step length. Steps per minute = belt speed ÷ step length. Unit
            conversion uses exactly 1 mile = 1.609344 kilometers.
          </p>
        </section>
        <section>
          <h2>Example</h2>
          <p>
            Walking at 3 mph for 16 minutes covers {speed3Mid.distance.miles} miles. At {midCm} cm
            tall that is a {speed3Mid.stepLength.centimeters} cm step, or about{" "}
            {formatCount(speed3Mid.steps)} steps ({speed3Mid.stepsPerMinute} per minute).
          </p>
        </section>
        <section>
          <h2>How accurate is it?</h2>
          <p>
            It is an estimate. Real step length changes with speed, stride, fatigue, and the
            person, so actual counts can be higher or lower. For a closer number, count your
            steps over a known distance (or time on the belt) and enter that step length above.
            These are general estimates, not medical advice; see the{" "}
            <Link href="/disclaimer">disclaimer</Link>.
          </p>
        </section>
      </article>

      <section className="content-section" id="steps-per-minute">
        <h2>Steps per minute by treadmill speed</h2>
        <p>
          Find your console speed in the first column and read across for your height. Each
          value comes from the same function as the calculator above. Walking and running use
          different step lengths, so both are shown; pick the one that matches how you move at
          that speed.
        </p>
        <StepsPerMinuteTable activityType="walking" />
        <StepsPerMinuteTable activityType="running" />
      </section>

      <section className="content-section" id="total-steps">
        <h2>Total steps for 10, 20, 30 and 60 minutes</h2>
        <p>
          Totals for a {STEP_TABLE_MID_HEIGHT_CM} cm person. For another height, use the
          calculator above or scale the result: a taller person takes fewer steps over the same
          distance.
        </p>
        <TotalStepsTable activityType="walking" />
        <TotalStepsTable activityType="running" />
      </section>

      <article className="guide-grid">
        <section>
          <h2>Treadmill steps FAQ</h2>
          <h3>How many steps is speed 3 on a treadmill for 16 minutes?</h3>
          <p>
            Walking at 3 mph for 16 minutes is about {formatCount(speed3Mid.steps)} steps for
            someone {midCm} cm tall. At {shortCm} cm it is about {formatCount(speed3Short.steps)},
            and at {tallCm} cm about {formatCount(speed3Tall.steps)}. If your treadmill shows km/h,
            3 km/h is a slower walk, so enter it with km/h selected.
          </p>
          <h3>How many steps if I walk at speed 2.0?</h3>
          <p>
            For 30 minutes at {midCm} cm, 2.0 mph is about {formatCount(twoMph.steps)} steps
            ({twoMph.stepsPerMinute} per minute), while 2.0 km/h is about{" "}
            {formatCount(twoKmh.steps)} ({twoKmh.stepsPerMinute} per minute). Check which unit
            your console uses.
          </p>
        </section>
        <section>
          <h2>More steps questions</h2>
          <h3>How many steps is a mile on a treadmill?</h3>
          <p>
            For a {midCm} cm person, one walked mile is about {formatCount(oneMile.steps)} steps and
            one run mile about {formatCount(oneMileRun.steps)}. Shorter people take more steps
            per mile.
          </p>
          <h3>Can I get a more exact number?</h3>
          <p>
            Yes. Walk a known distance, count your steps, and divide the distance by the count.
            With a 75 cm step, 3 mph for 16 minutes is about {formatCount(measuredExample.steps)}{" "}
            steps. To check belt speed first, see the{" "}
            <Link href="/treadmill-pace-calculator">Treadmill Pace Calculator</Link> or the{" "}
            <Link href="/treadmill-pace-conversion-chart">Treadmill Pace Conversion Chart</Link>.
          </p>
        </section>
      </article>

      <section className="content-section">
        <h2>Other treadmill tools</h2>
        <nav className="inline-links" aria-label="Other treadmill tools">
          <Link href="/">Treadmill calculator</Link>
          <Link href="/treadmill-calorie-calculator">Calorie calculator</Link>
          <Link href="/treadmill-pace-calculator">Pace calculator</Link>
          <Link href="/treadmill-incline-calculator">Incline calculator</Link>
        </nav>
      </section>
    </div>
  );
}
