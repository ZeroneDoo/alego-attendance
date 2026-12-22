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
  "/settings": ["super_admin"],
};

export function pageAccess(path: string, role: string) {
  if (/^\/crm\/targets\/[1-9]\d*$/.test(path)) path = "/crm/targets";
  if (/^\/customers\/[1-9]\d*$/.test(path)) path = "/customers";
  if (!permissions[path]?.includes(role)) return "denied";
  if (["/customers", "/customer-categories", "/crm/targets", "/target-categories", "/activities"].includes(path)) return "available";
  return path.startsWith("/monitoring/") || ["/dashboard", "/audit-trail", "/employees", "/divisions", "/attendance", "/daily-reports", "/settings"].includes(path) ? "available" : "pending";
}
