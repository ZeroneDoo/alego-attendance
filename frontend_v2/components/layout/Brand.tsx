import Image from "next/image";

export default function Brand({ collapsed = false, login = false }) {
  return <div className="flex shrink-0 items-center gap-2">
    <Image src="/imgs/icon.png" unoptimized alt={collapsed ? "Alego" : ""}
      width={40} height={40} className={"object-contain " + (login ? "size-10" : "size-8")} />
    {!collapsed && <span className={login ? "text-base font-bold tracking-tight text-slate-900" :
      "text-xl font-semibold tracking-tight text-foreground"}>Alego</span>}
  </div>;
}
