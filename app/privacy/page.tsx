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
      <p className="eyebrow">Last updated August 10, 2026</p>
      <h1>Privacy Policy</h1>
      <h2>Calculator inputs</h2>
      <p>
        Speed, pace, incline, weight, and duration are processed only in your browser. The
        calculator does not send or save those values, and it has no account or database.
      </p>
      <h2>Analytics status</h2>
      <p>
        Google Analytics is disabled in the current preview because no Measurement ID is
        configured. Calculator values are not analytics events or event parameters. Analytics
        will not be enabled until the privacy and consent decision is reviewed for the intended
        audience and region.
      </p>
      <h2>Cookies and hosting</h2>
      <p>
        The site does not set a visitor cookie for calculator use. The optional owner-only
        internal-traffic marker is inactive while analytics is disabled. The hosting provider
        may process ordinary request information, such as IP address, browser type, and request
        time, to deliver and secure the static files.
      </p>
      <h2>Retention and contact</h2>
      <p>
        Treadmill Lab retains no calculator submissions. A public privacy contact is not yet
        configured for this preview; the Contact page will be updated before a public inbox or
        analytics service is activated.
      </p>
    </article>
  );
}
