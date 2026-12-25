import { pageMetadata } from "@/lib/seo";
import "../engineering-platform.css";

export const metadata = pageMetadata("/standards", "Engineering Standards | Lokesh Reddy V", "The engineering standards behind Lokesh Reddy V's production GenAI portfolio: evidence, security, evaluation, and operational control.");

export default function StandardsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
