"use client";

import { useId, useRef, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "./button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";

import { dialogSizes as sizes } from "./Modal";

type Props = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  size?: keyof typeof sizes;
  busy: boolean;
  disabled?: boolean;
  close: () => void;
  submit: (form: HTMLFormElement) => Promise<void>;
  children: ReactNode;
};

export function FormDialog({title,description,icon:Icon,size="lg",busy,disabled,close,submit,children}: Props) {
  const formId = useId();
  const submitting = useRef(false);
  return <Dialog open onOpenChange={open=>{if (!open && !busy && !submitting.current) close();}}>
    <DialogContent className={sizes[size]} {...(!description ? {"aria-describedby":undefined} : {})}
      onInteractOutside={event=>event.preventDefault()}
      onEscapeKeyDown={event=>{if (busy || submitting.current || event.isComposing || event.repeat) event.preventDefault();}}>
      <DialogHeader busy={busy}>
        {Icon && <span className="rounded-control bg-accent p-2 text-accent-foreground"><Icon size={20} aria-hidden/></span>}
        <div className="min-w-0 self-center">
          <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
          {description && <DialogDescription className="line-clamp-2 wrap-anywhere text-sm text-muted-foreground">{description}</DialogDescription>}
        </div>
      </DialogHeader>
      <form id={formId} aria-busy={busy} className="min-h-0 flex-auto space-y-4 overflow-y-auto overscroll-contain p-4 text-sm sm:px-6"
        onInvalidCapture={event=>{
          const first=event.currentTarget.querySelector("input:invalid, select:invalid, textarea:invalid");
          if(first && first===event.target) first.scrollIntoView({block:"nearest"});
        }}
        onSubmit={async event=>{
          event.preventDefault();
          event.stopPropagation();
          if (busy || disabled || submitting.current) return;
          submitting.current=true;
          try { await submit(event.currentTarget); }
          finally { submitting.current=false; }
        }}>
        {children}
      </form>
      <DialogFooter>
        <DialogClose asChild><Button variant="secondary" disabled={busy}>Batal</Button></DialogClose>
        <Button type="submit" form={formId} loading={busy} disabled={disabled}>Simpan</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
