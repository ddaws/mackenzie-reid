import InertForm from '@/components/InertForm';

const BUDGET_OPTIONS = [
  'Under $500',
  '$500–1,000',
  '$1,000–2,000',
  '$2,000–5,000',
  '$5,000 and up',
  'Not sure yet',
];

export default function CommissionForm() {
  return (
    <InertForm
      aria-label="Commission inquiry"
      className="mx-auto flex max-w-[560px] flex-col gap-[22px] px-12 pt-10 pb-[140px]"
    >
      <div>
        <label htmlFor="c-email" className="mb-1.5 block text-[13px] text-ink-soft">
          Email
        </label>
        <input
          id="c-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          className="w-full rounded-lg border border-line bg-white px-3.5 py-[13px] text-sm"
        />
      </div>

      <div>
        <label htmlFor="c-description" className="mb-1.5 block text-[13px] text-ink-soft">
          What are you picturing?
        </label>
        <textarea
          id="c-description"
          name="description"
          rows={4}
          placeholder="Describe the piece you have in mind: type of jewelry, materials, style..."
          className="w-full rounded-lg border border-line bg-white px-3.5 py-[13px] text-sm"
        />
      </div>

      <div>
        <label htmlFor="c-meaning" className="mb-1.5 block text-[13px] text-ink-soft">
          What does it mean to you?
        </label>
        <textarea
          id="c-meaning"
          name="meaning"
          rows={3}
          placeholder="Who or what it's for, or the story behind it..."
          className="w-full rounded-lg border border-line bg-white px-3.5 py-[13px] text-sm"
        />
      </div>

      <div>
        <label htmlFor="c-budget" className="mb-1.5 block text-[13px] text-ink-soft">
          Price range
        </label>
        <div className="relative">
          <select
            id="c-budget"
            name="budget"
            className="w-full appearance-none rounded-lg border border-line bg-white px-3.5 py-[13px] text-sm"
          >
            {BUDGET_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 stroke-ink-soft"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      <div>
        <label htmlFor="c-photos" className="mb-1.5 block text-[13px] text-ink-soft">
          Example photos (optional)
        </label>
        <input
          id="c-photos"
          name="photos"
          type="file"
          accept="image/*"
          multiple
          className="w-full rounded-lg border border-line bg-white px-3.5 py-[11px] text-[13px]"
        />
        <p className="mt-1.5 text-xs text-muted">
          Anything close to what you&apos;re picturing helps, even if it&apos;s not jewelry.
        </p>
      </div>

      <button
        type="button"
        className="self-start rounded-full bg-accent px-10 py-4 text-[15px] text-cream"
      >
        Send a note
      </button>
    </InertForm>
  );
}
