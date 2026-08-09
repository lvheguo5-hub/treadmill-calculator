import Link from "next/link";
import Image from "next/image";
import { siteConfig, trustRoutes } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__inner">
        <p className="site-brand">
          <Image src="/favicon-32x32.png" width={32} height={32} alt="" aria-hidden />
          <span>© {new Date().getFullYear()} {siteConfig.name}</span>
        </p>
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
