import test from "node:test";
import assert from "node:assert/strict";
import { validateHours } from "../features/work-schedule/data/types/work-schedule.type.ts";
import { pageAccess } from "../lib/navigation.ts";

test("Settings allows both schedule managers", () => {
  assert.equal(pageAccess("/settings", "super_admin"), "available");
  assert.equal(pageAccess("/settings", "admin"), "available");
  for (const role of ["operator", "employee", ""]) assert.equal(pageAccess("/settings", role), "denied");
});

test("schedule requires two ordered same-day HH:mm values", () => {
  for (const [start_time, end_time] of [["", "17:00"], ["9:00", "10:00"], ["12:00", "12:00"],
    ["22:00", "04:00"], ["00:00", "24:00"], ["09:60", "12:00"]]) {
    assert.ok(validateHours({ start_time, end_time }));
  }
  assert.equal(validateHours({ start_time: "00:00", end_time: "23:59" }), undefined);
});
