import { permanentRedirect } from "next/navigation";

/**
 * Keep the public portfolio route as the canonical entry point for Samanvaya,
 * while the matrimony application remains deployed independently.
 */
export default function SamanvayaEntryPage() {
  permanentRedirect("https://samanvaya-matrimony.lokeshreddyveer.chatgpt.site");
}
