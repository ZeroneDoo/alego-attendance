"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { primary, secondary } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
import React, { useState } from "react";
import { X, Save, Network, FileText } from "lucide-react";
import type { Division, CreateDivisionRequest } from "../../data/types/division.type";

interface DivisionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateDivisionRequest) => Promise<void>;
  initialData?: Division | null;
  mode: "create" | "edit";
  isSubmitting?: boolean;
  submitError?: string | null;
}

export default function DivisionFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  mode,
  isSubmitting = false,
  submitError = null,
}: DivisionFormModalProps) {
  const [formData, setFormData] = useState<CreateDivisionRequest>({
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    is_active: initialData?.is_active ?? true,
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <DialogFrame close={onClose} busy={isSubmitting} className="max-w-md">
      {(dismiss) => <div className="flex min-h-0 flex-col overflow-hidden [&>*:first-child]:shrink-0 [&>*:last-child:not(form)]:shrink-0">

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-panel py-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-pale-green text-primary-dark rounded-control">
              <Network className="w-5 h-5" />
            </div>
            <DialogTitle className="font-semibold text-foreground text-section">
              {mode === "create" ? "Tambah Divisi Baru" : "Edit Divisi"}
            </DialogTitle>
          </div>

          <button
            type="button"
            aria-label="Tutup"
            onClick={dismiss}
            disabled={isSubmitting}
            className="p-2 text-muted hover:text-foreground rounded-control hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <div className="p-4 sm:p-panel flex flex-col gap-4 min-h-0 overflow-y-auto">

          {/* Input Nama Divisi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label font-medium text-slate-700">
              Nama Divisi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Network className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                required
                maxLength={255}
                placeholder="Contoh: Divisi Teknologi Informasi"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                disabled={isSubmitting}
                className="w-full pl-10 pr-3.5 py-2 field transition-colors disabled:opacity-60"
              />
            </div>
          </div>

          {/* Textarea Deskripsi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label font-medium text-slate-700">
              Deskripsi
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <Textarea
                rows={3}
                placeholder="Tuliskan deskripsi atau tanggung jawab divisi..."
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                disabled={isSubmitting}
                className="w-full pl-10 pr-3.5 py-2 field transition-colors resize-none disabled:opacity-60"
              />
            </div>
          </div>

          {/* Status Aktif Switch */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Status Aktif
              </span>
              <span className="text-[11px] text-slate-500">
                Divisi aktif dapat digunakan dalam sistem.
              </span>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    is_active: checked,
                  })
                }
                disabled={isSubmitting}
                aria-label="Divisi aktif"
              />
            </label>
          </div>

          {submitError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600">
              {submitError}
            </div>
          )}

          {/* Footer Actions */}
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border bg-muted-surface px-4 py-3">
            <button
              type="button"
              onClick={dismiss}
              disabled={isSubmitting}
              className={secondary}
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={primary}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Menyimpan..." : "Simpan"}</span>
            </button>
          </div>
        </form>
      </div>}
    </DialogFrame>
  );
}