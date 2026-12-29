
"use client";

import { secondary } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
import { X, Network, Calendar, CheckCircle2, XCircle } from "lucide-react";
import type { Division } from "../../data/types/division.type";

interface DivisionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  division: Division | null;
}

export default function DivisionDetailModal({
  isOpen,
  onClose,
  division,
}: DivisionDetailModalProps) {
  if (!isOpen || !division) return null;

  const date = new Date(division.created_at);

  const formattedDate = !isNaN(date.getTime())
    ? date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : "-";

  return (
    <DialogFrame close={onClose} className="max-w-md">
      {(dismiss) => <div className="flex min-h-0 flex-col overflow-hidden [&>*:first-child]:shrink-0 [&>*:last-child:not(form)]:shrink-0">
        <div className="flex items-center justify-between px-4 sm:px-panel py-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-pale-green text-primary-dark rounded-control">
              <Network className="w-5 h-5" />
            </div>
            <DialogTitle className="font-semibold text-foreground text-section">
              Detail Divisi
            </DialogTitle>
          </div>

          <button
            type="button"
            aria-label="Tutup"
            onClick={dismiss}
            className="p-2 text-muted hover:text-foreground rounded-control hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-panel flex min-h-0 flex-col gap-4 overflow-y-auto text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted font-medium uppercase tracking-wide">
              Nama Divisi
            </span>
            <span className="font-semibold text-slate-900 text-base">
              {division.name}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted font-medium uppercase tracking-wide">
              Deskripsi
            </span>
            <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs leading-relaxed">
              {division.description || "Tidak ada deskripsi yang disediakan."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted font-medium uppercase tracking-wide">
                Status
              </span>

              <div>
                {division.is_active ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                    <XCircle className="w-3 h-3" /> Inactive
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted font-medium uppercase tracking-wide">
                Dibuat Pada
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-700 font-medium mt-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formattedDate}
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={dismiss}
            className={secondary}
          >
            Tutup
          </button>
        </div>
      </div>}
    </DialogFrame>
  );
}
