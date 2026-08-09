import type { Metadata } from "next";

const description = "Terms for using the free Treadmill Lab calculation tools.";

export const metadata: Metadata = {
  title: "Terms of Use",
  description,
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Treadmill Lab Terms of Use",
    description,
    url: "/terms",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Treadmill Lab terms" }],
  },
  twitter: { card: "summary_large_image", title: "Treadmill Lab Terms of Use", description, images: ["/og-image.png"] },
};

export default function TermsPage() {
  return (
    <article className="trust-page">
      <p className="eyebrow">Last updated August 10, 2026</p>
      <h1>Terms of Use</h1>
      <h2>Free calculation service</h2>
      <p>
        Treadmill Lab provides free, browser-based calculation tools as-is. You may use the
        results for personal information and comparison, subject to the limitations described
        on each page and in the Disclaimer.
      </p>
      <h2>No professional relationship</h2>
      <p>
        Using the site does not create a medical, coaching, employment, or other professional
        relationship. You remain responsible for deciding whether an activity is appropriate
        for you and for following treadmill manufacturer instructions.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Do not misuse the site, interfere with its delivery, attempt unauthorized access, or
        present its estimates as measured or guaranteed results. Automated access that degrades
        availability is not permitted.
      </p>
      <h2>Availability and changes</h2>
      <p>
        The site may be corrected, changed, or withdrawn without notice. No guarantee is made
        that it will be uninterrupted, error-free, or suitable for a particular purpose.
      </p>
    </article>
  );
}
