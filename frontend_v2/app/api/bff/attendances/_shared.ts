import { NextResponse } from "next/server";

export const personalFilters = ["date", "start_date", "end_date", "week_start", "page", "per_page", "limit"];
export const adminFilters = [...personalFilters, "employee_id", "division_id", "account_status"];
export const uploadFields = ["photo", "latitude", "longitude", "accuracy"];

export function invalidAttendancePath() {
  return NextResponse.json({ success: false, message: "Data tidak ditemukan." }, {
    status: 404, headers: { "Cache-Control": "private, no-store" },
  });
}
