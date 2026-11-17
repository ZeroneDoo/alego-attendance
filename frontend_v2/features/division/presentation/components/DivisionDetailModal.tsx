
"use client";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Network className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-base">
              Detail Divisi
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Nama Divisi
            </span>
            <span className="font-semibold text-slate-900 text-base">
              {division.name}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Deskripsi
            </span>
            <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs leading-relaxed">
              {division.description || "Tidak ada deskripsi yang disediakan."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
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
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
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
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
