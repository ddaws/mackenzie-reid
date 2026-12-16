import type { Metadata } from 'next';
import Kicker from '@/components/Kicker';
import PillLink from '@/components/PillLink';
import { ROUTES, withBasePath } from '@/lib/site';

export const metadata: Metadata = { title: 'About' };

const STEPS = [
  {
    number: '01',
    title: 'Sketch',
    body: "Pencil and paper first, always, even for the pieces I've made a dozen times before.",
  },
  {
    number: '02',
    title: 'Shape',
    body: 'Saw, hammer, solder, repeat. Slowly, and usually with a little trial and error.',
  },
  {
    number: '03',
    title: 'Finish',
    body: 'Polish, inspect, and pack by hand before it leaves the studio.',
  },
];

export default function AboutPage() {
  return (
    <main>
      <header className="mx-auto max-w-[640px] px-12 pt-[60px] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath('/images/about-portrait.jpg')}
          alt="Mackenzie, portrait"
          className="mx-auto mb-8 h-[220px] w-[220px] rounded-full object-cover"
        />
        <Kicker className="mb-[10px] text-[26px]">the person behind it</Kicker>
        <h1 className="mb-7 font-serif text-[38px] font-medium">About Mackenzie</h1>
      </header>

      <div className="mx-auto max-w-[640px] px-12 pt-0 pb-[100px] text-base leading-[1.8] text-ink-soft">
        <p className="mb-6">
          I started making jewelry on the kitchen table, bending wire while something else was in
          the oven. Ten years later the table&apos;s become a proper bench, but the instinct
          hasn&apos;t changed. I still sketch before I solder, and I still like it best when a
          piece looks like a person made it.
        </p>
        <p>
          I work mostly in sterling silver and gold vermeil, and everything is cut, shaped, and
          finished by hand in my small studio. No casting, no outsourcing, just one piece at a
          time. If something takes a little longer than it should, it&apos;s usually because I
          kept fussing with it until it felt right.
        </p>
      </div>

      <div className="bg-band px-12 py-[100px] text-center">
        <p className="mx-auto max-w-[620px] font-serif text-2xl leading-[1.6] italic">
          &ldquo;I make jewelry the way I&apos;d want to receive it, with real care and someone
          specific in mind.&rdquo;
        </p>
        <p className="mt-5 text-sm text-ink-soft">Mackenzie Reid</p>
      </div>

      <div className="mx-auto flex max-w-[900px] flex-wrap gap-12 px-12 py-[100px]">
        {STEPS.map((step) => (
          <div key={step.number} className="flex-[1_1_220px]">
            <Kicker className="mb-2 text-2xl">{step.number}</Kicker>
            <h3 className="mb-[10px] font-serif text-[19px] font-medium">{step.title}</h3>
            <p className="text-sm leading-[1.7] text-ink-soft">{step.body}</p>
          </div>
        ))}
      </div>

      <div className="px-12 pb-[100px] text-center">
        <PillLink href={ROUTES.commissions}>Say hello</PillLink>
      </div>
    </main>
  );
}
