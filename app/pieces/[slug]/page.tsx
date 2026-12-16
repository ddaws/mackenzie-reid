import type { Metadata } from 'next';
import Link from 'next/link';
import Kicker from '@/components/Kicker';
import PillLink from '@/components/PillLink';
import { getAllPieces, getPiece } from '@/lib/content';
import { ROUTES, formatPieceNumber, withBasePath } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return getAllPieces().map((piece) => ({ slug: piece.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const piece = getPiece(slug);
  return { title: piece.name };
}

export default async function PiecePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const piece = getPiece(slug);

  return (
    <main>
      <div className="mx-auto max-w-[780px] px-12 pt-4">
        <Link href={ROUTES.gallery} className="text-[13px] text-ink-soft">
          ← Back to the gallery
        </Link>
      </div>

      <header className="mx-auto max-w-[780px] px-12 pt-7 text-center">
        <Kicker className="text-2xl">{`piece no. ${formatPieceNumber(piece.number)}`}</Kicker>
        <h1 className="mt-[10px] font-serif text-[38px] font-medium">{piece.name}</h1>
      </header>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath(piece.image)}
        alt={piece.imageAlt}
        className="mx-auto my-10 aspect-[4/5] max-w-[620px] rounded-[4px] object-cover px-12"
      />

      <div
        data-story
        className="mx-auto max-w-[620px] px-12 pb-[60px] text-base leading-[1.8] text-ink-soft [&_p]:mb-[22px] [&_p:last-child]:mb-0"
        dangerouslySetInnerHTML={{ __html: piece.bodyHtml }}
      />

      <div className="mx-auto flex max-w-[620px] gap-12 border-t border-rule px-12 pt-8 pb-[100px]">
        <div>
          <div className="mb-[6px] text-xs uppercase tracking-[0.06em] text-accent">Material</div>
          <div className="text-[15px] text-ink">{piece.material}</div>
        </div>
        <div>
          <div className="mb-[6px] text-xs uppercase tracking-[0.06em] text-accent">Made</div>
          <div className="text-[15px] text-ink">{piece.made}</div>
        </div>
      </div>

      <div className="bg-band px-12 py-20 text-center">
        <h2 className="mb-5 font-serif text-2xl font-medium">{piece.ctaHeading}</h2>
        <PillLink href={ROUTES.commissions}>Get in touch</PillLink>
      </div>
    </main>
  );
}
