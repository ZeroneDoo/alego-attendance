
"use client";

import { secondary } from "@/components/ui/Button";
import { DialogFrame } from "@/components/ui/Modal";
import { AlertTriangle, Trash2 } from "lucide-react";
import type { Division } from "../../data/types/division.type";

interface DivisionDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  division: Division | null;
  isDeleting?: boolean;
  deleteError?: string | null;
}

export default function DivisionDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  division,
  isDeleting = false,
  deleteError = null,
}: DivisionDeleteModalProps) {
  if (!isOpen || !division) return null;

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <DialogFrame close={onClose} busy={isDeleting} className="max-w-sm">
      {(dismiss, titleId) => <div className="flex max-h-[90dvh] flex-col overflow-y-auto text-center p-6 gap-4">
        <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="flex flex-col gap-1">
          <h3 id={titleId} className="font-semibold text-foreground text-section">
            Hapus Divisi?
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Apakah Anda yakin ingin menghapus divisi{" "}
            <span className="font-semibold text-slate-800">
              &quot;{division.name}&quot;
            </span>
            ? Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>

        {deleteError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600">
            {deleteError}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={dismiss}
            disabled={isDeleting}
            className={secondary + " flex-1"}
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex-1 flex min-h-control items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-control shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isDeleting ? "Menghapus..." : "Ya, Hapus"}</span>
          </button>
        </div>
      </div>}
    </DialogFrame>
  );
}
