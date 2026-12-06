'use client';

import { useEffect, useRef, useState } from 'react';
import { useDemoDismissLayer } from '../components/DemoDismissControls';

export default function DemoStatementMonthSelect({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const menu = useRef(null);
  const selected = options.find(option => option.value === value) ?? options[0];

  useDemoDismissLayer(open, () => setOpen(false), root, 10202);

  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  useEffect(() => {
    if (!open || !menu.current) return;
    const panel = root.current?.closest('[role="dialog"]');
    if (!panel) return;
    const room = panel.getBoundingClientRect().bottom - menu.current.getBoundingClientRect().top - 8;
    menu.current.style.maxHeight = `${Math.max(0, Math.min(480, room))}px`;
  }, [open]);

  return (
    <div ref={root} className={`relative min-w-0 ${open ? 'z-[66]' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen(previous => !previous)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={selected.label}
        className={`statement-select flex w-full min-w-0 items-center justify-between gap-2 bg-elevated px-2 py-1.5 text-sm font-light text-white ring-1 ring-inset transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xcannes-green/20 ${open ? 'rounded-t-[10px] ring-white/10' : 'rounded-[10px] ring-white/[0.06]'}`}
      >
        <span className="min-w-0 text-start leading-tight">{selected.label}</span>
        <svg
          className={`h-3 w-3 shrink-0 text-white/60 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <div
          ref={menu}
          role="listbox"
          className="absolute top-full w-full min-w-[112px] overflow-y-auto overscroll-contain rounded-b-[10px] border border-t-0 border-white/10 bg-elevated shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.06)]"
        >
          {options
            .filter(option => option !== selected)
            .map(option => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected="false"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className="w-full px-3 py-2 text-center text-sm font-light text-white/80 transition-colors hover:bg-white/5"
              >
                {option.label}
              </button>
            ))}
        </div>
      ) : null}
    </div>
  );
}
