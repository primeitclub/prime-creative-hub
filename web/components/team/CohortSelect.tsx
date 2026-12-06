'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface CohortSelectProps {
  options: { value: string; label: string }[];
  value: string;
}

// Custom dropdown: a native <select>'s open list is drawn by the OS and can't be styled.
export default function CohortSelect({ options, value }: CohortSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="flex items-center gap-3 shrink-0"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <span
        id="cohort-select-label"
        className="text-lg sm:text-xl font-black uppercase text-[#0AC4D0] tracking-tight"
        style={{ fontFamily: 'var(--font-space-grotesk)' }}
      >
        Year:
      </span>
      <div className="relative" style={{ fontFamily: 'var(--font-mona-sans)' }}>
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="true"
          aria-expanded={open}
          aria-labelledby="cohort-select-label cohort-select-value"
          onClick={() => setOpen((o) => !o)}
          className={`flex items-center gap-3 rounded-lg border bg-[#101B1C] pl-4 pr-3 py-2 text-sm sm:text-base text-[#E2FFFE] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0AC4D0]/30 ${
            open ? 'border-[#0AC4D0]' : 'border-[#164747] hover:border-[#0AC4D0]/60'
          }`}
        >
          <span id="cohort-select-value">{current?.label}</span>
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className={`w-4 h-4 text-[#E2FFFE]/60 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {open && (
          <ul className="absolute right-0 top-full mt-2 z-30 min-w-full overflow-hidden rounded-lg border border-[#164747] bg-[#101B1C] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.6)]">
            {options.map((o) => {
              const selected = o.value === current?.value;
              return (
                <li key={o.value}>
                  <Link
                    href={`/team?year=${o.value}`}
                    scroll={false}
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between gap-4 whitespace-nowrap px-4 py-2 text-sm sm:text-base transition-colors focus:outline-none focus-visible:bg-[#164747]/60 hover:bg-[#164747]/60 ${
                      selected ? 'text-[#0AC4D0]' : 'text-[#E2FFFE]/80 hover:text-[#E2FFFE]'
                    }`}
                  >
                    {o.label}
                    {selected && (
                      <svg aria-hidden viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
