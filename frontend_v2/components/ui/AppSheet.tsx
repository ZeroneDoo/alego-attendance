"use client";

import type { ReactNode } from "react";
import { Sheet, SheetContent } from "./sheet";
import { useOverlayFocus } from "./dialog";

export function AppSheet({ close, busy, children, className }: {
  close: () => void; busy?: boolean; children: ReactNode; className?: string;
}) {
  const focus = useOverlayFocus();
  return <Sheet open onOpenChange={open => { if (!open && !busy) close(); }}>
    <SheetContent {...focus} aria-describedby={undefined} showCloseButton={false}
      className={className}
      onInteractOutside={event => event.preventDefault()}
      onEscapeKeyDown={event => {
        if (busy || event.isComposing || event.repeat) event.preventDefault();
      }}>
      {children}
    </SheetContent>
  </Sheet>;
}
