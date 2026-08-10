import type { Metadata } from "next";

const description = "How Treadmill Lab handles calculator inputs, analytics, and cookies.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Treadmill Lab Privacy Policy",
    description,
    url: "/privacy",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill Lab privacy" }],
  },
  twitter: { card: "summary_large_image", title: "Treadmill Lab Privacy Policy", description, images: ["/og-image.png"] },
};

export default function PrivacyPage() {
  return (
    <article className="trust-page">
      <p className="eyebrow">Last updated August 11, 2026</p>
      <h1>Privacy Policy</h1>
      <h2>Calculator inputs</h2>
      <p>
        Speed, pace, incline, weight, and duration are processed only in your browser. The
        calculator does not send or save those values, and it has no account or database.
      </p>
      <h2>Analytics status</h2>
      <p>
        Google Analytics is configured but does not load until you choose <strong>Allow
        analytics</strong> in the on-page control. Before that choice, the site sends no Google
        Analytics request and sets no Google Analytics cookie. Calculator values are never
        analytics events or event parameters. Google Signals and advertising-personalization
        signals are disabled.
      </p>
      <h2>Cookies and hosting</h2>
      <p>
        The site stores your analytics choice in browser localStorage. If you allow analytics,
        Google Analytics may set first-party <code>_ga</code> cookies and process ordinary page,
        browser, device, and approximate-location information. Use <strong>Analytics
        settings</strong> to change the choice. The hosting provider may separately process
        ordinary request information, such as IP address, browser type, and request time, to
        deliver and secure the static files.
      </p>
      <h2>Retention and contact</h2>
      <p>
        Treadmill Lab retains no calculator submissions. A public privacy inbox is not yet
        configured; material changes to analytics or data handling will be recorded on this
        page with a new update date.
      </p>
    </article>
  );
}
