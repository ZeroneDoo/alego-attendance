import type {NextAuthOptions} from "next-auth";
import {encode} from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import {AccessDenied,exchange,lifetime,resolveSession,sessionSecret,type Mode} from "./identity";

type Grant={
  sid:string;
  expires:number;
  user:{id:number;name:string;email:string;role:string;is_active:boolean};
};

function applicationUser(grant:Grant){
  const {user,sid,expires}=grant;
  const now=Math.floor(Date.now()/1000);
  if(!user?.id || !user.is_active || !sid || !Number.isSafeInteger(expires) ||
     expires<=now || expires>now+lifetime+30)throw new AccessDenied();
  return {id:String(user.id),name:user.name,email:user.email,role:user.role,
    isActive:true,sid,deadline:Math.min(expires,now+lifetime),expires};
}

// A fresh instance per request keeps the verified grant local to this callback.
export function authOptions(mode:Mode, onUnavailable:()=>void):NextAuthOptions {
  let authenticated:ReturnType<typeof applicationUser>|undefined;
  const providers:NextAuthOptions["providers"]=[];
  if(mode!=="credentials")providers.push(GoogleProvider({
    clientId:process.env.GOOGLE_CLIENT_ID!,clientSecret:process.env.GOOGLE_CLIENT_SECRET!,
    checks:["pkce","state","nonce"],authorization:{params:{scope:"openid email profile"}},
  }));
  if(mode!=="google")providers.push(CredentialsProvider({
    name:"Credentials",
    credentials:{email:{type:"email"},password:{type:"password"}},
    async authorize(credentials, request){
      // NextAuth verifies CSRF before invoking the Credentials callback.
      const csrf = request.body?.csrfToken;
      if(!credentials?.email||!credentials.password)return null;
      try {
        authenticated=applicationUser(await exchange<Grant>("auth/login",{email:credentials.email,password:credentials.password},typeof csrf === "string" ? csrf : undefined));
        return authenticated;
      }catch{return null;}
    }
  }));
  return {
    secret:sessionSecret(),providers,session:{strategy:"jwt",maxAge:lifetime},
    pages:{signIn:"/login",error:"/login"},
    logger:{error(){console.error("[AUTH] Authentication failed")},warn(){console.warn("[AUTH] Check configuration")},debug(){}},
    jwt:{
      async encode(params){
        const end=params.token?.deadline;
        if(typeof end!=="number")return encode(params); // OIDC check cookies
        const remaining=end-Math.floor(Date.now()/1000);
        if(remaining<=0)throw new AccessDenied();
        return encode({...params,maxAge:Math.min(lifetime,remaining)});
      }
    },
    callbacks:{
      async signIn({account}){
        if(account?.provider==="credentials")return !!authenticated;
        if(account?.provider!=="google"||!account.id_token)return false;
        try{
          authenticated=applicationUser(await exchange<Grant>("internal/auth/google/exchange",{id_token:account.id_token},account.providerAccountId));
          return true;
        }catch(error){return error instanceof AccessDenied?false:"/login?error=Unavailable"}
      },
      async jwt({token,user}){
        if(user){
          if(!authenticated)throw new AccessDenied();
          return {...authenticated,sub:authenticated.id};
        }
        try {
          if(Date.now()>=token.deadline*1000 || !await resolveSession(token.sid,token.expires))throw new AccessDenied();
        } catch(error) {
          if(!(error instanceof AccessDenied)) onUnavailable();
          throw error;
        }
        return token;
      },
      async session({token}){
        return {expires:new Date(token.deadline*1000).toISOString(),
          user:{id:token.id,name:token.name,email:token.email,role:token.role,isActive:token.isActive}};
      },
      async redirect({url,baseUrl}){
        let target:URL;
        try{target=new URL(url,baseUrl)}catch{return baseUrl+"/dashboard"}
        if(target.origin===new URL(baseUrl).origin && target.pathname==="/login")return baseUrl+"/login"+(target.searchParams.get("error")==="SessionRequired"?"?error=SessionRequired":target.searchParams.has("error")?"?error=AccessDenied":"");
        return baseUrl+"/dashboard";
      }
    },
    events:{
      async signOut({token}){
        if(!token?.sid)return;
        try{
          const bearer=await resolveSession(token.sid,token.expires);
          if(bearer)await fetch(process.env.LARAVEL_API_URL!.replace(/\/$/,"")+"/api/auth/logout",{
            method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(5000),
            headers:{Accept:"application/json",Authorization:"Bearer "+bearer}
          });
        }catch{console.warn("[AUTH] Session revocation unavailable")}
      }
    }
  };
}
