import type { ButtonHTMLAttributes } from "react";

const base = "inline-flex min-h-control items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed";
export const primary = base + " bg-primary-dark text-white hover:bg-emerald-800";
export const secondary = base + " border border-border bg-card text-slate-700 hover:bg-background";

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  return <button type="button" {...props} className={(variant === "primary" ? primary : secondary) + " " + className} />;
}
