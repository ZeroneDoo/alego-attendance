"use client";

import { Input } from "@/components/ui/input";
import { NativeSelect as Select } from "@/components/ui/native-select";
import { Checkbox } from "@/components/ui/checkbox";
import { primary, secondary } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
import { CurrentUser } from "@/features/auth/presentation/hooks/useMe";
import React, { useState } from "react";
import {
  X, Mail, UserRound,
  Users,
  Save,
  Building2,
  Briefcase,
  Phone,
  Calendar
} from "lucide-react";
import type { CreateEmployeeRequest, Employee } from "../../data/types/employee.type";
import { Division } from "@/features/division/data/types/division.type";

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEmployeeRequest) => Promise<void>;
  initialData?: Employee | null;
  divisions: Division[];
  loadDivisions?:()=>void;
  mode: "create" | "edit";
  isSubmitting?: boolean;
  submitError?: string | null;
}

export default function EmployeeFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  divisions, loadDivisions,
  mode,
  isSubmitting = false,
  submitError = null,
}: EmployeeFormModalProps) {
  const canAssignAdmin = React.useContext(CurrentUser)?.role === "super_admin";
  const initialJoinDate = initialData?.join_date
    ? initialData.join_date.split("T")[0]
    : "";

  const [formData, setFormData] = useState<CreateEmployeeRequest>({
    name: initialData?.user.name ?? "",
    email: initialData?.user.email ?? "",
    role: initialData?.user.role==="admin"?"admin":"employee",
    is_active: initialData?.user.is_active===false?"0":"1",
    division_id: initialData?.division?.id ?? "",
    position: initialData?.position ?? "",
    phone: initialData?.phone ?? "",
    avatar: null,
    join_date: initialJoinDate,
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <DialogFrame close={onClose} busy={isSubmitting} className="max-w-xl">
      {(dismiss) => <div className="flex min-h-0 flex-col overflow-hidden [&>*:first-child]:shrink-0 [&>*:last-child:not(form)]:shrink-0">

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-panel py-3 border-b border-border bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-pale-green text-primary-dark rounded-control">
              <Users className="w-5 h-5" />
            </div>
            <DialogTitle className="font-semibold text-foreground text-section">
              {mode === "create" ? "Tambah Karyawan" : "Edit Karyawan"}
            </DialogTitle>
          </div>
          <button
            type="button"
            aria-label="Tutup"
            onClick={dismiss}
            disabled={isSubmitting}
            className="p-2 text-muted hover:text-foreground rounded-control hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <div className="p-4 sm:p-panel flex flex-col gap-5 min-h-0 overflow-y-auto">

          <section className="flex flex-col gap-2 text-sm">
            <strong className="text-label text-primary-dark">Akun karyawan</strong>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid min-w-0 gap-1.5 text-label font-medium">Nama lengkap
                <span className="relative"><UserRound size={16} className="absolute left-3 top-3 text-muted"/>
                  <Input name="name" required maxLength={100} className="field w-full pl-10 pr-3" autoComplete="off" value={formData.name} onChange={e=>setFormData({...formData,name:e.target.value})}/>
                </span>
              </label>
              <label className="grid min-w-0 gap-1.5 text-label font-medium">Email Google
                <span className="relative"><Mail size={16} className="absolute left-3 top-3 text-muted"/>
                  <Input name="email" required maxLength={100} type="email" className="field w-full pl-10 pr-3" autoComplete="off" value={formData.email} onChange={e=>setFormData({...formData,email:e.target.value})}/>
                </span>
              </label>
              {canAssignAdmin && <label className="grid gap-1.5 text-label font-medium">Peran
                <Select name="role" className="field px-3" value={formData.role} onChange={e=>setFormData({...formData,role:e.target.value==="admin"?"admin":"employee"})}>
                  <option value="employee">Karyawan</option>
                  <option value="admin">Admin</option>
                </Select>
              </label>}
              <label className="grid gap-1.5 text-label font-medium">Status akun
                <Select name="is_active" className="field px-3" value={formData.is_active} onChange={e=>setFormData({...formData,is_active:e.target.value==="1"?"1":"0"})}>
                  <option value="1">Aktif</option><option value="0">Nonaktif</option>
                </Select>
              </label>
            </div>
            {initialData && formData.email.trim().toLowerCase()!==initialData.user.email.toLowerCase() &&
              <label className="flex items-start gap-2 rounded-control bg-amber-50 p-3 text-xs text-amber-950">
                <Checkbox required key={formData.email}/>Saya sudah memeriksa alamat baru. Tautan Google akan dihapus dan semua sesi dicabut.
              </label>}
            <p className="text-xs text-muted">{initialData?.employee_code || "Kode karyawan dibuat otomatis."}</p>
          </section>
          {formData.role === "employee" && <div className="flex flex-col gap-3 pt-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary-dark">
              Profil kepegawaian
            </span>

            {/* Baris 1: Divisi & Posisi/Jabatan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label font-medium text-slate-700">Divisi</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <Select
                    required aria-label="Divisi" value={formData.division_id ?? ""}
                    onChange={(e) => setFormData({ ...formData, division_id: e.target.value ?? "" })}
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-3.5 py-2 field transition-colors cursor-pointer appearance-none"
                  >
                    <option hidden value="">Pilih Divisi</option>
                    {divisions.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.name}
                      </option>
                    ))}
                  </Select>
                  {loadDivisions&&<button type="button" className="text-xs text-primary-dark" onClick={loadDivisions}>Muat divisi lain</button>}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label font-medium text-slate-700">Posisi / Jabatan</label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="Software Engineer"
                    required aria-label="Jabatan" value={formData.position ?? ""}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-3.5 py-2 field transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Baris 2: No. Telepon & Tanggal Bergabung (Grid 2 Kolom) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label font-medium text-slate-700">No. Telepon</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="08123456789"
                    value={formData.phone ?? ""}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-3.5 py-2 field transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label font-medium text-slate-700">Tanggal Bergabung</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    required aria-label="Tanggal bergabung" value={formData.join_date ?? ""}
                    onChange={(e) => setFormData({ ...formData, join_date: e.target.value })}
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-3.5 py-2 field transition-colors"
                  />
                </div>
              </div>
            </div>

            <label className="grid gap-1 text-label">Avatar (opsional)
              <input type="file" className="field w-full p-2" accept="image/jpeg,image/png,image/webp" onChange={e=>setFormData({...formData,avatar:e.target.files?.[0]})}/>
            </label>
          </div>}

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
