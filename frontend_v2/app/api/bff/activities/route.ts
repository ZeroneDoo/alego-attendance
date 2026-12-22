import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { activityFields, activityFilters } from "@/features/activity/data/types/activity";

export async function GET(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/activities`, method: "GET",
    queryKeys:activityFilters,
  });
}

export async function POST(request: NextRequest) {
  return handleBffRequest(request, {
    endpoint: `api/activities`, method: "POST",
    strictFields:true, profileFields:[...activityFields, "customer_id", "target_id", "task_id", "complete_task"],
  });
}
