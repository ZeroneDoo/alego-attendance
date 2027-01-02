import "server-only";
import { createHmac } from "node:crypto";

export type Mode = "credentials" | "dual" | "google" | "hybrid";
export const lifetime = 24 * 60 * 60;

export function sessionSecret() {
  return process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
}

export function authMode(): Mode | null {
  const mode = process.env.AUTH_MODE;
  if (!process.env.NEXTAUTH_URL || !process.env.LARAVEL_API_URL ||
      (sessionSecret()?.length ?? 0) < 32 ||
      (process.env.AUTH_EXCHANGE_SECRET?.length ?? 0) < 32 ||
      sessionSecret() === process.env.AUTH_EXCHANGE_SECRET) return null;
  if (mode === "credentials") return mode;
  if ((mode === "hybrid" || mode === "dual" || mode === "google") && process.env.GOOGLE_CLIENT_SECRET &&
      /^[a-zA-Z0-9.-]+\.apps\.googleusercontent\.com$/.test(process.env.GOOGLE_CLIENT_ID ?? "")) return mode;
  return null;
}

type Endpoint = "auth/login" | "internal/auth/google/start" | "internal/auth/google/exchange" | "internal/auth/session";

export async function exchange<T>(path: Endpoint, fields: Record<string,string>, source?: string):Promise<T> {
  const mode=authMode();
  if (!mode) throw new Error("Authentication unavailable");
  const response=await fetch(process.env.LARAVEL_API_URL!.replace(/\/$/,"")+"/api/"+path,{
    method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
    headers:{
      Accept:"application/json","Content-Type":"application/json",
      "X-Alego-Exchange":process.env.AUTH_EXCHANGE_SECRET!,
      "X-Alego-Mode":mode,
      ...(source && sessionSecret() ? {
        "X-Alego-Monitor-Source": createHmac("sha256", sessionSecret()!)
          .update("monitor:" + path + ":" + source).digest("hex"),
      } : {}),
      "X-Alego-Client":mode==="credentials"?"":process.env.GOOGLE_CLIENT_ID!,
    },
    body:JSON.stringify(fields)
  });
  if (path==="internal/auth/session" && response.status===403) throw new SessionForbidden();
  if (response.status===401 || response.status===403) throw new AccessDenied();
  if (!response.ok) throw new Error("Authentication unavailable");
  const result=await response.json();
  if (path==="internal/auth/session" && (!result.success || !result.data?.token)) throw new Error("Invalid session response");
  if (!result.success) throw new AccessDenied();
  return result.data;
}

export class SessionForbidden extends Error {}
export class AccessDenied extends Error {}

export async function resolveSession(sid:string, deadline:number){
  if(!sid || !Number.isSafeInteger(deadline) || Date.now()>=deadline*1000) return null;
  try {
    const session=await exchange<{token:string;expires:number}>("internal/auth/session",{sid});
    if(session.expires!==deadline || typeof session.token!=="string") throw new Error("Invalid session response");
    return session.expires*1000>Date.now()?session.token:null;
  } catch(error){
    if(error instanceof AccessDenied)return null;
    throw error;
  }
}
