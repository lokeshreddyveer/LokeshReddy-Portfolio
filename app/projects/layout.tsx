import { pageMetadata } from "@/lib/seo";
import "../projects.css";
import "../apps/apps.css";
export const metadata = pageMetadata("/projects", "Projects | Lokesh Reddy V", "Engineering case studies across RAG, agents, evaluation, infrastructure, and applied NLP, alongside independent native apps StreamSetu and BrowserSetu.");
export default function ProjectsLayout({ children }: { children: React.ReactNode }) { return children; }
