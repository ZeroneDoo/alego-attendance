import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { uploadFields } from "@/app/api/bff/attendances/_shared";

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: "api/attendances/check-out",
    method: "POST",
    queryKeys: [],
    multipartFields: uploadFields,
  });
}
