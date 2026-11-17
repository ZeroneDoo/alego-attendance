import { cn } from "@/lib/utils";
import { avatarTone } from "@/data/mock-data";

export default function Avatar({
  name,
  id,
  size = "md",
}: {
  name: string;
  id: number;
  size?: "sm" | "md" | "lg";
}) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        size === "sm" && "h-8 w-8 text-[11px]",
        size === "md" && "h-10 w-10 text-xs",
        size === "lg" && "h-12 w-12 text-sm",
        avatarTone(id)
      )}
    >
      {initials}
    </span>
  );
}