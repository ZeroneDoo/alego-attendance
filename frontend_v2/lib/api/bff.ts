import "server-only";
import { canForward } from "@/lib/navigation";
import {getToken} from "next-auth/jwt";
import {NextRequest} from "next/server";
import {resolveSession,sessionSecret,SessionForbidden} from "@/lib/identity";
import {ApiError} from "@/lib/types/api-error";

export async function getLaravelToken(request:NextRequest, route?: {endpoint:string;method:string}){
  const token=await getToken({req:request,secret:sessionSecret()});
  if(!token?.sid||!Number.isSafeInteger(token.deadline)||token.deadline*1000<=Date.now())return null;
  if (route && !canForward(token.role, route.endpoint, route.method)) throw new ApiError("Akses ditolak.",403);
  try{return await resolveSession(token.sid,token.expires)}
  catch(error){
    if(error instanceof SessionForbidden) throw new ApiError("Akses ditolak.",403);
    throw new ApiError("Layanan autentikasi tidak tersedia.",error instanceof TypeError ? 502 : 503)}
}
