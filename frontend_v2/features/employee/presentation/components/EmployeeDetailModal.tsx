"use client";

import { secondary } from "@/components/ui/button";
import Image from "next/image";
import { avatarPath } from "../../data/avatar";
import { DialogTitle } from "@/components/ui/dialog";
import { DialogFrame } from "@/components/ui/Modal";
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
  const avatar = avatarPath(employee.avatar);

  const date = new Date(employee.join_date ?? "");

  const formattedDate = !isNaN(date?.getTime())
    ? date?.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : "-";

  return (
    <DialogFrame close={onClose} className="max-w-lg">
      {(dismiss) => <div className="flex min-h-0 flex-col overflow-hidden [&>*:first-child]:shrink-0 [&>*:last-child:not(form)]:shrink-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-panel py-3 border-b border-border bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-pale-green text-primary-dark rounded-control">
              <Users className="w-5 h-5" />
            </div>
            <DialogTitle className="font-semibold text-foreground text-section">Detail Karyawan</DialogTitle>
          </div>
          <button
            aria-label="Tutup"
            onClick={dismiss}
            className="p-2 text-muted hover:text-foreground rounded-control hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content (Scrollable) */}
        <div className="p-4 sm:p-panel flex flex-col gap-5 text-sm overflow-y-auto">
          {/* Top Profile Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
            <div className="flex min-w-0 items-center gap-3 wrap-anywhere">
              <div className="relative size-12 shrink-0 rounded-full bg-pale-green text-primary-dark font-semibold flex items-center justify-center text-lg">
                {employee.user.name.charAt(0)}
                {avatar && <Image key={avatar} src={avatar} alt="" width={48} height={48} unoptimized
                  className="absolute inset-0 size-full rounded-full bg-pale-green object-cover"
                  onError={event => { event.currentTarget.hidden = true; }} />}
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-base">{employee.user.name}</h3>
                <span className="font-mono text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                  {employee.employee_code}
                </span>
              </div>
            </div>
            <div>
              {employee.user.is_active ? (
                <span className="badge gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                </span>
              ) : (
                <span className="badge gap-1 bg-slate-100 text-slate-600 border border-slate-200">
                  <XCircle className="w-3.5 h-3.5" /> Inactive
                </span>
              )}
            </div>
          </div>

          {/* Bagian 1: Akun Login (Users) */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary-dark">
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
            <span className="text-xs font-semibold uppercase tracking-wide text-primary-dark">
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
