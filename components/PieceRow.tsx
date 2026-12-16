import Link from 'next/link';
import Kicker from './Kicker';
import TiltRow from './TiltRow';
import type { Piece } from '@/lib/types';
import { formatPieceNumber, pieceHref, withBasePath } from '@/lib/site';

/**
 * A single piece row shared by the Landing and Gallery pages (spec §5.6).
 * The whole row is one link to the piece's page. Even indexes (0, 2, …)
 * are image-left; odd indexes are image-right at `md` and above. Below
 * `md` rows always stack (spec §3.4).
 *
 * When `effects` is true the row gets the Gallery-only cursor tilt
 * (`TiltRow` + `.tilt-image`) and scroll reveal (`.reveal`); otherwise
 * neither class is present and the link renders as a plain `next/link`.
 */
export default function PieceRow({
  piece,
  index,
  effects = false,
}: {
  piece: Piece;
  index: number;
  effects?: boolean;
}) {
  const reversed = index % 2 === 1;
  const rowClassName = [
    'flex flex-col items-center gap-9 md:items-center md:gap-14',
    reversed ? 'md:flex-row-reverse' : 'md:flex-row',
  ].join(' ');
  const href = pieceHref(piece.slug);

  const row = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath(piece.image)}
        alt={piece.imageAlt}
        className={[
          'aspect-[5/6] w-full shrink-0 rounded-[4px] object-cover md:w-[46%]',
          effects ? 'tilt-image' : '',
        ]
          .join(' ')
          .trim()}
      />
      <div className={['md:flex-1', effects ? 'reveal' : ''].join(' ').trim()}>
        <Kicker className="text-2xl">{`piece no. ${formatPieceNumber(piece.number)}`}</Kicker>
        <h3 className="mt-2 mb-[14px] font-serif text-[26px] font-medium">{piece.name}</h3>
        <p className="text-[15px] leading-[1.7] text-ink-soft">{piece.summary}</p>
        <span className="mt-[18px] block text-[13px] uppercase tracking-[0.06em] text-accent">
          Read the story →
        </span>
      </div>
    </>
  );

  if (effects) {
    return (
      <TiltRow href={href} className={rowClassName} data-piece-row={piece.slug}>
        {row}
      </TiltRow>
    );
  }

  return (
    <Link href={href} className={rowClassName} data-piece-row={piece.slug}>
      {row}
    </Link>
  );
}
