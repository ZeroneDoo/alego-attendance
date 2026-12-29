"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "./button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";

type FrameProps = {
  close: () => void;
  busy?: boolean;
  className: string;
  children: (dismiss: () => void) => ReactNode;
  described?: boolean;
};

export function DialogFrame({ close, busy, className, children, described }: FrameProps) {
  function dismiss() {
    if (!busy) close();
  }
  return <Dialog open onOpenChange={open => { if (!open) dismiss(); }}>
    <DialogContent className={className} {...(!described ? {"aria-describedby":undefined} : {})}
      onInteractOutside={event => event.preventDefault()}
      onEscapeKeyDown={event => {
        if (busy || event.repeat || event.isComposing) event.preventDefault();
      }}>
      {children(dismiss)}
    </DialogContent>
  </Dialog>;
}

type ModalProps = {
  description?: string; wide?: boolean; icon?: LucideIcon; title: string;
  close: () => void; busy?: boolean; children: ReactNode;
  footer?: ReactNode; size?: "sm" | "md" | "lg" | "xl" | "2xl";
};

export const dialogSizes = { sm:"max-w-sm", md:"max-w-md", lg:"max-w-lg", xl:"max-w-xl", "2xl":"max-w-2xl" };

export function Modal({ title, close, busy, icon: Icon, description, wide, size, children, footer }: ModalProps) {
  return <DialogFrame close={close} busy={busy} described={!!description}
    className={dialogSizes[size ?? (wide ? "2xl" : "lg")]}>
    {() => <>
      <DialogHeader busy={busy}>
        {Icon && <span className="rounded-control bg-accent p-2 text-accent-foreground"><Icon size={20} aria-hidden /></span>}
        <div className="min-w-0 self-center wrap-anywhere">
          <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
          {description && <DialogDescription className="text-sm text-muted-foreground">{description}</DialogDescription>}
        </div>
      </DialogHeader>
      <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-panel">{children}</div>
      {footer && <DialogFooter>{footer}</DialogFooter>}
    </>}
  </DialogFrame>;
}

export function DetailDialog({ footer, ...props }: ModalProps) {
  return <Modal {...props} footer={<>
    <DialogClose asChild><Button variant="secondary" disabled={props.busy}>Tutup</Button></DialogClose>
    {footer}
  </>} />;
}
