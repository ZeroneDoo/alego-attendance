"use client";

import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { animate } from "motion/react";
import { X, type LucideIcon } from "lucide-react";
import { enter, leave } from "./motion";
import { Button } from "./Button";

type DialogProps = {
  close: () => void;
  busy?: boolean;
  className: string;
  children: (dismiss: typeof requestDismiss, titleId: string) => ReactNode;
};

function requestDismiss(event: MouseEvent<HTMLButtonElement>) {
  event.currentTarget.closest("dialog")?.requestClose();
}

function origin(trigger: HTMLElement | null, dialog: HTMLDialogElement) {
  const bounds = trigger?.getBoundingClientRect();
  if (!bounds?.width || !bounds.height || bounds.bottom < 0 || bounds.top > innerHeight) {
    return "scale(0.96)";
  }
  const x = bounds.left + bounds.width / 2 - dialog.offsetLeft - dialog.offsetWidth / 2;
  const y = bounds.top + bounds.height / 2 - dialog.offsetTop - dialog.offsetHeight / 2;
  return "translate(" + x + "px," + y + "px) scale(0.35)";
}

export function DialogFrame({ close, busy, className, children }: DialogProps) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const active = document.activeElement;
    trigger.current = active instanceof HTMLElement && active !== document.body ? active : null;
    dialog.showModal();
    const animation = !matchMedia("(prefers-reduced-motion: reduce)").matches
      ? animate(dialog, { opacity: [0, 1], transform: [origin(trigger.current, dialog), "translate(0px,0px) scale(1)"] }, enter)
      : undefined;
    return () => {
      animation?.cancel();
      dialog.close();
      if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
    };
  }, []);

  function dismiss() {
    const dialog = ref.current;
    if (busy || closing.current || !dialog) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
    closing.current = true;
    dialog.inert = true;
    animate(dialog, { opacity: 0, transform: origin(trigger.current, dialog) }, {
      ...leave, onComplete: () => { if (dialog.isConnected) close(); },
    });
  }

  return <dialog ref={ref} aria-labelledby={titleId} onKeyDown={event => {
    // Native Escape can cancel multiple dialogs opened without user activation.
    if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) dismiss();
  }} onCancel={event => {
    event.stopPropagation();
    event.preventDefault();
    dismiss();
  }} className={"m-auto max-h-[92dvh] w-[calc(100%-2rem)] overscroll-contain rounded-modal bg-card text-foreground shadow-xl backdrop:bg-slate-900/40 " + className}>
    {children(requestDismiss, titleId)}
  </dialog>;
}

export function Modal({ title, close, busy, icon: Icon, description, wide, children }: {
  description?: string; wide?: boolean; icon?: LucideIcon; title: string; close: () => void; busy?: boolean; children: ReactNode;
}) {
  return <DialogFrame close={close} busy={busy} className={wide ? "max-w-2xl" : "max-w-lg"}>
    {(dismiss, titleId) => <>
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && <span className="rounded-control bg-pale-green p-2 text-primary-dark"><Icon size={20} aria-hidden /></span>}
          <div>
            <h2 id={titleId} className="text-section font-semibold">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
          </div>
        </div>
        <button aria-label="Tutup" disabled={busy} className="rounded-control p-2 hover:bg-background" onClick={dismiss}><X size={18}/></button>
      </header>
      <div className="space-y-4 p-4 sm:p-panel">{children}</div>
      {Icon && <footer className="flex justify-end border-t border-border bg-background px-5 py-3">
        <Button variant="secondary" disabled={busy} onClick={dismiss}>Tutup</Button>
      </footer>}
    </>}
  </DialogFrame>;
}
