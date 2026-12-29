import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Spinner } from "./spinner"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex cursor-pointer active:brightness-95 motion-reduce:transition-none shrink-0 items-center justify-center gap-2 rounded-control text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary-dark text-white hover:bg-emerald-800",
        primary: "bg-primary-dark text-white hover:bg-emerald-800",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        secondary:
          "border border-border bg-card text-slate-700 hover:bg-background",
        ghost:
          "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-control px-4 py-2",
        xs: "h-6 gap-1 rounded-control px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-9 gap-1.5 rounded-control px-3 has-[>svg]:px-2.5",
        lg: "min-h-11 rounded-control px-6 has-[>svg]:px-4",
        icon: "size-10",
        "icon-xs": "size-6 rounded-control [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading,
  children,
  disabled,
  type,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      type={type ?? (asChild ? undefined : "button")}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className, loading && "relative")}
      {...props}
    >
      {loading && !asChild ? <>
        <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
        <span className="absolute inset-0 grid place-items-center"><Spinner aria-hidden /></span>
      </> : children}
    </Comp>
  )
}

export { Button, buttonVariants }

export const primary = buttonVariants()
export const secondary = buttonVariants({ variant: "secondary" })
