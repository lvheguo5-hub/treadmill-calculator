import { siteConfig } from "@/lib/site";

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };

  return (
    <div className="shell page-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <section className="hero">
        <p className="eyebrow">Fast · Useful · No login</p>
        <h1>{siteConfig.name}</h1>
        <p>{siteConfig.description}</p>
        <a href="#start">Start now</a>
      </section>
      <section id="start" className="panel">
        <h2>One clear core experience</h2>
        <p>Replace this panel with the site&apos;s primary tool or game.</p>
      </section>
    </div>
  );
}
