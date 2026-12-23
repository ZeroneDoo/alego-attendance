import { useEffect, useRef } from "react";

export function usePageView(path: string, account?: number) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!account) {
      last.current = null;
      return;
    }
    const key = account + ":" + path;
    function record() {
      if (document.visibilityState !== "visible" || last.current === key) return;
      last.current = key;
      void fetch("/api/bff/telemetry/view", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: "{}", referrerPolicy: "no-referrer", cache: "no-store",
      }).catch(() => {});
    }
    record();
    document.addEventListener("visibilitychange", record);
    return () => document.removeEventListener("visibilitychange", record);
  }, [path, account]);
}
