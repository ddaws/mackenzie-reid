import type { Metadata } from 'next';
import Kicker from '@/components/Kicker';
import PieceRow from '@/components/PieceRow';
import { getPieceList } from '@/lib/content';

export const metadata: Metadata = { title: 'Gallery' };

export default function GalleryPage() {
  const pieces = getPieceList('gallery');

  return (
    <main>
      <header className="mx-auto max-w-[780px] px-12 pt-10 pb-20 text-center">
        <Kicker className="mb-2 text-[28px]">the gallery</Kicker>
        <h1 className="font-serif text-[40px] leading-[1.25] font-medium">
          Every piece, in one place.
        </h1>
      </header>

      <div className="mx-auto flex max-w-[1100px] flex-col gap-[72px] px-12 pb-[60px] md:gap-[130px]">
        {pieces.map((piece, index) => (
          <PieceRow key={piece.slug} piece={piece} index={index} effects />
        ))}
      </div>
    </main>
  );
}
