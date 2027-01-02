"use client";

// Adapted from shadcn/ui new-york-v4 Dialog for Alego's existing Motion and native drawers.
import { Dialog as Primitive } from "radix-ui";
import type * as React from "react";
import { X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { usePatterns } from "./motion";

function Dialog({
  ...props
}: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof Primitive.Portal>) {
  return <Primitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof Primitive.Close>) {
  return <Primitive.Close data-slot="dialog-close" {...props} />
}

export { Dialog, DialogTrigger, DialogClose, DialogPortal };
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;

export function openNavigationDrawer(drawer: HTMLDialogElement | null, trigger: HTMLButtonElement) {
  // WebKit does not always focus clicked buttons before showModal saves the return target.
  if (!drawer) return;
  trigger.focus({ preventScroll: true });
  drawer.showModal();
}

// Pointer activation can open a controlled dialog without focusing its button.
let opener: HTMLButtonElement | null = null;

export function captureOverlayOpener(event: React.MouseEvent) {
  const button = event.target instanceof Element ? event.target.closest("button") : null;
  if (!button || button.disabled || document.activeElement === button) return;
  opener = button;
  requestAnimationFrame(() => {
    if (opener === button) opener = null;
  });
}

export function useOverlayFocus() {
  const trigger = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus() {
      // Release the native top layer before Radix focuses its body portal.
      document.querySelector<HTMLDialogElement>('dialog[data-slot="navigation-drawer"][open]')?.close();
      const active = document.activeElement;
      // WebKit can leave focus on the containing Sheet when a child opens.
      trigger.current = active instanceof HTMLElement ? active : null;
      if (opener && active?.contains(opener)) trigger.current = opener;
      opener = null;
    },
    onCloseAutoFocus(event: Event) {
      if (!event.defaultPrevented && trigger.current?.isConnected && trigger.current !== document.body &&
          !trigger.current.closest("dialog:not([open]), [inert], [aria-hidden=true]")) {
        event.preventDefault();
        trigger.current.focus({ preventScroll: true });
      }
    },
  };
}

export function DialogContent({
  children, className, onOpenAutoFocus, onCloseAutoFocus, ...props
}: ComponentProps<typeof Primitive.Content>) {
  const { fade } = usePatterns();
  const focus = useOverlayFocus();
  return (
    <DialogPortal>
      <Primitive.Overlay asChild>
        <motion.div {...fade} data-slot="dialog-overlay" className="fixed inset-0 z-50 bg-slate-900/40" />
      </Primitive.Overlay>
      <Primitive.Content {...props} asChild
        onOpenAutoFocus={event => {
          focus.onOpenAutoFocus();
          onOpenAutoFocus?.(event);
        }}
        onCloseAutoFocus={event => {
          onCloseAutoFocus?.(event);
          focus.onCloseAutoFocus(event);
        }}>
        <motion.div {...fade} data-slot="dialog-content" className={cn(
          "fixed inset-x-0 top-1/2 z-50 mx-auto flex min-h-0 w-[calc(100%-1.5rem)] max-w-lg -translate-y-1/2 flex-col overflow-hidden rounded-modal border border-border bg-card text-card-foreground shadow-xl outline-none",
          "max-h-[calc(100dvh-1.5rem-2*max(env(safe-area-inset-top),env(safe-area-inset-bottom)))]",
          className,
        )}>{children}</motion.div>
      </Primitive.Content>
    </DialogPortal>
  );
}

export function DialogHeader({children, busy}: {children: React.ReactNode; busy?: boolean}) {
  return <div data-slot="dialog-header" className="flex shrink-0 items-start gap-3 border-b border-border p-4 sm:px-6">
    {children}
    <DialogClose disabled={busy} aria-label="Tutup" className="ml-auto rounded-control p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
      <X size={18} aria-hidden />
    </DialogClose>
  </div>;
}

export function DialogFooter({children}: {children: React.ReactNode}) {
  return <div data-slot="dialog-footer" className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-muted-surface px-4 py-3 sm:px-6">
    {children}
  </div>;
}
