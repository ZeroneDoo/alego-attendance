import test from "node:test";
import assert from "node:assert/strict";
import {
  monday, shiftDate, employeeSearch, initialFilters, monitoringParams,
  updateFilters, dailyTotals, cellLabel,
} from "../features/attendance/presentation/monitoring.ts";

test("weekly navigation uses Monday and preserves dates across calendar boundaries", () => {
  assert.equal(monday("2025-01-01"), "2024-12-30");
  assert.equal(monday("2025-01-05"), "2024-12-30");
  assert.equal(monday("2025-01-06"), "2025-01-06");
  assert.equal(shiftDate("2025-01-03", -7), "2024-12-27");
  assert.equal(shiftDate("2024-02-23", 7), "2024-03-01");
  assert.equal(shiftDate("2024-02-26", 3), "2024-02-29");
});

test("daily totals exclude overlapping categories and ignore page size", () => {
  const day = { checked_in: 20, checked_out: 17, no_check_in: 7, awaiting_check_out: 3 };
  assert.deepEqual(dailyTotals(day), [27, 20, 17, 7]);
});

test("records and sparse cells map to neutral labels", () => {
  assert.equal(cellLabel(undefined, false), "Tanpa catatan");
  assert.equal(cellLabel(undefined, true), "Mendatang");
  assert.equal(cellLabel({ status: "checked_in" }, false), "Belum keluar");
  assert.equal(cellLabel({ status: "completed" }, false), "Selesai");
});

test("pages preserve filters and changing population resets a dependent employee", () => {
  const selected = { ...initialFilters, employee_id: 32, division_id: 2 };
  const next = updateFilters(selected, { page: 3 });
  assert.deepEqual(monitoringParams(next, "2024-03-01"), {
    ...selected, week_start: "2024-02-26", page: 3,
  });
  assert.equal(updateFilters(next, {}).page, 1);
  assert.equal(updateFilters(next, { per_page: 25 }).employee_id, 32);
  assert.equal(updateFilters(next, { account_status: "all" }).employee_id, undefined);
  assert.equal(updateFilters(next, { division_id: 1 }).page, 1);
});

test("only the master data query searches names, limited to employees", () => {
  const filters = { ...initialFilters, division_id: 2 };
  assert.deepEqual(employeeSearch(filters, "  Sari "), {
    search: "Sari", status: "active", role: "employee", division_id: "2", per_page: 10,
  });
  assert.equal("search" in monitoringParams(filters, "2026-12-15"), false);
});
