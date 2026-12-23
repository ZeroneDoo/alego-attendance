import test from "node:test";
import assert from "node:assert/strict";
import { pageAccess } from "../lib/navigation.ts";
import {
  actionFor, monthGrid, summary, clock, cameraError, stopCamera, locationData, locationError,
} from "../features/attendance/presentation/attendance.ts";

const date = "2024-02-29";
const checked = { attendance_date: date, check_in_at: "2024-02-28T17:01:00Z", status: "checked_in" };

test("only an explicit empty server record enables check-in", () => {
  assert.equal(actionFor(), null);
  assert.equal(actionFor({ date }), null);
  assert.equal(actionFor({ date, attendance: null }), "check-in");
  for (const leave of ["permission","leave","sick"]) {
    assert.equal(actionFor({ date, attendance: null, leave }), null);
  }
  assert.equal(actionFor({ date, attendance: checked }), "check-out");
  assert.equal(actionFor({ date: "2024-03-01", attendance: checked }), null);
  assert.equal(actionFor({ date, attendance: { ...checked, status: "completed" } }), null);
  assert.match(clock(checked.check_in_at), /^00[.:]01$/);
  assert.equal(clock(null), "—");
});

test("Monday-based calendar handles leap years and year boundaries", () => {
  assert.deepEqual(monthGrid("2024-02"), { key: "2024-02", start: 3, days: 29 });
  assert.equal(monthGrid("2023-02").days, 28);
  assert.equal(monthGrid("2024-01").start, 0);
  assert.equal(monthGrid("2024-09").start, 6);
  assert.equal(monthGrid("2024-12", 1).key, "2025-01");
  assert.equal(monthGrid("2025-01", -1).key, "2024-12");
});

test("sparse records do not produce inferred absences or duplicate totals", () => {
  assert.deepEqual(summary([]), [0, 0, 0]);
  assert.deepEqual(summary([checked, { ...checked, status: "completed" }, { check_in_at: null }]), [2, 1, 1]);
});

test("location accepts zero and low precision but rejects invalid coordinates", () => {
  const zero = { latitude: 0, longitude: 0, accuracy: 0 };
  assert.deepEqual(locationData(zero), zero);
  assert.equal(locationData({ ...zero, accuracy: 1500 }).accuracy, 1500);
  for (const bad of [{ latitude: 91 }, { longitude: -181 }, { latitude: NaN }, { longitude: Infinity }]) {
    assert.equal(locationData({ ...zero, ...bad }), null);
  }
  assert.match(locationError(1), /Izinkan/);
  assert.match(locationError(2), /GPS/);
  assert.match(locationError(3), /waktu/);
});

test("camera permission, device errors and all tracks released", () => {
  assert.match(cameraError("NotAllowedError"), /Izinkan/);
  assert.match(cameraError("NotFoundError"), /ditemukan/);
  assert.match(cameraError("NotReadableError"), /gagal/);
  let count = 0;
  const stop = () => count++;
  stopCamera({ getTracks: () => [{ stop }, { stop }] });
  stopCamera();
  assert.equal(count, 2);
});

test("attendance navigation admits only the three supported roles", () => {
  assert.equal(pageAccess("/attendance", "employee"), "available");
  for (const role of ["admin", "super_admin"]) assert.equal(pageAccess("/attendance", role), "available");
  assert.equal(pageAccess("/attendance", "unknown"), "denied");
  assert.equal(pageAccess("/employees", "employee"), "denied");
});
