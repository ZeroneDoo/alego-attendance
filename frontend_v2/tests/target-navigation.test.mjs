import test from "node:test";
import assert from "node:assert/strict";
import { canForward, pageAccess } from "../lib/navigation.ts";

test("direct links and BFF respect the fixed role boundaries", () => {
  for (const role of ["admin", "super_admin", "employee", "operator"]) {
    const technical = role === "operator";
    assert.equal(pageAccess("/audit-trail", role), technical ? "available" : "denied");
    assert.equal(canForward(role, "api/audit-trail", "GET"), technical);
    assert.equal(canForward(role, "api/audit-trail", "DELETE"), false);
    assert.equal(canForward(role, "api/attendances/3/photos/check-in", "GET"), !technical);
    assert.equal(canForward(role, "api/attendances/3", "GET"), ["admin","super_admin"].includes(role));
    assert.equal(canForward(role, "api/attendances/check-in", "POST"), role === "employee");
    assert.equal(canForward(role, "api/customers/11/restore", "POST"), role === "admin");
    assert.equal(canForward(role, "api/leaves/preview", "GET"), role === "admin");
    assert.equal(pageAccess("/customers/11", role), technical ? "denied" : "available");
    for (const path of ["customers/11", "targets/2/tasks/4", "activities/7", "leaves/3", "attendance-corrections/5"]) {
      assert.equal(canForward(role, "api/"+path, "GET"), !technical);
      for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
        assert.equal(canForward(role, "api/"+path, method),
          role === "admin" || (role === "employee" && !/^(leaves|attendance-corrections)/.test(path)));
      }
    }
    assert.equal(canForward(role, "api/work-calendar/weekly", "PUT"), ["admin","super_admin"].includes(role));
    assert.equal(canForward(role, "api/customer-categories", "POST"), role === "admin");
  }
});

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
