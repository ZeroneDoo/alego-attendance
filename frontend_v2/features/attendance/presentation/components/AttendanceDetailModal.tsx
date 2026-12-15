"use client";

import React from "react";
import {
  X,
  MapPin,
  Clock,
  LogIn,
  LogOut,
  Camera,
  CheckCircle2,
  FileMinus2,
  XCircle,
  Sparkles,
  Calendar as CalendarIcon,
} from "lucide-react";
import type {
  AttendanceDetailData,
  AttendanceStatus,
} from "../../data/types/attendance.type";
import Image from "next/image";

interface AttendanceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  detail: AttendanceDetailData | null;
}

function renderStatusBadge(status?: AttendanceStatus) {
  switch (status) {
    case "present":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Hadir
        </span>
      );
    case "late":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80">
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          Terlambat
        </span>
      );
    case "leave":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/80">
          <FileMinus2 className="w-3.5 h-3.5 text-purple-600" />
          Izin / Cuti
        </span>
      );
    case "absent":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          Tidak Hadir
        </span>
      );
    case "holiday":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200/80">
          <Sparkles className="w-3.5 h-3.5 text-sky-600" />
          Libur Nasional
        </span>
      );
    case "weekend":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          Libur Akhir Pekan
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
          Belum Ada Data
        </span>
      );
  }
}

export default function AttendanceDetailModal({
  isOpen,
  onClose,
  detail,
}: AttendanceDetailModalProps) {
  if (!isOpen || !detail) return null;

  const formattedCheckIn =
    detail.checkIn && detail.checkIn.trim() !== "" ? detail.checkIn : "-";
  const formattedCheckOut =
    detail.checkOut && detail.checkOut.trim() !== "" ? detail.checkOut : "-";
  const formattedAddress =
    detail.address && detail.address.trim() !== ""
      ? detail.address
      : "Alamat absensi tidak tercatat";

  const formattedDateLabel = detail.dateStr
    ? new Date(`${detail.dateStr}T00:00:00`).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    : `Tanggal ${detail.dayNumber}`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                Detail Absensi
              </h2>
              <p className="text-[11px] text-slate-500 capitalize">
                {formattedDateLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-5 flex flex-col gap-4 overflow-y-auto">
          {/* Foto Absensi */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Foto Absensi
            </span>
            <div className="w-full h-48 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden flex items-center justify-center">
              {detail.photoUrl ? (
                <Image
                  src={detail.photoUrl}
                  alt={`Foto absensi ${formattedDateLabel}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 text-slate-400 p-4 text-center">
                  <div className="p-3 bg-white rounded-full border border-slate-200/80">
                    <Camera className="w-5 h-5 text-slate-400" />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    Tidak ada foto absensi
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Status Kehadiran */}
          <div className="flex items-center justify-between p-3 bg-slate-50/80 rounded-xl border border-slate-200/70">
            <span className="text-xs font-semibold text-slate-600">
              Status
            </span>
            {renderStatusBadge(detail.status)}
          </div>

          {/* Jam Check In & Check Out */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                <span>Jam Check In</span>
              </div>
              <span className="text-base font-bold font-mono text-slate-900">
                {formattedCheckIn}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <LogOut className="w-3.5 h-3.5 text-amber-600" />
                <span>Jam Check Out</span>
              </div>
              <span className="text-base font-bold font-mono text-slate-900">
                {formattedCheckOut}
              </span>
            </div>
          </div>

          {/* Alamat Absen */}
          <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Alamat Absen</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {formattedAddress}
            </p>
          </div>

          {/* Keterangan Tambahan (Jika ada) */}
          {(detail.note || detail.holidayName) && (
            <div className="text-xs text-slate-600 bg-emerald-50/50 border border-emerald-200/60 rounded-xl p-3">
              <span className="font-semibold text-slate-800">Keterangan: </span>
              <span>{detail.holidayName || detail.note}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}