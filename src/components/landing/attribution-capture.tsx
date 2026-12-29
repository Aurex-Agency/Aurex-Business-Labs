"use client";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";
import { audit } from "@/content/audit";
import { metaStandard } from "@/lib/analytics";
import { roofingPath } from "@/lib/checkup-attribution";

export function AttributionCapture() {
  const pathname = usePathname();
  const params = useSearchParams();
  const lastPage = useRef("");
  useEffect(() => {
    if (pathname === lastPage.current) return;
    lastPage.current = pathname;
    if (pathname === roofingPath || pathname === audit.path) {
      metaStandard("ViewContent", undefined, {
        content_ids: [audit.planId],
        content_name: audit.name,
        content_category:
          pathname === roofingPath ? "Roofing" : "Service businesses",
        value: audit.price,
        currency: "USD",
      });
    }
  }, [pathname]);
  useEffect(() => {
    captureAttribution();
  }, [pathname, params]);
  return null;
}
