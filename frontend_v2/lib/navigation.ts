// Known permissions are separate from feature availability.
const management = ["super_admin", "admin"];
const allRoles = [...management, "employee"];
const permissions: Record<string, string[]> = {
  "/dashboard": [...allRoles, "operator"],
  "/monitoring/traffic": ["operator"],
  "/monitoring/performance": ["operator"],
  "/monitoring/health": ["operator"],
  "/monitoring/anomalies": ["operator"],
  "/audit-trail": ["operator"],
  "/employees": management,
  "/customers": allRoles,
  "/customer-categories": allRoles,
  "/divisions": management,
  "/attendance": allRoles,
  "/daily-reports": allRoles,
  "/crm/targets": allRoles,
  "/target-categories": allRoles,
  "/activities": allRoles,
  "/reports": management,
  "/settings": management,
};

// Laravel checks the current account and object again after session resolution.
export function canForward(role: string, endpoint: string, method: string) {
  const [, resource, action] = endpoint.split("/");
  if (resource === "monitoring" || resource === "audit-trail") return role === "operator" && method === "GET";
  if (resource === "my") return role === "employee";
  if (resource === "daily-reports") return management.includes(role);
  if (resource === "attendances") {
    if (["check-in", "check-out", "my-attendance"].includes(action)) return role === "employee";
    return method === "GET" && (management.includes(role) ||
      (role === "employee" && /^api\/attendances\/[1-9]\d*\/photos\/(check-in|check-out)$/.test(endpoint)));
  }
  if (["work-schedule", "work-calendar", "employees", "divisions"].includes(resource)) return management.includes(role);
  if (resource === "leaves" && action === "preview") return role === "admin";
  if (resource === "customers" && endpoint.endsWith("/restore")) return role === "admin";
  if (!["targets", "target-categories", "target-members", "customers", "customer-categories",
    "activities", "attendance-corrections", "leaves"].includes(resource)) return true;
  if (method === "GET") return allRoles.includes(role);
  return role === "admin" || (role === "employee" && ["targets", "customers", "activities"].includes(resource));
}

export function pageAccess(path: string, role: string) {
  if (/^\/crm\/targets\/[1-9]\d*$/.test(path)) path = "/crm/targets";
  if (/^\/customers\/[1-9]\d*$/.test(path)) path = "/customers";
  if (!permissions[path]?.includes(role)) return "denied";
  if (["/customers", "/customer-categories", "/crm/targets", "/target-categories", "/activities"].includes(path)) return "available";
  return path.startsWith("/monitoring/") || ["/dashboard", "/audit-trail", "/employees", "/divisions", "/attendance", "/daily-reports", "/settings"].includes(path) ? "available" : "pending";
}
