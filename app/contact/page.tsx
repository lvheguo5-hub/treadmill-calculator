import type { Metadata } from "next";
import { contactEmail, siteConfig } from "@/lib/site";

const description = "Contact information and availability for Treadmill Lab.";

export const metadata: Metadata = {
  title: "Contact",
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Treadmill Lab",
    description,
    url: "/contact",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Contact Treadmill Lab" }],
  },
  twitter: { card: "summary_large_image", title: "Contact Treadmill Lab", description, images: ["/og-image.png"] },
};

export default function ContactPage() {
  return (
    <article className="trust-page">
      <p className="eyebrow">Questions and corrections</p>
      <h1>Contact {siteConfig.name}</h1>
      {contactEmail ? (
        <p>
          Email: <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </p>
      ) : (
        <p>
          A public support inbox has not been configured for this preview. If the project
          owner shared the preview with you directly, reply through that same channel.
        </p>
      )}
      <h2>Useful reports</h2>
      <p>
        When a public contact channel is available, useful reports will include the page,
        unit system, expected result, and observed result. Do not include health records or
        other sensitive personal information.
      </p>
    </article>
  );
}
