import { Sparkles } from "lucide-react";
import AccountContent from "@/components/layout/account-content";

export default function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <AccountContent>
      <h1 className="text-2xl font-bold text-[#151a17]">{title}</h1>
      <p className="mt-1 text-sm text-[#89938d]">{description}</p>

      <div className="mt-8 flex min-h-105 flex-col items-center justify-center rounded-2xl border border-dashed border-[#e0e6e1] bg-white/60 p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#dcefe6]">
          <Sparkles className="h-6 w-6 text-[#087a50]" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-[#151a17]">
          {title} module coming soon
        </h3>
        <p className="mt-1 max-w-sm text-sm text-[#89938d]">
          We&apos;re building this feature. Check back soon for the full {title.toLowerCase()}{" "}
          management experience.
        </p>
      </div>
    </AccountContent>
  );
}
