"use client";

import { X, Users, Mail, Phone, Calendar, Briefcase, Building, Shield, CheckCircle2, XCircle } from "lucide-react";
import type { Employee } from "../../data/types/employee.type";

interface EmployeeDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
}

export default function EmployeeDetailModal({
  isOpen,
  onClose,
  employee,
}: EmployeeDetailModalProps) {
  if (!isOpen || !employee) return null;

  const date = new Date(employee.join_date ?? "");

  const formattedDate = !isNaN(date?.getTime())
    ? date?.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : "-";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-slate-900 text-base">Detail Karyawan</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content (Scrollable) */}
        <div className="p-6 flex flex-col gap-5 text-sm overflow-y-auto">
          {/* Top Profile Summary */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-lg">
                {employee.user.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{employee.user.name}</h3>
                <span className="font-mono text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                  {employee.employee_code}
                </span>
              </div>
            </div>
            <div>
              {employee.user.is_active ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                  <XCircle className="w-3.5 h-3.5" /> Inactive
                </span>
              )}
            </div>
          </div>

          {/* Bagian 1: Akun Login (Users) */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              1. Informasi Akun (Users)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2.5 text-slate-600">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="truncate">
                  <span className="text-[10px] text-slate-400 block">Email Login</span>
                  <span className="text-xs font-semibold text-slate-800">{employee.user.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Shield className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Role Akses</span>
                  <span className="text-xs font-semibold text-slate-800 capitalize">{employee.user.role}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bagian 2: Data Kepegawaian (Employees) */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              2. Data Kepegawaian (Employees)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2.5 text-slate-600">
                <Building className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Divisi</span>
                  <span className="text-xs font-semibold text-slate-800">{employee.division?.name}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Posisi / Jabatan</span>
                  <span className="text-xs font-semibold text-slate-800">{employee.position || "-"}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">No. Telepon</span>
                  <span className="text-xs font-semibold text-slate-800 font-mono">{employee.phone || "-"}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Tanggal Bergabung</span>
                  <span className="text-xs font-semibold text-slate-800">{formattedDate || "-"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
