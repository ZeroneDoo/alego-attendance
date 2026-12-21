import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint:"api/auth/password", method:"POST", queryKeys:[], strictFields:true,
    jsonFields:["current_password","password","password_confirmation"],
  });
}
