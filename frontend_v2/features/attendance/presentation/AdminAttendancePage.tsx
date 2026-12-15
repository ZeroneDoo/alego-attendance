"use client";

import React, { useState } from "react";
import {
	Search,
	SlidersHorizontal,
	Calendar,
	Download,
	CheckCircle2,
	Clock,
	FileMinus2,
	XCircle,
	X,
} from "lucide-react";
import { AttendanceStatus, EmployeeAttendanceRow } from "../data/types/attendance.type";

// Urutan hari: Senin (Monday) s/d Minggu (Sunday); Sabtu & Minggu libur ("weekend")
const MOCK_ADMIN_ATTENDANCE: EmployeeAttendanceRow[] = [
	{
		employee_id: "1",
		name: "Dianne Russell",
		position: "UI/UX Designer",
		division: "Design",
		avatar_initial: "DR",
		records: [
			{ date: "2026-11-16", dayNumber: 16, dayName: "Monday", status: "late", duration: "4j 36m" },
			{ date: "2026-11-17", dayNumber: 17, dayName: "Tuesday", status: "leave" },
			{ date: "2026-11-18", dayNumber: 18, dayName: "Wednesday", status: "present", duration: "8j 39m" },
			{ date: "2026-11-19", dayNumber: 19, dayName: "Thursday", status: "present", duration: "Aktif" },
			{ date: "2026-11-20", dayNumber: 20, dayName: "Friday", status: "present", duration: "8 Jam" },
			{ date: "2026-11-21", dayNumber: 21, dayName: "Saturday", status: "weekend" },
			{ date: "2026-11-22", dayNumber: 22, dayName: "Sunday", status: "weekend" },
		],
	},
	{
		employee_id: "2",
		name: "Bessie Cooper",
		position: "Product Designer",
		division: "Product",
		avatar_initial: "BC",
		records: [
			{ date: "2026-11-16", dayNumber: 16, dayName: "Monday", status: "present", duration: "8 Jam" },
			{ date: "2026-11-17", dayNumber: 17, dayName: "Tuesday", status: "present", duration: "8 Jam" },
			{ date: "2026-11-18", dayNumber: 18, dayName: "Wednesday", status: "absent" },
			{ date: "2026-11-19", dayNumber: 19, dayName: "Thursday", status: "present", duration: "Aktif" },
			{ date: "2026-11-20", dayNumber: 20, dayName: "Friday", status: "late", duration: "6j 24m" },
			{ date: "2026-11-21", dayNumber: 21, dayName: "Saturday", status: "weekend" },
			{ date: "2026-11-22", dayNumber: 22, dayName: "Sunday", status: "weekend" },
		],
	},
	{
		employee_id: "3",
		name: "Brooklyn Jones",
		position: "Marketing Officer",
		division: "Marketing",
		avatar_initial: "BJ",
		records: [
			{ date: "2026-11-16", dayNumber: 16, dayName: "Monday", status: "present", duration: "8j 12m" },
			{ date: "2026-11-17", dayNumber: 17, dayName: "Tuesday", status: "late", duration: "3j 45m" },
			{ date: "2026-11-18", dayNumber: 18, dayName: "Wednesday", status: "present", duration: "8 Jam" },
			{ date: "2026-11-19", dayNumber: 19, dayName: "Thursday", status: "leave" },
			{ date: "2026-11-20", dayNumber: 20, dayName: "Friday", status: "present", duration: "8 Jam" },
			{ date: "2026-11-21", dayNumber: 21, dayName: "Saturday", status: "weekend" },
			{ date: "2026-11-22", dayNumber: 22, dayName: "Sunday", status: "weekend" },
		],
	},
];

export default function AdminAttendanceView() {
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedDate, setSelectedDate] = useState("2026-11-19");
	const [activeStatusFilters, setActiveStatusFilters] = useState<AttendanceStatus[]>([
		"present",
		"late",
		"leave",
		"absent",
	]);

	const toggleFilter = (status: AttendanceStatus) => {
		setActiveStatusFilters((prev) =>
			prev.includes(status)
				? prev.filter((item) => item !== status)
				: [...prev, status]
		);
	};

	const filteredEmployees = MOCK_ADMIN_ATTENDANCE.filter((emp) =>
		emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
		emp.position.toLowerCase().includes(searchQuery.toLowerCase())
	);

	const renderCellBadge = (status: AttendanceStatus, duration?: string) => {
		if (!activeStatusFilters.includes(status) && status !== "weekend") {
			return <span className="text-[11px] text-slate-300">-</span>;
		}

		switch (status) {
			case "present":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
						<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
						<span>{duration || "Hadir"}</span>
					</span>
				);
			case "late":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200/70">
						<Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
						<span>{duration || "Terlambat"}</span>
					</span>
				);
			case "leave":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200/70">
						<FileMinus2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
						<span>Izin / Cuti</span>
					</span>
				);
			case "absent":
				return (
					<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/70">
						<XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
						<span>Tidak Hadir</span>
					</span>
				);
			default:
				return null;
		}
	};

	const daysHeader = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

	return (
		<div className="flex flex-col gap-5">
			{/* Top Header */}
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
				<div>
					<h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
						Absensi Karyawan
					</h1>
					<p className="text-xs sm:text-sm text-slate-500 mt-0.5">
						Analisis data kehadiran dan riwayat absensi karyawan.
					</p>
				</div>

				<button
					type="button"
					onClick={() => alert("Mengunduh laporan absensi...")}
					className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium rounded-xl shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
				>
					<Download className="w-4 h-4" />
					<span>Unduh Laporan</span>
				</button>
			</div>

			{/* 4 Summary Cards */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col gap-3">
					<div className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
						<CheckCircle2 className="w-4 h-4 text-emerald-600" />
						<span>Hadir Hari Ini</span>
					</div>
					<div className="flex items-baseline justify-between">
						<span className="text-2xl font-bold text-slate-900">40</span>
						<span className="text-xs text-slate-400">124 Karyawan Tersisa</span>
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col gap-3">
					<div className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
						<Clock className="w-4 h-4 text-amber-500" />
						<span>Terlambat Masuk</span>
					</div>
					<div className="flex items-baseline justify-between">
						<span className="text-2xl font-bold text-slate-900">26</span>
						<span className="text-xs text-slate-400">12 Karyawan Tepat Waktu</span>
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col gap-3">
					<div className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
						<FileMinus2 className="w-4 h-4 text-purple-600" />
						<span>Izin / Cuti</span>
					</div>
					<div className="flex items-baseline justify-between">
						<span className="text-2xl font-bold text-slate-900">04</span>
						<span className="text-xs text-slate-400">Izin Disetujui</span>
					</div>
				</div>

				<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col gap-3">
					<div className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
						<XCircle className="w-4 h-4 text-rose-600" />
						<span>Tidak Hadir</span>
					</div>
					<div className="flex items-baseline justify-between">
						<span className="text-2xl font-bold text-slate-900">01</span>
						<span className="text-xs text-slate-400">Tanpa Keterangan</span>
					</div>
				</div>
			</div>

			{/* Search, Filter Chips & Date Picker */}
			<div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col gap-3">
				<div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
					{/* Search Input */}
					<div className="relative w-full md:max-w-xs">
						<Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
						<input
							type="text"
							placeholder="Cari nama atau posisi karyawan..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
						/>
					</div>

					{/* Right Controls: Filter & Date */}
					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={() =>
								setActiveStatusFilters(["present", "late", "leave", "absent"])
							}
							className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
						>
							<SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
							<span>Reset Filter ({activeStatusFilters.length})</span>
						</button>

						<div className="relative flex items-center">
							<Calendar className="w-3.5 h-3.5 absolute left-3 text-slate-500 pointer-events-none" />
							<input
								type="date"
								value={selectedDate}
								onChange={(e) => setSelectedDate(e.target.value)}
								className="pl-8 pr-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 cursor-pointer"
							/>
						</div>
					</div>
				</div>

				{/* Active Filter Chips */}
				<div className="flex flex-wrap items-center gap-2">
					{(
						[
							{ key: "present", label: "Hadir" },
							{ key: "late", label: "Terlambat" },
							{ key: "leave", label: "Izin / Cuti" },
							{ key: "absent", label: "Tidak Hadir" },
						] as { key: AttendanceStatus; label: string }[]
					).map((chip) => {
						const isActive = activeStatusFilters.includes(chip.key);
						return (
							<button
								key={chip.key}
								type="button"
								onClick={() => toggleFilter(chip.key)}
								className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${isActive
									? "bg-slate-100 text-slate-700 border border-slate-200"
									: "bg-white text-slate-400 border border-dashed border-slate-200"
									}`}
							>
								<span>{chip.label}</span>
								{isActive && <X className="w-3 h-3 text-slate-500" />}
							</button>
						);
					})}
				</div>
			</div>

			{/* Weekly Attendance Matrix Table */}
			<div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left border-collapse min-w-[900px]">
						<thead>
							<tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500">
								<th className="py-3.5 px-4 w-56 sticky left-0 bg-slate-50 z-10 border-r border-slate-200/60">
									Karyawan
								</th>
								{daysHeader.map((day) => (
									<th
										key={day}
										className="py-3.5 px-3 font-semibold text-slate-600 border-r border-slate-100 last:border-r-0"
									>
										{day}
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-200/80 text-sm">
							{filteredEmployees.map((emp) => (
								<tr key={emp.employee_id} className="hover:bg-slate-50/40 transition-colors">
									{/* Kolom Karyawan */}
									<td className="py-3.5 px-4 sticky left-0 bg-white z-10 border-r border-slate-200/60">
										<div className="flex items-center gap-3">
											<div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
												{emp.avatar_initial}
											</div>
											<div>
												<div className="font-semibold text-slate-900 text-xs sm:text-sm">
													{emp.name}
												</div>
												<div className="text-[11px] text-slate-400">
													{emp.position}
												</div>
											</div>
										</div>
									</td>

									{/* 7 Sel Kotak Harian */}
									{emp.records.map((rec) => {
										const isWeekend = rec.status === "weekend";
										return (
											<td
												key={rec.date}
												style={
													isWeekend
														? {
															backgroundImage:
																"repeating-linear-gradient(-45deg, #f8fafc, #f8fafc 6px, #f1f5f9 6px, #f1f5f9 12px)",
														}
														: undefined
												}
												className="p-2.5 h-20 align-top border-r border-slate-100 last:border-r-0 min-w-[125px]"
											>
												<div className="flex flex-col justify-between h-full gap-2">
													<span className="text-[11px] font-medium text-slate-400">
														{rec.dayNumber}
													</span>
													<div>{renderCellBadge(rec.status, rec.duration)}</div>
												</div>
											</td>
										);
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}