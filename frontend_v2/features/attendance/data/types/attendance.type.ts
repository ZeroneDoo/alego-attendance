export type UserRole = "super_admin" | "admin" | "employee";

export type AttendanceStatus =
    | "present"   // Hadir tepat waktu / durasi normal (Hijau/Emerald)
    | "late"      // Terlambat / durasi kurang (Kuning/Amber)
    | "leave"     // Cuti / Izin (Ungu)
    | "absent"    // Tidak hadir / Alpha (Merah)
    | "holiday"   // Libur Nasional
    | "weekend";  // Hari libur / akhir pekan (Arsir abu-abu)

export interface AttendanceDetailData {
    dateStr: string; // Format: "YYYY-MM-DD"
    dayNumber: number;
    status?: AttendanceStatus;
    checkIn?: string | null;
    checkOut?: string | null;
    photoUrl?: string | null;
    address?: string | null;
    note?: string;
    holidayName?: string;
}

export interface DailyAttendanceRecord {
    date: string;
    dayNumber: number;
    dayName: string;
    status: AttendanceStatus;
    duration?: string;
    checkIn?: string;
    checkOut?: string;
    holidayName?: string;
}

export interface EmployeeAttendanceRow {
    employee_id: string;
    name: string;
    position: string;
    division: string;
    avatar_initial: string;
    records: DailyAttendanceRecord[];
}