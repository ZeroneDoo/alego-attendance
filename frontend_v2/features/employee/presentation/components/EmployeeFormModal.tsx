"use client";

import React, { useState } from "react";
import { X, Users, Save } from "lucide-react";
import type { CreateEmployeeRequest, Employee } from "../../data/types/employee.type";
import { Division } from "@/features/division/data/types/division.type";

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEmployeeRequest) => Promise<void>;
  initialData?: Employee | null;
  divisions: Division[];
  mode: "create" | "edit";
  isSubmitting?: boolean;
  submitError?: string | null;
}

export default function EmployeeFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  divisions,
  mode,
  isSubmitting = false,
  submitError = null,
}: EmployeeFormModalProps) {
  const initialRole = initialData?.user.role === "admin" ||
    initialData?.user.role === "employee"
    ? initialData.user.role
    : "employee";

  const initialJoinDate = initialData?.join_date
    ? initialData.join_date.split("T")[0]
    : "";

  const [formData, setFormData] = useState<CreateEmployeeRequest>({
    name: initialData?.user.name ?? "",
    email: initialData?.user.email ?? "",
    password: "",
    role: initialRole,
    division_id: initialData?.division?.id ?? "",
    position: initialData?.position ?? "",
    phone: initialData?.phone ?? "",
    avatar: null,
    join_date: initialJoinDate,
    is_active: initialData?.user.is_active ?? true,
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-base">
              {mode === "create" ? "Tambah Karyawan & Akun Baru" : "Edit Karyawan"}
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 overflow-y-auto">

          {/* Section 1: Informasi Akun Login (Tabel Users) */}
          <div className="flex flex-col gap-3 pb-4 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              1. Informasi Akun Login (Users)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Alex Morgan"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={isSubmitting}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Email (Login) <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="alex@worktrack.io"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Password {mode === "create" ? <span className="text-red-500">*</span> : <span className="text-slate-400 font-normal">(Opsional)</span>}
                </label>
                <input
                  type="password"
                  required={mode === "create"}
                  placeholder={mode === "edit" ? "Kosongkan jika tidak diubah" : "••••••••"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Role Akun</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as "admin" | "employee" })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                >
                  <option hidden value="">Pilih Role</option>
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Profil Kepegawaian (Tabel Employees) */}
          <div className="flex flex-col gap-3 pt-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              2. Data Profil Kepegawaian (Employees)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Kode Karyawan <span className="text-slate-400 font-normal">(Otomatis)</span>
                </label>
                <input
                  type="text"
                  disabled
                  value={formData.employee_code}
                  className="w-full px-3.5 py-2 text-sm bg-slate-100 text-slate-500 border border-slate-200 rounded-xl font-mono cursor-not-allowed"
                />
              </div> */}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Divisi</label>
                <select
                  value={formData.division_id ?? ""}
                  onChange={(e) => setFormData({ ...formData, division_id: e.target.value ?? "" })}
                  disabled={isSubmitting}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                >
                  <option hidden value="">Pilih Divisi</option>
                  {divisions.map((division) => (
                    <option key={division.id} value={division.id}>
                      {division.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Posisi / Jabatan</label>
                <input
                  type="text"
                  placeholder="Software Engineer"
                  value={formData.position ?? ""}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">No. Telepon</label>
                <input
                  type="text"
                  placeholder="08123456789"
                  value={formData.phone ?? ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Tanggal Bergabung</label>
                <input
                  type="date"
                  value={formData.join_date ?? ""}
                  onChange={(e) => setFormData({ ...formData, join_date: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Status Aktif Karyawan / User */}
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60 mt-1">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">Status Akun & Karyawan</span>
                <span className="text-[11px] text-slate-500">Non-aktif berarti user tidak bisa login ke sistem.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>

          {submitError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600">
              {submitError}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Menyimpan..." : "Simpan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
