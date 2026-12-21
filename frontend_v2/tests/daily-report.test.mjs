import test from "node:test";
import assert from "node:assert/strict";
import { QueryClient } from "@tanstack/react-query";
import { pageAccess } from "../lib/navigation.ts";
import { action, boundary, mutationPolicy, same, valid } from "../features/daily-report/presentation/eligibility.ts";
import { initialFilters, updateFilters } from "../features/attendance/presentation/monitoring.ts";
import { totals, reportLink, validNote, ownsNote, uncertainNote } from "../features/daily-report/presentation/monitoring.ts";
import { reportKeys as keys, access, refreshReports, refreshNotes } from "../features/daily-report/presentation/hooks/report.keys.ts";

const today = {
  date: "2031-01-09", server_now: "2031-01-09T15:59:59+07:00", deadline_at: "2031-01-09T16:00:00+07:00",
  status: "pending", has_checked_in: true, can_submit: true, can_edit: false, report: null,
};
test("optional reporting still requires check-in and an open deadline", () => {
  const optional = { ...today, status: "optional", obligation: "optional" };
  assert.equal(action(optional), "create");
  assert.equal(action({ ...optional, has_checked_in: false }), null);
  assert.equal(action({ ...optional, server_now: today.deadline_at }), null);
  assert.equal(reportLink(optional, false).label, "Buat Laporan");
});

const input = { title: "Judul", description: "Isi" };
const report = { ...input, report_date: today.date, id: 7 };

test("only active employees get personal queries and navigation", () => {
  for (const role of ["employee", "admin", "super_admin"]) {
    const user = { id: 4, role, is_active: true };
    assert.equal(access(user).personal, role === "employee");
    assert.equal(access(user).admin, role !== "employee");
    assert.equal(pageAccess("/daily-reports", role), "available");
    assert.deepEqual(access({ ...user, is_active: false }), { id: 4, personal: false, admin: false });
  }
  assert.equal(access(null).personal, false);
});

test("server flags and exclusive deadline govern writes, history stays read-only", () => {
  assert.equal(action(today), "create");
  assert.equal(action({ ...today, has_checked_in: false }), null);
  assert.equal(action({ ...today, status: "unknown" }), null);
  assert.equal(action({ ...today, server_now: today.deadline_at }), null);
  const edited = { ...today, report, status: "submitted", can_submit: false, can_edit: true };
  assert.equal(action(edited), "update");
  assert.equal(action({ ...edited, can_edit: false }), null);
  assert.equal(action({ ...edited, report: { ...report, report_date: "2031-01-08" } }), null);
  assert.equal(boundary(today), 1000);
  assert.equal(boundary({ ...today, server_now: today.deadline_at }), 8 * 3600000);
  assert.equal(boundary({ ...today, server_now: "2031-01-09T16:59:59Z" }), 1000);
});

test("reconcile persisted content before resend and never retry writes", () => {
  assert.equal(mutationPolicy.retry, false);
  assert.equal(valid(input), true);
  assert.equal(valid({ ...input, title: " " }), false);
  assert.equal(valid({ ...input, description: "x".repeat(10001) }), false);
  assert.equal(same(input, null), false);
  assert.equal(same({ ...input, title: " Judul " }, report), true);
  assert.equal(same({ ...input, description: "Draf" }, report), false);
  assert.equal(action({ ...today, report }), null);
});

test("invalidate only this account's today, history pages and saved detail", async () => {
  const client = new QueryClient();
  const affected = [keys.today(1), keys.history(1, { page: 1 }), keys.history(1, { page: 2, date: today.date }), keys.detail(1, 7)];
  const others = [keys.today(2), keys.history(2, { page: 1 }), keys.detail(1, 8), keys.detail(1, 7, true),
    keys.notes(1, 7, false, { page: 1 }), keys.notes(1, 7, true, { page: 1 })];
  for (const key of [...affected, ...others]) client.setQueryData(key, true);
  assert.equal(client.getQueryCache().getAll().length, affected.length + others.length);
  await refreshReports(client, 1, 7);
  for (const key of affected) assert.ok(client.getQueryState(key).isInvalidated);
  for (const key of others) assert.equal(client.getQueryState(key).isInvalidated, false);
  client.clear();
});

test("monitoring uses filtered server population, unknown and zero remain distinct", () => {
  const summary = { submitted: 4, pending: 1, missed: 0, not_checked_in: 6, unknown: 2 };
  assert.deepEqual(totals({ employees: { total: 13, data: [{}] }, summary }), [13, 4, 1, 0, 6, 2]);
  const empty = Object.fromEntries(Object.keys(summary).map(k => [k, 0]));
  assert.deepEqual(totals({ employees: { total: 0 }, summary: empty }), [0, 0, 0, 0, 0, 0]);
  const previous = { ...initialFilters, date: "2031-01-08", page: 2, employee_id: 8 };
  const next = updateFilters(previous, { division_id: 3, status: "unknown" });
  assert.equal(next.page, 1);
  assert.equal(next.date, previous.date);
  assert.equal(next.employee_id, undefined);
  assert.notDeepEqual(keys.list(3, next, true), keys.list(3, previous, true));
  assert.notDeepEqual(keys.list(3, next, true), keys.list(3, next, false));
  assert.notDeepEqual(keys.list(4, next, true), keys.list(3, next, true));
});

test("dashboard actions follow server eligibility and stale deadline suppression", () => {
  const editable = { ...today, status: "submitted", can_edit: true, report };
  assert.equal(reportLink(today, false).label, "Buat Laporan");
  assert.equal(reportLink(editable, false).label, "Edit Laporan");
  assert.equal(reportLink(editable, true).label, "Lihat Laporan");
  assert.equal(reportLink({ ...editable, can_edit: false }, false).label, "Lihat Laporan");
  for (const status of ["not_checked_in", "missed", "unknown", "exempt"]) {
    assert.equal(reportLink({ ...today, status }, false).label, "Lihat Laporan");
  }
});

test("only active administrative authors can mutate their own feedback", () => {
  const note = { user_id: 9 };
  for (const role of ["admin", "super_admin", "employee"]) {
    assert.equal(ownsNote({ role, id: 9, is_active: true }, note), role !== "employee");
    assert.equal(ownsNote({ role, id: 8, is_active: true }, note), false);
    assert.equal(ownsNote({ role, id: 9, is_active: false }, note), false);
  }
  assert.equal(validNote("  "), false);
  assert.equal(validNote(" unchanged ", "unchanged"), false);
  assert.equal(validNote("a".repeat(5000)), true);
  assert.equal(validNote("a".repeat(5001)), false);
});

test("lost response re-reads active staff notes and only invalidates matching pages", async () => {
  for (const code of [undefined, 408, 502]) assert.equal(uncertainNote(code), true);
  for (const code of [403, 422]) assert.equal(uncertainNote(code), false);
  const { QueryObserver } = await import("@tanstack/react-query");
  const client = new QueryClient();
  const active = keys.notes(2, 7, true, { page: 1 });
  const inactive = keys.notes(2, 7, true, { page: 2 });
  const untouched = [keys.notes(2, 8, true), keys.notes(2, 7, false), keys.notes(1, 7, true), keys.list(2, {}, true)];
  for (const key of [active, inactive, ...untouched]) client.setQueryData(key, "before");
  const observer = new QueryObserver(client, { queryKey: active, staleTime: Infinity, queryFn: async () => "persisted" });
  const stop = observer.subscribe(() => {});
  await refreshNotes(client, 2, 7);
  assert.equal(client.getQueryData(active), "persisted");
  assert.ok(client.getQueryState(inactive).isInvalidated);
  for (const key of untouched) assert.equal(client.getQueryState(key).isInvalidated, false);
  stop();
  client.clear();
});
