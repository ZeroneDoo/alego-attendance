"use client";

import { useRef, type ReactNode } from "react";
import { AlertTriangle, X } from "lucide-react";
import { AlertDialog, AlertDialogContent, AlertDialogCancel, AlertDialogTitle, AlertDialogDescription } from "./alert-dialog";
import { Button } from "./button";
import { DialogFooter, useOverlayFocus } from "./dialog";

export function ConfirmDialog({ title, description, action, confirm, close, busy, disabled, destructive = true, children }: {
  title: string; description: ReactNode; action: string; confirm: () => void | Promise<void>;
  close: () => void; busy?: boolean; disabled?: boolean; destructive?: boolean; children?: ReactNode;
}) {
  const focus = useOverlayFocus();
  const pending = useRef(false);
  function dismiss() {
    if (!busy && !pending.current) close();
  }
  async function run() {
    if (busy || disabled || pending.current) return;
    pending.current = true;
    try { await confirm(); } finally { pending.current = false; }
  }
  return <AlertDialog open onOpenChange={open => { if (!open) dismiss(); }}>
    <AlertDialogContent {...focus} className="flex min-h-0 flex-col gap-0 overflow-hidden rounded-modal bg-card p-0 sm:max-w-md"
      onEscapeKeyDown={event => {
        if (busy || pending.current || event.repeat || event.isComposing) event.preventDefault();
      }}>
      <header className="flex shrink-0 items-center gap-3 border-b border-border p-4">
        <AlertTriangle aria-hidden size={20} className={destructive ? "text-destructive" : "text-primary-dark"}/>
        <AlertDialogTitle className="min-w-0 flex-1 wrap-anywhere text-base">{title}</AlertDialogTitle>
        <Button aria-label="Tutup" size="icon-sm" variant="ghost" disabled={busy} onClick={dismiss}><X /></Button>
      </header>
      <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain p-4 wrap-anywhere">
        <AlertDialogDescription>{description}</AlertDialogDescription>
        {children}
      </div>
      <DialogFooter>
        <AlertDialogCancel variant="secondary" disabled={busy}>Batal</AlertDialogCancel>
        <Button variant={destructive ? "destructive" : "primary"} loading={busy} disabled={disabled} onClick={run}>{action}</Button>
      </DialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
