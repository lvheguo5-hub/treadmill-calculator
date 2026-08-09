import Link from "next/link";
import { siteConfig, trustRoutes } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__inner">
        <p>© {new Date().getFullYear()} {siteConfig.name}</p>
        <nav aria-label="Trust and policy pages">
          {trustRoutes.map((route) => (
            <Link href={route.href} key={route.href}>
              {route.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
