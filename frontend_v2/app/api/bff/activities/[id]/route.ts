import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";
import { activityFields } from "@/features/activity/data/types/activity";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (![id].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  }
  return handleBffRequest(request, {
    endpoint: `api/activities/${id}`, method: "GET",
    queryKeys:[],
  });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (![id].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  }
  return handleBffRequest(request, {
    endpoint: `api/activities/${id}`, method: "PATCH",
    strictFields:true, profileFields:[...activityFields, "remove_attachment_ids[]"],
  });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (![id].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  }
  return handleBffRequest(request, {
    endpoint: `api/activities/${id}`, method: "DELETE",
    strictFields:true, jsonFields:["revision"],
  });
}
