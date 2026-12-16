import Link from 'next/link';
import { ROUTES, SITE_NAME } from '@/lib/site';

const NAV_LINKS = [
  { label: 'Gallery', href: ROUTES.gallery },
  { label: 'About', href: ROUTES.about },
  { label: 'Commissions', href: ROUTES.commissions },
];

export default function SiteNav() {
  return (
    <nav className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-y-4 px-6 py-9 md:px-12">
      <Link href={ROUTES.home} className="font-serif text-[26px] font-medium">
        {SITE_NAME}
      </Link>
      <div className="flex gap-8 text-sm">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
