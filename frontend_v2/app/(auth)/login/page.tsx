"use client";

import React, { useState } from "react";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    Loader2,
    Fingerprint,
    AlertCircle,
    BarChart3,
    TrendingUp,
    ShieldCheck,
    Users,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setIsLoading(true);

        try {
            await new Promise((resolve) => setTimeout(resolve, 1000));

            if (!email || !password) {
                throw new Error("Email dan password wajib diisi.");
            }

            router.push("/master/employees");
        } catch (err) {
            // setErrorMsg(err.message || "Terjadi kesalahan pada kredensial.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-x-hidden">

            {/* Main Container Card dengan Radius & Jarak Atas Bawah */}
            <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 my-auto">

                {/* Kolom Kiri: Form Login */}
                <div className="col-span-1 lg:col-span-6 flex flex-col justify-between px-6 sm:px-12 xl:px-16 py-10 lg:py-14 bg-white z-10">

                    {/* Top Logo */}
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                            <Fingerprint className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-base text-slate-900 tracking-tight">
                            WorkTrack
                        </span>
                    </div>

                    {/* Form Container */}
                    <div className="w-full max-w-md mx-auto my-auto py-6">
                        <div className="text-center mb-6">
                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                                Welcome to WorkTrack
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                                Please sign in to your account to continue.
                            </p>
                        </div>

                        {/* Error Alert */}
                        {errorMsg && (
                            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200/80 flex items-center gap-2.5 text-red-600 text-xs">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-700">
                                    Email Address <span className="text-emerald-600">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="email"
                                        required
                                        placeholder="Enter your email address"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400 text-slate-900"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold text-slate-700">
                                        Password <span className="text-emerald-600">*</span>
                                    </label>
                                    <a
                                        href="#"
                                        onClick={(e) => e.preventDefault()}
                                        className="text-xs font-medium text-emerald-600 hover:underline"
                                    >
                                        Forgot password?
                                    </a>
                                </div>
                                <div className="relative">
                                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400 text-slate-900"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="mt-2 w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-600/70 text-white py-2.5 px-4 rounded-xl text-sm font-medium transition-all shadow-xs cursor-pointer"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="w-4 h-4" />
                                        <span>Sign In</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Footer Links */}
                    <div className="text-[11px] text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100 pt-4">
                        <span>Copyright © WorkTrack, All Right Reserved</span>
                        <div className="flex items-center gap-4">
                            <a href="#" className="hover:underline">Term & Condition</a>
                            <span>•</span>
                            <a href="#" className="hover:underline">Privacy & Policy</a>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Preview/Ilustrasi Dashboard dengan Tekstur Garis Kotak-Kotak (Grid Texture) */}
                <div className="hidden lg:flex lg:col-span-6 bg-linear-to-br from-emerald-950 via-emerald-900 to-slate-950 p-8 xl:p-12 flex-col justify-between relative overflow-hidden items-center">

                    {/* Background Grid Texture (Garis Kotak-Kotak) */}
                    <div className="absolute inset-0 opacity-[0.08] pointer-events-none" style={{ backgroundImage: 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

                    {/* Glow Effects */}
                    <div className="absolute top-1/4 -left-20 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-10 -right-10 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />

                    {/* Floating Mockup Cards */}
                    <div className="relative z-10 w-full max-w-lg flex flex-col gap-4 my-auto">

                        {/* Card Mockup 1 */}
                        <div className="bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-white/20 text-slate-900 transform transition-transform hover:scale-[1.02]">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Overview</span>
                                <span className="text-xs bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded-full">Live Data</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-slate-900">1,248 Employees</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">98% Active attendance rate this week</p>
                                </div>
                            </div>
                        </div>

                        {/* Card Mockup 2 */}
                        <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 text-slate-900 transform transition-transform hover:scale-[1.02] ml-6">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-slate-500">Active Divisions</span>
                                <TrendingUp className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                <span className="font-medium text-slate-800">Teknologi Informasi</span>
                                <span className="font-semibold text-emerald-600">34 Active Staff</span>
                            </div>
                        </div>

                        {/* Card Mockup 3 */}
                        <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-white/20 text-slate-900 transform transition-transform hover:scale-[1.02]">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-emerald-600 text-white rounded-lg">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h5 className="font-bold text-sm text-slate-900">Secure Role Management</h5>
                                        <p className="text-[11px] text-slate-500">Admin, Manager & Employee permissions verified</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Bottom Tagline di Panel Kanan */}
                    <div className="relative z-10 text-center mt-6">
                        <div className="inline-flex p-3 bg-white/10 backdrop-blur-md text-emerald-400 rounded-2xl border border-white/10 mb-3 shadow-lg">
                            <BarChart3 className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-white tracking-tight">
                            A Unified Hub for Smarter Organization Management
                        </h2>
                        <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto leading-relaxed">
                            WorkTrack empowers you with a unified command center—delivering deep insights and a 360° view of your entire workforce.
                        </p>
                    </div>

                </div>

            </div>

        </div>
    );
}