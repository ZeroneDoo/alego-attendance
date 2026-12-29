import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { activityFields, activityFilters } from "@/features/activity/data/types/activity";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string; task: string }> }) {
  const { id, task } = await context.params;
  if (![id, task].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks/${task}/activities`, method: "GET",
    queryKeys:activityFilters,
  });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string; task: string }> }) {
  const { id, task } = await context.params;
  if (![id, task].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  }
  return handleBffRequest(request, {
    endpoint: `api/targets/${id}/tasks/${task}/activities`, method: "POST",
    strictFields:true, profileFields:[...activityFields, "complete_task","before_id","after_id"],
  });
}
