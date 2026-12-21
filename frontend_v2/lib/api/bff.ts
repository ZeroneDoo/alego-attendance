import "server-only";
import {getToken} from "next-auth/jwt";
import {NextRequest} from "next/server";
import {resolveSession,sessionSecret} from "@/lib/identity";
import {ApiError} from "@/lib/types/api-error";

export async function getLaravelToken(request:NextRequest){
  const token=await getToken({req:request,secret:sessionSecret()});
  if(!token?.sid||!Number.isSafeInteger(token.deadline)||token.deadline*1000<=Date.now())return null;
  try{return await resolveSession(token.sid,token.expires)}
  catch(error){throw new ApiError("Layanan autentikasi tidak tersedia.",error instanceof TypeError ? 502 : 503)}
}
