import assert from "node:assert/strict";
import test from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { percent, calendarLabel, distribution, personalLabel, trend } from "../features/dashboard/presentation/attendanceDashboard.ts";
import { nextMidnight, watchDayChange } from "../features/attendance/presentation/attendance.ts";
import { dailyTotals } from "../features/attendance/presentation/monitoring.ts";
import { actionFor, summary } from "../features/attendance/presentation/attendance.ts";
import { attendanceKeys, invalidateAttendance } from "../features/attendance/presentation/hooks/attendance.keys.ts";
import { pageAccess } from "../lib/navigation.ts";

const day = { date: "2026-12-31", checked_in: 7, checked_out: 4, awaiting_check_out: 3, no_check_in: 12 };

test("WIB rollover reconciles on resume once even with a delayed timer and restores listeners", t => {
  let now = nextMidnight(day.date) - 100;
  t.mock.method(Date, "now", () => now);
  const browser = new EventTarget();
  let delayed;
  browser.setTimeout = callback => { delayed = callback; return 1; };
  browser.clearTimeout = () => {};
  globalThis.window = browser;
  globalThis.document = new EventTarget();
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  let calls = 0;
  const unsubscribe = watchDayChange(day.date, () => calls++);
  unsubscribe();
  const cleanup = watchDayChange(day.date, () => calls++);
  browser.dispatchEvent(new Event("focus"));
  assert.equal(calls, 0);
  now += 300000;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls, 1);
  browser.dispatchEvent(new Event("pageshow"));
  delayed();
  cleanup();
  assert.equal(calls, 1);
});

test("dashboard status segments partition the active population exactly once", () => {
  const [total, checkedIn] = dailyTotals(day);
  assert.equal(total, 19);
  assert.equal(checkedIn, 7);
  const groups = distribution(day);
  assert.deepEqual(groups.map(g => g.count), [4, 3, 12]);
  assert.equal(groups.reduce((sum, group) => sum + group.count, 0), total);
  assert.deepEqual(distribution({ checked_out: 0, awaiting_check_out: 0, no_check_in: 0 }).map(g => g.count), [0, 0, 0]);
});

test("daily trend preserves real zeros and leaves future values unavailable", () => {
  const points = trend([{ date: "2026-12-30", checked_in: 0 }, day,
    { date: "2027-01-01", checked_in: 0 }], day.date);
  assert.deepEqual(points.map(p => p.count), [0, 7, null]);
  assert.equal(nextMidnight(day.date), Date.parse("2026-12-31T17:00:00Z"));
});

test("personal labels and links follow the attendance page states and calendar", () => {
  const entry = { attendance_date: day.date, check_in_at: "2026-12-31T10:00:00+07:00", status: "checked_in" };
  const done = { ...entry, status: "completed", check_out_at: "2026-12-31T15:00:00+07:00" };
  for (const [attendance, label, action] of [[null, "Belum check-in", "check-in"],
    [entry, "Belum check-out", "check-out"], [done, "Selesai", null]]) {
    assert.equal(personalLabel(attendance), label);
    assert.equal(actionFor({ attendance, date: day.date }), action);
  }
  assert.deepEqual(summary([entry, { ...done, attendance_date: "2026-12-30" }]), [2, 1, 1]);
  for (const role of ["employee", "admin", "super_admin"]) {
    assert.equal(pageAccess("/attendance", role), "available");
    assert.equal(pageAccess("/employees", role), role === "employee" ? "denied" : "available");
  }
});

test("dashboard queries reuse cached data until attendance mutation invalidates the owner", async () => {
  const client = new QueryClient();
  const keys = [attendanceKeys.today(3), attendanceKeys.calendar(3, "2026-12"),
    attendanceKeys.history(3, { page: 1, per_page: 10 })];
  const admin = attendanceKeys.monitoring(1, { per_page: 1 });
  client.setQueryData(admin, day);
  let calls = 0;
  const load = () => Promise.all(keys.map(queryKey => client.fetchQuery({
    queryKey, queryFn: async () => ++calls, staleTime: 300000,
  })));
  await load();
  await load();
  assert.equal(calls, 3);
  await invalidateAttendance(client, 3);
  await load();
  assert.equal(calls, 6);
  assert.equal(client.getQueryState(admin).isInvalidated, false);
  client.clear();
});

test("Operator workspace and account management are isolated",()=>{
  assert.equal(pageAccess("/dashboard","operator"),"available");
  for (const section of ["traffic","performance","health","anomalies"]) {
    const path = "/monitoring/" + section;
    assert.equal(pageAccess(path,"operator"),"available");
    for (const role of ["super_admin","admin","employee"]) assert.equal(pageAccess(path,role),"denied");
  }
  assert.equal(pageAccess("/audit-trail","operator"),"available");
  for(const path of ["/employees","/divisions","/settings","/attendance","/daily-reports","/activities","/targets","/reports"]) assert.equal(pageAccess(path,"operator"),"denied");
  for(const role of ["employee","admin","operator"]) assert.equal(pageAccess("/accounts",role),"denied");
  assert.equal(pageAccess("/accounts","super_admin"),"denied");
});

test("mandatory metrics distinguish unavailable values, voluntary attendance and leave",()=>{
  assert.equal(percent(null),"—");
  assert.equal(percent(0),"0%");
  assert.equal(percent(88.89),"88,89%");
  assert.equal(calendarLabel(false,"Hari perusahaan"),"Hari libur · Hari perusahaan");
  assert.deepEqual(dailyTotals({population:100,checked_in:2,checked_out:1,no_check_in:0}),[100,2,1,0]);
  assert.equal(actionFor({date:"2031-01-09",leave:"sick",attendance:null}),null);
});
