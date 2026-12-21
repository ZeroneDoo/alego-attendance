import { NextRequest } from "next/server";
import { handleBffRequest } from "@/lib/api/bff-handler";

export async function GET(request: NextRequest, context: {params: Promise<{id:string}>}) {
  const {id} = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  return handleBffRequest(request, {
    endpoint: `api/employees/${id}`, method: "GET", queryKeys: [],
  });
}

export async function PUT(request: NextRequest, context: {params: Promise<{id:string}>}) {
  const {id} = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  return handleBffRequest(request, {
    endpoint: `api/employees/${id}`, method: "PUT", queryKeys: [],
    strictFields: true, profileFields: ["name","email","role","is_active","position","phone","division_id","join_date","avatar"],
  });
}

export async function PATCH(request: NextRequest, context: {params: Promise<{id:string}>}) {
  const {id} = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({success:false,message:"ID tidak valid."},{status:400,headers:{"Cache-Control":"private, no-store"}});
  return handleBffRequest(request, {
    endpoint: `api/employees/${id}`, method: "PATCH", queryKeys: [],
    strictFields: true, profileFields: ["name","email","role","is_active","position","phone","division_id","join_date","avatar"],
  });
}
