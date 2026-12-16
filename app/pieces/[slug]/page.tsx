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
      <div className="mx-auto max-w-[1100px] px-6 pt-4 md:px-12">
        <Link href={ROUTES.gallery} className="text-[13px] text-ink-soft">
          ← Back to the gallery
        </Link>
      </div>

      <header className="mx-auto max-w-[780px] px-12 pt-7 text-center">
        <Kicker className="text-2xl">{`piece no. ${formatPieceNumber(piece.number)}`}</Kicker>
        <h1 className="mt-[10px] font-serif text-[38px] font-medium">{piece.name}</h1>
      </header>

      <div className="mx-auto flex max-w-[980px] flex-col gap-10 px-12 pt-10 pb-[100px] md:flex-row md:items-start md:gap-16">
        <div className="md:w-[42%] md:shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath(piece.image)}
            alt={piece.imageAlt}
            className="aspect-[4/5] w-full rounded-[4px] object-cover"
          />
          <div className="mt-8 flex gap-12 border-t border-rule pt-6">
            <div>
              <div className="mb-[6px] text-xs uppercase tracking-[0.06em] text-accent">
                Material
              </div>
              <div className="text-[15px] text-ink">{piece.material}</div>
            </div>
            <div>
              <div className="mb-[6px] text-xs uppercase tracking-[0.06em] text-accent">Made</div>
              <div className="text-[15px] text-ink">{piece.made}</div>
            </div>
          </div>
        </div>

        <div
          data-story
          className="text-base leading-[1.8] text-ink-soft [&_p]:mb-[22px] [&_p:last-child]:mb-0 md:flex-1 md:pt-2"
          dangerouslySetInnerHTML={{ __html: piece.bodyHtml }}
        />
      </div>

      <div className="bg-band px-12 py-20 text-center">
        <h2 className="mb-5 font-serif text-2xl font-medium">{piece.ctaHeading}</h2>
        <PillLink href={ROUTES.commissions}>Get in touch</PillLink>
      </div>
    </main>
  );
}
