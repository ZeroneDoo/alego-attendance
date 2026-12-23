"use client";

import { secondary } from "@/components/ui/Button";
import { DialogFrame } from "@/components/ui/Modal";
import { AlertTriangle, Archive } from "lucide-react";
import type { Employee } from "../../data/types/employee.type";

interface EmployeeArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  employee: Employee | null;
  isArchiving?: boolean;
  archiveError?: string | null;
}

export default function EmployeeArchiveModal({
  isOpen,
  onClose,
  onConfirm,
  employee,
  isArchiving = false,
  archiveError = null,
}: EmployeeArchiveModalProps) {
  if (!isOpen || !employee) return null;

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <DialogFrame close={onClose} busy={isArchiving} className="max-w-sm">
      {(dismiss, titleId) => <div className="flex max-h-[90dvh] flex-col overflow-y-auto text-center p-6 gap-4">
        <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="flex flex-col gap-1">
          <h3 id={titleId} className="font-semibold text-foreground text-section">{employee.archived_at?"Pulihkan":"Arsipkan"} profil?</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Ubah status profil{" "}
            <span className="font-semibold text-slate-800">
              &quot;{employee.user.name}&quot;
            </span>
            ? Riwayat dan status akun tetap tersimpan.
          </p>
        </div>

        {archiveError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600">
            {archiveError}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={dismiss}
            disabled={isArchiving}
            className={secondary + " flex-1"}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isArchiving}
            className="flex-1 flex min-h-control items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-control shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{isArchiving ? "Menyimpan…" : employee.archived_at?"Pulihkan":"Arsipkan"}</span>
          </button>
        </div>
      </div>}
    </DialogFrame>
  );
}
