import Link from "next/link";
import Image from "next/image";
import { productRoutes, siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Link className="site-brand" href="/">
          <Image src="/favicon-32x32.png" width={32} height={32} alt="" aria-hidden />
          <span>{siteConfig.name}</span>
        </Link>
        <nav aria-label="Primary navigation">
          {productRoutes.map((route) => (
            <Link href={route.href} key={route.href}>
              {route.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
