import type { Metadata } from "next";
import Link from "next/link";
import { paceFromSpeed } from "@/lib/treadmill-calculations.mjs";

const title = "Treadmill Pace Conversion Chart: MPH & km/h";
const description =
  "Read treadmill speeds from 1.0 to 12.0 mph in 0.1 mph steps, with km/h, mile pace, and kilometer pace. Includes a metric speed table.";
const route = "/treadmill-pace-conversion-chart";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: route },
  openGraph: {
    title,
    description,
    url: route,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill Lab pace conversion chart" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

const mphSpeeds = Array.from({ length: 111 }, (_, index) => (10 + index) / 10);
const metricSpeeds = Array.from({ length: 16 }, (_, index) => 5 + index);
const kilometersPerMile = 1.609344;

function SpeedTable({ metric = false }: { metric?: boolean }) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={metric ? "Metric pace table" : "MPH pace table"}>
      <table className="data-table">
        <caption>{metric ? "5–20 km/h in 1 km/h steps" : "1.0–12.0 mph in 0.1 mph steps"}; pace in minutes:seconds</caption>
        <thead>
          <tr>
            <th scope="col">{metric ? "km/h" : "mph"}</th>
            <th scope="col">{metric ? "mph" : "km/h"}</th>
            <th scope="col">{metric ? "min/km" : "min/mile"}</th>
            <th scope="col">{metric ? "min/mile" : "min/km"}</th>
          </tr>
        </thead>
        <tbody>
          {(metric ? metricSpeeds : mphSpeeds).map((speed) => {
            const pace = paceFromSpeed(speed, metric ? "kmh" : "mph");
            const convertedSpeed = metric ? speed / kilometersPerMile : speed * kilometersPerMile;
            return (
              <tr key={speed}>
                <th scope="row">{speed.toFixed(1)}</th>
                <td>{convertedSpeed.toFixed(1)}</td>
                <td>{metric ? pace.perKilometer : pace.perMile}</td>
                <td>{metric ? pace.perMile : pace.perKilometer}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function TreadmillPaceConversionChartPage() {
  return (
    <div className="shell page-content">
      <section className="hero hero--tool">
        <p className="eyebrow">Speed and pace at a glance</p>
        <h1>Treadmill Pace Conversion Chart</h1>
        <p className="hero__lede">
          Find the speed shown on your treadmill and read across for its pace per mile and
          per kilometer. No inputs needed.
        </p>
        <nav className="inline-links" aria-label="Chart sections">
          <a href="#mph-chart">MPH chart</a>
          <a href="#metric-chart">km/h chart</a>
          <Link href="/treadmill-pace-calculator">Pace calculator</Link>
        </nav>
      </section>

      <section className="content-section" id="mph-chart">
        <h2>Treadmill mph to pace conversion chart</h2>
        <p>
          Use the first column for your console speed. Converted speeds are rounded to one
          decimal place and paces to the nearest second, using the original speed rather than
          the rounded conversion. For example, 6.0 mph is 10:00 per mile and 6:13 per kilometer.
          On a narrow screen, scroll the table sideways to see every column.
        </p>
        <SpeedTable />
      </section>

      <section className="content-section" id="metric-chart">
        <h2>Treadmill km/h to pace quick chart</h2>
        <p>
          If your console uses kilometers per hour, start here. This table puts kilometer
          pace first: 10 km/h means each kilometer takes 6:00.
        </p>
        <SpeedTable metric />
      </section>

      <article className="guide-grid">
        <section>
          <h2>How mph relates to pace</h2>
          <p>
            Speed measures distance per hour; pace measures minutes per mile or kilometer.
            Divide 60 by mph to get minutes per mile, or by km/h to get minutes per kilometer.
            Higher speed means a smaller pace number. Doubling speed halves the time per mile.
          </p>
          <p>
            Both tables use exactly 1 mile = 1.609344 kilometers and the same pace function
            as our calculator. A pace such as 6:30 means six minutes and thirty seconds,
            not 6.30 decimal minutes.
          </p>
        </section>
        <section>
          <h2>Does incline change the pace reading?</h2>
          <p>
            At a fixed belt speed, changing incline does not change the speed-to-pace conversion.
            The same row still applies. The table describes belt pace, not an effort-adjusted
            outdoor equivalent; it does not estimate how hard that setting will feel.
          </p>
        </section>
        <section>
          <h2>Why treadmill and outdoor pace can differ</h2>
          <p>
            This chart converts the displayed speed; it cannot verify a machine&apos;s calibration.
            Actual belt speed may differ from the console setting. An indoor watch estimates
            distance differently from outdoor GPS, so its pace may also disagree with the console.
          </p>
          <p>
            Outdoors, hills, turns, wind, and changes in speed affect the run. Matching the
            numerical pace does not guarantee the same effort, and there is no single correction
            in this chart that makes every treadmill run equivalent to an outdoor run.
          </p>
        </section>
        <section>
          <h2>Need a speed between rows?</h2>
          <p>
            Use the <Link href="/treadmill-pace-calculator">Treadmill Pace Calculator</Link> to
            enter a specific speed or pace and calculate distance for a workout duration.
            The chart is a quick reference; the calculator handles your own inputs. To turn a
            speed and time into steps, use the{" "}
            <Link href="/treadmill-steps-calculator">Treadmill Steps Calculator</Link>.
          </p>
        </section>
      </article>
    </div>
  );
}
