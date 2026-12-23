import assert from "node:assert/strict";
import test from "node:test";
import { avatarPath } from "../features/employee/data/avatar.ts";

test("employee avatar uses only the local storage route and falls back to initials", () => {
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    assert.equal(avatarPath("avatars/qa-1_a." + ext), "/storage/avatars/qa-1_a." + ext);
  }
  for (const path of [null, "", "avatars/../other.png", "https://example.test/a.jpg", "avatars/x.svg", "avatars/a.png?x"]) {
    assert.equal(avatarPath(path), null);
  }
});
