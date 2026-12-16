import type { Metadata } from 'next';
import CommissionForm from '@/components/CommissionForm';
import Kicker from '@/components/Kicker';

export const metadata: Metadata = { title: 'Commissions' };

export default function CommissionsPage() {
  return (
    <main>
      <header className="mx-auto max-w-[560px] px-12 pt-[100px] pb-6 text-center">
        <Kicker className="mb-3 text-[30px]">say hello</Kicker>
        <h1 className="mb-5 font-serif text-[32px] font-medium">Have a piece in mind?</h1>
        <p className="text-[15px] leading-[1.7] text-ink-soft">
          Custom orders, questions about a piece you saw in the gallery, or just to talk metal. I
          read every message myself.
        </p>
      </header>

      <CommissionForm />
    </main>
  );
}
