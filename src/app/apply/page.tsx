import { permanentRedirect } from "next/navigation";
export default function LegacyAudit() {
  permanentRedirect("/business-checkup");
}
