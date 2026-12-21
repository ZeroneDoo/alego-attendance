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
  "/divisions": management,
  "/attendance": allRoles,
  "/daily-reports": allRoles,
  "/targets": management,
  "/activities": allRoles,
  "/reports": management,
  "/settings": ["super_admin"],
};

export function pageAccess(path: string, role: string) {
  if (!permissions[path]?.includes(role)) return "denied";
  return path.startsWith("/monitoring/") || ["/dashboard", "/audit-trail", "/employees", "/divisions", "/attendance", "/daily-reports", "/settings"].includes(path) ? "available" : "pending";
}
