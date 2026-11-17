"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import type { Employee } from "../../data/types/employee.type";

interface EmployeeDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  employee: Employee | null;
  isDeleting?: boolean;
  deleteError?: string | null;
}

export default function EmployeeDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  employee,
  isDeleting = false,
  deleteError = null,
}: EmployeeDeleteModalProps) {
  if (!isOpen || !employee) return null;

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm overflow-hidden flex flex-col text-center p-6 gap-4">
        <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="font-bold text-slate-900 text-base">Hapus Karyawan?</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Apakah Anda yakin ingin menghapus data karyawan{" "}
            <span className="font-semibold text-slate-800">
              &quot;{employee.user.name}&quot;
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
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isDeleting ? "Menghapus..." : "Ya, Hapus"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
