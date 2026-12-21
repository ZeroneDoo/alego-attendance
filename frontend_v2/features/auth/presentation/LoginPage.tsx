"use client";

import { motion } from "motion/react";
import { usePatterns } from "@/components/ui/motion";
import LoginForm from "./components/LoginForm";
import { useLogin } from "./hooks/useLogin";
import type { LoginRequest } from "../data/types/auth.type";
import { toast } from "sonner";

import type { Mode } from "@/lib/identity";
export default function LoginPage({mode}:{mode:Mode|null}) {
  const { fadeUp } = usePatterns();
  const loginMutation = useLogin();

  const handleFormSubmit = async (data: LoginRequest) => {
    try {
      const response = await loginMutation.mutateAsync(data);
      if (response?.ok) {
        toast.success(
          "Login Berhasil"
        );
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal masuk. Silakan coba lagi.",
        { id: "login-error" }
      );
    }
  };
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-3 sm:p-6">
      <motion.div {...fadeUp} className="panel grid w-full max-w-md overflow-hidden lg:max-w-4xl lg:grid-cols-2">
        <section className="min-w-0 p-5 sm:p-8">
          <LoginForm mode={mode} onSubmit={handleFormSubmit} isSubmitting={loginMutation.isPending} />
        </section>
        <aside className="relative hidden flex-col justify-end overflow-hidden bg-emerald-950 p-10 text-white lg:flex">
          <svg aria-hidden viewBox="0 0 400 400" className="absolute -top-24 -right-20 size-[115%] text-emerald-400/35" fill="none" stroke="currentColor">
            {Array.from({ length: 15 }, (_, i) => <circle key={i} cx={160 + i * 4} cy="160" r={46 + i * 10} />)}
          </svg>
          <h2 className="relative text-2xl font-semibold tracking-tight">Absensi dan laporan harian</h2>
          <p className="relative mt-2 text-sm leading-6 text-emerald-100">Catat waktu kerja dan pantau laporan harian melalui Alego.</p>
        </aside>
      </motion.div>
    </main>
  );
}
