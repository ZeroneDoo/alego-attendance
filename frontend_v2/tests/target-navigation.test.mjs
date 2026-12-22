import test from "node:test";
import assert from "node:assert/strict";
import { pageAccess } from "../lib/navigation.ts";

test("CRM Target pages require an operational role and a positive detail ID", () => {
  for (const path of ["/crm/targets", "/crm/targets/8", "/target-categories"]) {
    for (const role of ["super_admin","admin","employee"]) assert.equal(pageAccess(path,role),"available");
    for (const role of ["operator","unknown"]) assert.equal(pageAccess(path,role),"denied");
  }
  for (const path of ["/crm/targets/0", "/crm/targets/x", "/crm/targets/1/edit"]) {
    assert.equal(pageAccess(path,"employee"),"denied");
  }
  assert.equal(pageAccess("/employees","employee"),"denied");
});
