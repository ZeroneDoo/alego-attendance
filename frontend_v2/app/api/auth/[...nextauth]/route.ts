import NextAuth from "next-auth";
import {NextRequest,NextResponse} from "next/server";
import {authOptions} from "@/lib/auth";
import {authMode,exchange} from "@/lib/identity";

type Context={params:Promise<{nextauth:string[]}>};

async function handle(request:NextRequest,context:Context){
  const mode=authMode();
  const unavailable=()=>NextResponse.json({error:"Unavailable",url:new URL("/login?error=Unavailable",process.env.NEXTAUTH_URL || request.nextUrl.origin).href},{status:503,headers:{"Cache-Control":"private, no-store"}});
  if(!mode)return unavailable();
  const {nextauth:[action,provider]}=await context.params;
  if((provider==="credentials"&&mode==="google")||(provider==="google"&&mode==="credentials")){
    return NextResponse.json({error:"AccessDenied"},{status:403});
  }
  const start=action==="signin"&&provider==="google";
  if(start && (request.method!=="POST"||request.nextUrl.search))return unavailable();
  try{
    let unavailableSession=false;
    const response:Response=await NextAuth(request,context,authOptions(mode,()=>{unavailableSession=true}));
    // NextAuth clears JWT cookies on callback errors. Discard that response during outages.
    if(unavailableSession)return unavailable();
    if(start){
      const location=response.headers.get("location")??(await response.clone().json()).url;
      const destination=new URL(location);
      if(destination.origin==="https://accounts.google.com"){
        const nonce=destination.searchParams.get("nonce");
        if(!nonce||!destination.searchParams.has("state")||!destination.searchParams.has("code_challenge"))return unavailable();
        await exchange("internal/auth/google/start",{nonce});
      }
    }
    response.headers.set("Cache-Control","private, no-store");
    response.headers.set("Referrer-Policy","no-referrer");
    return response;
  }catch{return unavailable()}
}

export { handle as GET, handle as POST };
