"use client";

import React, { useState, useMemo } from "react";
import {
	Calendar as CalendarIcon,
	CheckCircle2,
	Clock,
	FileMinus2,
	XCircle,
	LogIn,
	Sparkles,
} from "lucide-react";
import type { AttendanceDetailData, AttendanceStatus } from "../data/types/attendance.type";
import AttendanceDetailModal from "./components/AttendanceDetailModal";

interface CalendarDayCell {
	dayNumber: number | null;
	dateStr?: string;
	status?: AttendanceStatus;
	checkIn?: string | null;
	checkOut?: string | null;
	photoUrl?: string | null;
	address?: string | null;
	note?: string;
	holidayName?: string;
}

interface HolidayEntry {
	date: string;
	name: string;
}

const HATCHED_BG_STYLE: React.CSSProperties = {
	backgroundImage:
		"repeating-linear-gradient(-45deg, #f8fafc, #f8fafc 6px, #f1f5f9 6px, #f1f5f9 12px)",
};

const DEFAULT_NATIONAL_HOLIDAYS: HolidayEntry[] = [
	{ date: "2026-11-12", name: "Libur Nasional" },
	{ date: "2026-11-25", name: "Libur Nasional" },
];

export default function EmployeeAttendanceView() {
	const [selectedMonth, setSelectedMonth] = useState("2026-11");
	const [holidays, setHolidays] = useState<HolidayEntry[]>(DEFAULT_NATIONAL_HOLIDAYS);
	const [selectedDetail, setSelectedDetail] = useState<AttendanceDetailData | null>(null);

	const mockMonthlyLogs: Record<
		number,
		{
			status: AttendanceStatus;
			checkIn?: string | null;
			checkOut?: string | null;
			photoUrl?: string | null;
			address?: string | null;
			note?: string;
		}
	> = {
		2: {
			status: "present",
			checkIn: "07:55",
			checkOut: "17:02",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		3: {
			status: "present",
			checkIn: "08:00",
			checkOut: "17:05",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		4: {
			status: "late",
			checkIn: "08:25",
			checkOut: "17:10",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
			note: "Terlambat 25m",
		},
		5: {
			status: "present",
			checkIn: "07:50",
			checkOut: "17:00",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		6: {
			status: "present",
			checkIn: "07:58",
			checkOut: "17:01",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		9: {
			status: "present",
			checkIn: "07:52",
			checkOut: "17:04",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		10: {
			status: "leave",
			checkIn: null,
			checkOut: null,
			note: "Cuti Tahunan",
		},
		11: {
			status: "present",
			checkIn: "07:59",
			checkOut: "17:00",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		13: {
			status: "present",
			checkIn: "07:48",
			checkOut: "17:12",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		16: {
			status: "present",
			checkIn: "07:56",
			checkOut: "17:03",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		17: {
			status: "late",
			checkIn: "08:15",
			checkOut: "17:05",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
			note: "Terlambat 15m",
		},
		18: {
			status: "present",
			checkIn: "07:55",
			checkOut: "17:00",
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
		19: {
			status: "present",
			checkIn: "07:51",
			checkOut: null, // Belum check out -> di modal akan tampil "-"
			photoUrl: null,
			address: "Jl. Margonda Raya No. 12, Kemiri Muka, Kecamatan Beji, Kota Depok, Jawa Barat",
		},
	};

	const holidayMap = useMemo(() => {
		const map = new Map<string, string>();
		holidays.forEach((h) => map.set(h.date, h.name));
		return map;
	}, [holidays]);

	const calendarCells = useMemo(() => {
		const [yearStr, monthStr] = selectedMonth.split("-");
		const year = Number(yearStr);
		const month = Number(monthStr);

		const rawFirstDay = new Date(year, month - 1, 1).getDay();
		const mondayFirstOffset = (rawFirstDay + 6) % 7;
		const totalDaysInMonth = new Date(year, month, 0).getDate();

		const cells: CalendarDayCell[] = [];

		for (let i = 0; i < mondayFirstOffset; i++) {
			cells.push({ dayNumber: null });
		}

		for (let day = 1; day <= totalDaysInMonth; day++) {
			const dateStr = `${yearStr}-${monthStr}-${String(day).padStart(2, "0")}`;
			const currentDayOfWeek = new Date(year, month - 1, day).getDay();
			const isWeekend = currentDayOfWeek === 6 || currentDayOfWeek === 0;
			const holidayName = holidayMap.get(dateStr);
			const log = mockMonthlyLogs[day];

			let status: AttendanceStatus | undefined;
			if (holidayName) {
				status = "holiday";
			} else if (log) {
				status = log.status;
			} else if (isWeekend) {
				status = "weekend";
			}

			cells.push({
				dayNumber: day,
				dateStr,
				status,
				checkIn: log?.checkIn ?? null,
				checkOut: log?.checkOut ?? null,
				photoUrl: log?.photoUrl ?? null,
				address: log?.address ?? null,
				note: log?.note,
				holidayName,
			});
		}

		const trailingEmptyCount = (7 - (cells.length % 7)) % 7;
		for (let i = 0; i < trailingEmptyCount; i++) {
			cells.push({ dayNumber: null });
		}

		return cells;
	}, []);

	const summary = useMemo(() => {
		let present = 0;
		let late = 0;
		let leave = 0;
		let absent = 0;
		let holiday = 0;

		calendarCells.forEach((cell) => {
			if (cell.status === "present") present++;
			if (cell.status === "late") late++;
			if (cell.status === "leave") leave++;
			if (cell.status === "absent") absent++;
			if (cell.status === "holiday") holiday++;
		});

		return { present, late, leave, absent, holiday };
	}, [calendarCells]);

	const handleSelectCell = (cell: CalendarDayCell) => {
		if (cell.dayNumber === null || !cell.dateStr) return;

		setSelectedDetail({
			dateStr: cell.dateStr,
			dayNumber: cell.dayNumber,
			status: cell.status,
			checkIn: cell.checkIn,
			checkOut: cell.checkOut,
			photoUrl: cell.photoUrl,
			address: cell.address,
			note: cell.note,
			holidayName: cell.holidayName,
		});
	};

	const daysOfWeek = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

	return (
		<div className="flex flex-col gap-5">
			{/* Header & Month Picker */}
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
				<div>
					<h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
						Absensi Saya
					</h1>
					<p className="text-xs sm:text-sm text-slate-500 mt-0.5">
						Pantau riwayat kehadiran bulanan dan lakukan presensi harian.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<div className="relative flex items-center">
						<CalendarIcon className="w-4 h-4 absolute left-3 text-emerald-600 pointer-events-none" />
						<input
							type="month"
							value={selectedMonth}
							onChange={(e) => setSelectedMonth(e.target.value)}
							className="pl-9 pr-3 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
						/>
					</div>

					<button
						type="button"
						onClick={() => alert("Check-in berhasil dicatat!")}
						className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium rounded-xl shadow-xs transition-colors cursor-pointer"
					>
						<LogIn className="w-4 h-4" />
						<span>Check In</span>
					</button>
				</div>
			</div>

			{/* Ringkasan Bulanan */}
			<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
					<div>
						<span className="text-xs font-medium text-slate-500 block">Hadir</span>
						<span className="text-2xl font-bold text-slate-900 mt-0.5 block">
							{summary.present} <span className="text-xs font-normal text-slate-400">Hari</span>
						</span>
					</div>
					<div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
						<CheckCircle2 className="w-5 h-5" />
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
					<div>
						<span className="text-xs font-medium text-slate-500 block">Terlambat</span>
						<span className="text-2xl font-bold text-slate-900 mt-0.5 block">
							{summary.late} <span className="text-xs font-normal text-slate-400">Hari</span>
						</span>
					</div>
					<div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
						<Clock className="w-5 h-5" />
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
					<div>
						<span className="text-xs font-medium text-slate-500 block">Izin / Cuti</span>
						<span className="text-2xl font-bold text-slate-900 mt-0.5 block">
							{summary.leave} <span className="text-xs font-normal text-slate-400">Hari</span>
						</span>
					</div>
					<div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
						<FileMinus2 className="w-5 h-5" />
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
					<div>
						<span className="text-xs font-medium text-slate-500 block">Tidak Hadir</span>
						<span className="text-2xl font-bold text-slate-900 mt-0.5 block">
							{summary.absent} <span className="text-xs font-normal text-slate-400">Hari</span>
						</span>
					</div>
					<div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
						<XCircle className="w-5 h-5" />
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between col-span-2 sm:col-span-1">
					<div>
						<span className="text-xs font-medium text-slate-500 block">Libur Nasional</span>
						<span className="text-2xl font-bold text-slate-900 mt-0.5 block">
							{summary.holiday} <span className="text-xs font-normal text-slate-400">Hari</span>
						</span>
					</div>
					<div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
						<Sparkles className="w-5 h-5" />
					</div>
				</div>
			</div>

			{/* Kotak Kalender Bulanan (Tanggal 1 - 31) */}
			<div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
				<div className="overflow-x-auto">
					<div className="min-w-180">
						<div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200">
							{daysOfWeek.map((day) => (
								<div
									key={day}
									className="py-3 px-3 text-xs font-semibold text-slate-600 text-center border-r border-slate-100 last:border-r-0"
								>
									{day}
								</div>
							))}
						</div>

						<div className="grid grid-cols-7">
							{calendarCells.map((cell, idx) => {
								if (cell.dayNumber === null) {
									return (
										<div
											key={`empty-${idx}`}
											style={HATCHED_BG_STYLE}
											className="h-28 p-2.5 border-r border-b border-slate-200/80"
										/>
									);
								}

								const isWeekend = cell.status === "weekend";
								const isHoliday = cell.status === "holiday";

								return (
									<button
										key={cell.dateStr}
										type="button"
										onClick={() => handleSelectCell(cell)}
										style={isWeekend ? HATCHED_BG_STYLE : undefined}
										className={`h-28 p-2.5 flex flex-col justify-between text-left transition-colors border-r border-b border-slate-200/80 cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500/40 ${isHoliday
											? "bg-sky-50/50 hover:bg-sky-50/80"
											: "bg-white hover:bg-slate-50/70"
											}`}
									>
										<div className="flex items-center justify-between gap-1 w-full">
											<span
												className={`text-xs font-bold ${isWeekend
													? "text-slate-400"
													: isHoliday
														? "text-sky-700"
														: "text-slate-700"
													}`}
											>
												{cell.dayNumber}
											</span>
											{isWeekend && (
												<span className="text-[10px] text-slate-400 font-medium">
													Libur
												</span>
											)}
											{isHoliday && (
												<span className="text-[10px] text-sky-600 font-semibold">
													Nasional
												</span>
											)}
										</div>

										<div className="flex flex-col gap-1 w-full">
											{cell.status === "holiday" && (
												<>
													<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-100/80 text-sky-800 border border-sky-200/80 w-fit">
														<Sparkles className="w-3 h-3 text-sky-600" />
														Libur Nasional
													</span>
													{cell.holidayName && (
														<span className="text-[10px] text-sky-700/90 truncate">
															{cell.holidayName}
														</span>
													)}
												</>
											)}

											{cell.status === "present" && (
												<>
													<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70 w-fit">
														<CheckCircle2 className="w-3 h-3 text-emerald-600" />
														Hadir
													</span>
													{cell.checkIn && (
														<span className="text-[10px] font-mono text-slate-500">
															{cell.checkIn} - {cell.checkOut || "-"}
														</span>
													)}
												</>
											)}

											{cell.status === "late" && (
												<>
													<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/70 w-fit">
														<Clock className="w-3 h-3 text-amber-600" />
														Terlambat
													</span>
													<span className="text-[10px] text-amber-700/80 truncate">
														{cell.checkIn} ({cell.note})
													</span>
												</>
											)}

											{cell.status === "leave" && (
												<>
													<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/70 w-fit">
														<FileMinus2 className="w-3 h-3 text-purple-600" />
														Izin / Cuti
													</span>
													{cell.note && (
														<span className="text-[10px] text-slate-500 truncate">
															{cell.note}
														</span>
													)}
												</>
											)}

											{cell.status === "absent" && (
												<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/70 w-fit">
													<XCircle className="w-3 h-3 text-rose-600" />
													Tidak Hadir
												</span>
											)}
										</div>
									</button>
								);
							})}
						</div>
					</div>
				</div>
			</div>

			{/* Modal Detail Absensi saat Kotak Diklik */}
			<AttendanceDetailModal
				isOpen={selectedDetail !== null}
				onClose={() => setSelectedDetail(null)}
				detail={selectedDetail}
			/>
		</div>
	);
}