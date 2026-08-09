import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using this website.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <section className="shell trust-page">
      <h1>Terms of Use</h1>
      <p>REPLACE_BEFORE_LAUNCH: describe the product&apos;s real scope, limitations, acceptable use, and governing terms.</p>
    </section>
  );
}
