"use client";

import { Input } from "@/components/ui/input";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import type { Mode } from "@/lib/identity";
import Brand from "@/components/layout/Brand";
import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import { primary } from "@/components/ui/button";
import { usePatterns } from "@/components/ui/motion";
import React, { useState } from "react";
import {
    ArrowLeft,
    ShieldUser,
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    Loader2,
} from "lucide-react";
import type { LoginRequest } from "../../data/types/auth.type";

interface LoginFormProps {
    mode: Mode | null;
    onSubmit: (data: LoginRequest) => Promise<void>,
    isSubmitting?: boolean;
}

export default function LoginForm({
    onSubmit, mode,
    isSubmitting = false,
}: LoginFormProps) {
    const params = useSearchParams();
    const [admin, setAdmin] = useState(false);
    const switchable = mode === "dual" || mode === "hybrid";
    const credentials = mode === "credentials" || (switchable && admin);
    const [opening,setOpening] = useState(false);
    const [failed,setFailed] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const reason = dismissed ? null : params.get("error");
    const { press, fade } = usePatterns();
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [formData, setFormData] = useState<LoginRequest>({
        email: "",
        password: "",
    });

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        if(isSubmitting||opening)return;
        await onSubmit(formData);
        setFormData({...formData,password:""});
    };
    const switchLabel = admin ? "Kembali ke login Google" : "Akses Super Admin";
    const switchView = () => {
        setFormData({ email: "", password: "" });
        setShowPassword(false);
        setFailed(false);
        setDismissed(true);
        toast.dismiss("login-error");
        setAdmin(!admin);
    };

    return (
        <>
            <div className="flex items-center justify-between">
                <Brand login />
                {switchable && (
                    <motion.button {...press} type="button" title={switchLabel} aria-label={switchLabel}
                        disabled={opening || isSubmitting} onClick={switchView}
                        className="grid size-10 cursor-pointer place-items-center rounded-control bg-slate-50 text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-60">
                        {admin ? <ArrowLeft size={20} /> : <ShieldUser size={20} />}
                    </motion.button>
                )}
            </div>
            <div className={switchable ? "grid min-h-87 items-center sm:min-h-80" : "grid items-center"}>
                <AnimatePresence initial={false}>
                    <motion.div key={credentials ? "credentials" : "google"}
                        className="col-start-1 row-start-1 pt-5"
                        initial={{ opacity: 0, x: credentials ? 12 : -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: credentials ? 12 : -12, pointerEvents: "none" }}
                        transition={fade.transition}>
                        <div className="mb-5" aria-live="polite">
                            <h1 className="page-title">{admin ? "Masuk sebagai Super Admin" : "Masuk ke Alego"}</h1>
                            <p className="mt-1.5 text-sm text-slate-500">
                                {credentials ? "Gunakan email dan kata sandi akun Anda." : "Gunakan akun Google yang sudah didaftarkan oleh pengelola Alego."}
                            </p>
                        </div>
                        {(!mode || failed || reason) && <p className="mb-4 rounded-control bg-rose-50 p-3 text-sm text-rose-800" role="alert">
                            {!mode || failed || reason==="Unavailable" ? "Layanan masuk belum tersedia. Coba lagi nanti." :
                             reason==="AccessDenied" ? "Akses ditolak. Pastikan akun Anda terdaftar dan aktif." :
                             reason==="SessionRequired" ? "Sesi telah berakhir. Silakan masuk kembali." :
                             "Login dibatalkan atau gagal. Silakan coba lagi."}
                        </p>}
                        {mode && !credentials && <motion.button {...press} type="button" className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-control border border-[#747775] bg-white text-sm font-medium text-[#1f1f1f] transition-colors hover:bg-slate-50 disabled:opacity-60"
                            disabled={opening||isSubmitting} aria-busy={opening} onClick={async()=>{
                              setOpening(true);setFailed(false);
                              try {await signIn("google",{callbackUrl:"/dashboard"})}
                              catch {setFailed(true);setOpening(false)}
                            }}>
                            {opening?<Loader2 className="motion-safe:animate-spin" size={18}/> : <GoogleLogo />}
                            {opening?"Membuka Google…":"Masuk dengan Google"}
                        </motion.button>}
                        {credentials && (
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="email" className="text-label font-medium text-slate-700">
                                    Alamat email <span className="text-emerald-600">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        id="email" autoComplete="username" type="email"
                                        required
                                        placeholder="nama@contoh.id"
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData({ ...formData, email: e.target.value })
                                        }
                                        disabled={isSubmitting}
                                        className="field w-full pl-10 pr-4 py-2.5 disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="password" className="text-label font-medium text-slate-700">
                                        Kata sandi <span className="text-emerald-600">*</span>
                                    </label>
                                </div>
                                <div className="relative">
                                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        id="password" autoComplete="current-password" type={showPassword ? "text" : "password"}
                                        required
                                        placeholder="Masukkan kata sandi"
                                        value={formData.password}
                                        onChange={(e) =>
                                            setFormData({ ...formData, password: e.target.value })
                                        }
                                        disabled={isSubmitting}
                                        className="field w-full pl-10 pr-10 py-2.5 disabled:opacity-60"
                                    />
                                    <button
                                        type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                                        onClick={() => setShowPassword(!showPassword)}
                                        disabled={isSubmitting}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer disabled:opacity-60"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <motion.button {...press} aria-busy={isSubmitting}
                                type="submit"
                                disabled={isSubmitting}
                                className={primary + " mt-2 w-full"}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 motion-safe:animate-spin" />
                                        <span>Memproses...</span>
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="w-4 h-4" />
                                        <span>Masuk</span>
                                    </>
                                )}
                            </motion.button>
                        </form>)}
                    </motion.div>
                </AnimatePresence>
            </div>
        </>
    );
}

function GoogleLogo() {
    return (
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19A23.7 23.7 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78l7.97-6.19Z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
        </svg>
    );
}
