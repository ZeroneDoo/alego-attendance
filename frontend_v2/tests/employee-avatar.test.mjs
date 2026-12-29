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

test("CRM initials and failed image fallback are stable across views", async () => {
  const {avatarInitials,crmAvatar,rememberBrokenAvatar}=await import("../features/employee/data/avatar.ts");
  assert.equal(avatarInitials("  dwi  ayu Putri "), "DP");
  assert.equal(avatarInitials("Adi"), "A");
  assert.equal(avatarInitials(" "), "?");
  assert.equal(crmAvatar(null),null);
  assert.equal(crmAvatar("https://example.test/avatar.jpg"),null);
  const url=crmAvatar("avatars/a.jpg");
  assert.equal(url,"/storage/avatars/a.jpg");
  rememberBrokenAvatar(url);
  assert.equal(crmAvatar("avatars/a.jpg"),null);
  assert.ok(crmAvatar("avatars/new.jpg"));
});
