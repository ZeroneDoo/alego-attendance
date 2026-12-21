import LoginPage from "@/features/auth/presentation/LoginPage";

import { authMode } from "@/lib/identity";
import {connection} from "next/server";
import {Suspense} from "react";

async function RuntimePage(){
  await connection();
  return <LoginPage mode={authMode()} />;
}

export default function Page(){
  return <Suspense fallback={<p role="status" className="p-4">Memuat…</p>}><RuntimePage/></Suspense>;
}
