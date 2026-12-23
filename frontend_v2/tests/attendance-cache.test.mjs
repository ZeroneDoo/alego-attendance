import assert from "node:assert/strict";
import test from "node:test";
import { QueryClient, hashKey } from "@tanstack/react-query";
import { attendanceKeys as keys, invalidateAttendance } from "../features/attendance/presentation/hooks/attendance.keys.ts";

test("attendance keys distinguish pages, months, owners and access scopes", () => {
  assert.equal(hashKey(keys.list(1, { page: 2, division_id: 3 })),
    hashKey(keys.list(1, { division_id: 3, page: 2 })));
  assert.notDeepEqual(keys.history(1, { page: 1 }), keys.history(1, { page: 2 }));
  assert.notDeepEqual(keys.calendar(1, "2026-12"), keys.calendar(1, "2027-01"));
  assert.notDeepEqual(keys.today(1), keys.today(2));
  assert.notDeepEqual(keys.detail(1, 7), keys.personalDetail(1, 7));
});

test("successful action invalidation only targets the current user's attendance", async () => {
  const client = new QueryClient();
  const related = [
    keys.list(1, {}), keys.monitoring(1, {}), keys.detail(1, 7),
    keys.history(1, {}), keys.personalDetail(1, 7), keys.today(1), keys.calendar(1, "2026-12"),
  ];
  const unrelated = [keys.today(2), ["profile", 1]];
  for (const key of [...related, ...unrelated]) client.setQueryData(key, true);
  await invalidateAttendance(client, 1);
  for (const key of related) assert.equal(client.getQueryState(key).isInvalidated, true);
  for (const key of unrelated) assert.equal(client.getQueryState(key).isInvalidated, false);
  client.clear();
});
