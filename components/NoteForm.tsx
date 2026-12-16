import InertForm from './InertForm';

/**
 * The landing page "say hello" form (spec §5.1 item 4). Used only on `/`.
 */
export default function NoteForm() {
  return (
    <InertForm className="mx-auto flex max-w-[480px] flex-col gap-[18px]" aria-label="Say hello">
      <div>
        <label htmlFor="note-name" className="mb-[6px] block text-[13px] text-ink-soft">
          Name
        </label>
        <input
          id="note-name"
          type="text"
          name="name"
          placeholder="Your name"
          className="w-full rounded-[8px] border border-line bg-cream px-[14px] py-[13px] text-sm"
        />
      </div>
      <div>
        <label htmlFor="note-email" className="mb-[6px] block text-[13px] text-ink-soft">
          Email
        </label>
        <input
          id="note-email"
          type="email"
          name="email"
          placeholder="you@example.com"
          className="w-full rounded-[8px] border border-line bg-cream px-[14px] py-[13px] text-sm"
        />
      </div>
      <div>
        <label htmlFor="note-message" className="mb-[6px] block text-[13px] text-ink-soft">
          Message
        </label>
        <textarea
          id="note-message"
          name="message"
          rows={4}
          placeholder="Tell me what you have in mind..."
          className="w-full resize-y rounded-[8px] border border-line bg-cream px-[14px] py-[13px] text-sm"
        />
      </div>
      <div>
        <button
          type="button"
          className="rounded-full bg-accent px-9 py-[14px] text-sm text-cream"
        >
          Send a note
        </button>
      </div>
    </InertForm>
  );
}
