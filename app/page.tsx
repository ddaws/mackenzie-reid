import Kicker from '@/components/Kicker';
import PieceRow from '@/components/PieceRow';
import NoteForm from '@/components/NoteForm';
import { getPieceList } from '@/lib/content';
import { withBasePath } from '@/lib/site';

export default function Home() {
  const pieces = getPieceList('landing');

  return (
    <main>
      <section className="relative aspect-video w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath('/images/hero.jpg')}
          alt="Two silver rings, freshly made"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(74,59,46,0) 35%, rgba(43,33,22,0.78) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 px-6 py-16 text-center text-cream md:px-12">
          <div className="mb-[10px] font-script text-[30px] text-gold">
            a little shop, a lot of heart
          </div>
          <h1 className="mx-auto max-w-[720px] font-serif text-[32px] font-medium leading-[1.2] md:text-[48px]">
            Every piece has a story. Here are a few of them.
          </h1>
        </div>
      </section>

      <section
        id="gallery"
        className="mx-auto flex max-w-[1100px] flex-col gap-[72px] px-6 pt-[120px] pb-[60px] md:gap-[120px] md:px-12"
      >
        {pieces.map((piece, index) => (
          <PieceRow key={piece.slug} piece={piece} index={index} />
        ))}
      </section>

      <section className="bg-band px-6 py-[100px] text-center md:px-12">
        <div className="mx-auto max-w-[480px]">
          <Kicker className="mb-[10px] text-[26px]">say hello</Kicker>
          <h2 className="mb-4 font-serif text-[28px] font-medium">Have a piece in mind?</h2>
          <p className="mb-9 text-[15px] leading-[1.7] text-ink-soft">
            Custom orders, questions about a piece you saw, or just to talk metal. Send a note
            below.
          </p>
          <NoteForm />
        </div>
      </section>
    </main>
  );
}
