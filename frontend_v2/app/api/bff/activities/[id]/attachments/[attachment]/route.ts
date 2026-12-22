import type { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";


export async function GET(request: NextRequest, context: { params: Promise<{ id: string; attachment: string }> }) {
  const { id, attachment } = await context.params;
  if (![id, attachment].every(value => /^[1-9]\d*$/.test(value))) {
    return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  }
  return handleBffRequest(request, {
    endpoint: `api/activities/${id}/attachments/${attachment}`, method: "GET",
    activityAttachment:true, queryKeys:["preview"],
  });
}
