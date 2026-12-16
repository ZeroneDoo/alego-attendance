// Known permissions are separate from feature availability.
const management = ["super_admin", "admin"];
const allRoles = [...management, "employee"];
const permissions: Record<string, string[]> = {
  "/dashboard": allRoles,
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
  return ["/dashboard", "/employees", "/divisions", "/attendance", "/daily-reports", "/settings"].includes(path) ? "available" : "pending";
}
