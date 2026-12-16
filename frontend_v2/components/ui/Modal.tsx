"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";

export function Modal({ title, close, busy, icon: Icon, children }: {
  icon?: LucideIcon; title: string; close: () => void; busy?: boolean; children: ReactNode;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={e => {
    e.preventDefault();
    if (!busy) close();
  }} className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg overscroll-contain rounded-2xl bg-white text-slate-900 shadow-xl backdrop:bg-slate-900/40">
    <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
      <h2 id={titleId} className="flex items-center gap-3 font-semibold">{Icon && <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><Icon size={20} aria-hidden /></span>}{title}</h2>
      <button aria-label="Tutup" disabled={busy} className="rounded-lg p-2 hover:bg-slate-100" onClick={close}><X size={18}/></button>
    </header>
    <div className="space-y-4 p-4 sm:p-5">{children}</div>
    {Icon && <footer className="flex justify-end border-t border-slate-100 bg-slate-50 px-6 py-3.5"><button type="button" onClick={close} className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium shadow-xs hover:bg-slate-100">Tutup</button></footer>}
  </dialog>;
}
