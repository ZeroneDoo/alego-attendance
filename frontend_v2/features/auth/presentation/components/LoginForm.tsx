"use client";

import React, { useState } from "react";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    Loader2,
} from "lucide-react";
import type { LoginRequest } from "../../data/types/auth.type";

interface LoginFormProps {
    onSubmit: (data: LoginRequest) => Promise<void>,
    isSubmitting?: boolean;
    submitError?: string | null;
}

export default function LoginForm({
    onSubmit,
    isSubmitting = false,
    // submitError = null,
}: LoginFormProps) {
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [formData, setFormData] = useState<LoginRequest>({
        email: "",
        password: "",
    });

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        await onSubmit(formData);
    };
    return (
        <div className="w-full max-w-md mx-auto my-auto py-6">
            <div className="text-center mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    Welcome to WorkTrack
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                    Please sign in to your account to continue.
                </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                        Alamat Email <span className="text-emerald-600">*</span>
                    </label>
                    <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="email"
                            required
                            placeholder="Enter your email address"
                            value={formData.email}
                            onChange={(e) =>
                                setFormData({ ...formData, email: e.target.value })
                            }
                            disabled={isSubmitting}
                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400 text-slate-900 disabled:opacity-60"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">
                            Password <span className="text-emerald-600">*</span>
                        </label>
                    </div>
                    <div className="relative">
                        <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={(e) =>
                                setFormData({ ...formData, password: e.target.value })
                            }
                            disabled={isSubmitting}
                            className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400 text-slate-900 disabled:opacity-60"
                        />
                        <button
                            type="button"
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
                <div className="flex items-center justify-end">
                    <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="text-xs font-medium text-emerald-600 hover:underline"
                    >
                        Forgot password?
                    </a>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-2 w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-600/70 text-white py-2.5 px-4 rounded-xl text-sm font-medium transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Memproses...</span>
                        </>
                    ) : (
                        <>
                            <LogIn className="w-4 h-4" />
                            <span>Masuk</span>
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}