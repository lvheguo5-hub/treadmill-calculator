import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy information for this website.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <section className="shell trust-page">
      <h1>Privacy Policy</h1>
      <p>REPLACE_BEFORE_LAUNCH: describe the site&apos;s real data, analytics, cookie, retention, and contact practices.</p>
    </section>
  );
}
