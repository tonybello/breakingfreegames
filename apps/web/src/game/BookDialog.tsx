import { useState } from "react";
import { BOOK_PAGES, bookClue, type PrisonBreakSave } from "@bfg/shared";
import { ghostButton, primaryButton } from "../styles";

export function BookDialog({ save, onClose }: { save: PrisonBreakSave; onClose: () => void }) {
  const [page, setPage] = useState(0);
  const story = BOOK_PAGES[page];
  const last = page >= BOOK_PAGES.length - 1;
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[90%] w-full max-w-lg overflow-auto rounded-2xl border border-sand/30 bg-panel p-4">
        <div className="flex gap-4">
          <img src="/branding/book-cover.jpg" alt="Breaking Free book cover" className="h-36 w-24 rounded-lg object-cover" />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-sand">Free in-game tool</p>
            <h2 className="text-xl text-white">Book of Freedom</h2>
            <p className="mt-2 text-sm text-mist/75">
              This copy lives in your backpack. Opening it does not buy the book and does not spend POL. While you carry it, a gold ring marks the next step.
            </p>
          </div>
        </div>
        {story && (
          <div className="mt-4">
            <h3 className="text-white">{story.title}</h3>
            <p className="mt-2 text-sm leading-6 text-mist/85">{story.body}</p>
          </div>
        )}
        {last && <p className="mt-4 rounded-xl bg-black/40 p-3 text-sm text-sand">Clue: {bookClue(save)}</p>}
        <div className="mt-4 flex gap-2">
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
          {!last && (
            <button type="button" className={primaryButton} onClick={() => setPage((current) => current + 1)}>
              Next page
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
