import { education, experience } from "@/lib/portfolio";
import { BankPlatform, CampusIndia, CampusUk, CampusUs, GlassTower, Horizon, OfficeIndia, TelecomUk } from "./story-art";
import { Bluegrass, Bridge, IndiaCity, Krishna, London, Nottingham, Skyline } from "./story-backdrops";
import type { Detail } from "./story-detail";
import type { Prop } from "./story-props";
import type { Weather } from "./story-sky";

export type Chapter = {
  id: string;
  kind: "study" | "work" | "flight" | "end";
  year: string;
  quote: string;
  sky: string;
  accent: string;
  night?: boolean;
  weather?: Weather[];
  props?: Prop[];
  title?: string;
  meta?: string;
  place?: string;
  wins?: [string, string][];
  skills?: string[];
  art?: React.ReactNode;
  back?: React.ReactNode;
  route?: string;
  detail?: Detail;
  /** what he does, and says, when he stops here */
  moment?: [pose: "cheer" | "thumb" | "point" | "pump" | "welcome", words: string];
};

const job = (company: string) => {
  const found = experience.find((item) => item.company === company)!;
  return { title: company, meta: `${found.role} · ${found.dates}` };
};

const school = (name: string) => {
  const [degree, title, dates] = education.find((item) => item[1] === name)!;
  return { title, meta: `${degree} · ${dates}` };
};

// told in order: from the first day of college to today
export const chapters: Chapter[] = [
  {
    id: "kl", kind: "study", year: "2014", ...school("KL University"), place: "Andhra Pradesh, India",
    moment: ["cheer", "Yahoo!"], quote: "It all began with circuits and code.",
    wins: [["B.Tech", "Electronics & Computer Engineering"]],
    skills: ["Electronics", "Computer engineering"],
    sky: "#ffd59e", accent: "#b4532a", weather: ["petals", "birds"], props: ["bench", "rickshaw", "bush"],
    art: <CampusIndia />, back: <Krishna />,
  },
  {
    id: "tm", kind: "work", year: "2018", ...job("Tech Mahindra"), place: "India",
    moment: ["thumb", "Shipped it!"], quote: "First models in the wild, each with a score to prove it.",
    wins: [["93.4%", "macro F1 on mortgage files"], ["50,000+", "feedback records a day"], ["31%", "fewer misrouted tickets"]],
    skills: ["BERT", "RoBERTa", "APIs"],
    sky: "#ffbd95", accent: "#c8423a", weather: ["petals"], props: ["rickshaw", "chai", "bush"],
    art: <OfficeIndia />, back: <IndiaCity />,
    detail: { company: "Tech Mahindra", projects: ["mortgage-document-classification", "customer-sentiment-product-intelligence", "it-service-ticket-routing"], tools: ["BERT", "RoBERTa", "Flask", "MLflow", "PostgreSQL", "scikit-learn", "spaCy"] },
  },
  { id: "to-uk", kind: "flight", year: "2020", quote: "India behind, England ahead.", route: "India → United Kingdom", sky: "#ffc49a", accent: "#d9632f", weather: ["birds"] },
  {
    id: "ntu", kind: "study", year: "2020", ...school("Nottingham Trent University"), place: "Nottingham, United Kingdom",
    moment: ["cheer", "Master’s, done!"], quote: "Security first. The habit stuck.",
    wins: [["M.S.", "Information Technology Security"]],
    skills: ["IT security"],
    sky: "#c4d8ea", accent: "#d0246b", weather: ["rain", "birds"], props: ["phonebox", "bench", "bush"],
    art: <CampusUk />, back: <Nottingham />,
  },
  {
    id: "bt", kind: "work", year: "2021", ...job("BT Group"), place: "United Kingdom",
    moment: ["point", "Look, it works!"], quote: "First AI near production. A person held the key.",
    wins: [["60%", "faster provisioning"], ["74%", "fewer template errors"], ["41%", "more fixed on first contact"]],
    skills: ["Runbook search", "Terraform", "Human approval"],
    sky: "#a9bcdf", accent: "#5514b4", weather: ["rain"], props: ["postbox", "lamp", "bus"],
    art: <TelecomUk />, back: <London />,
    detail: { company: "BT Group", projects: ["infraspeak", "engineering-knowledge-assistant", "noc-fault-intelligence"], tools: ["Azure OpenAI", "FastAPI", "FAISS", "Weaviate", "Terraform", "Ansible", "Python"] },
  },
  { id: "to-us", kind: "flight", year: "2023", quote: "Across the Atlantic.", route: "United Kingdom → United States", sky: "#6fb3ff", accent: "#1f6feb", weather: ["birds"] },
  {
    id: "cu", kind: "study", year: "2023", ...school("Campbellsville University"), place: "Kentucky, United States",
    moment: ["cheer", "Two master’s!"], quote: "Back to class, with real systems on my mind.",
    wins: [["M.S.", "Computer Science"]],
    skills: ["Computer science", "Kubernetes"],
    sky: "#a9d8ff", accent: "#c2453b", weather: ["leaves", "birds"], props: ["bench", "bush", "mailbox"],
    art: <CampusUs />, back: <Bluegrass />,
  },
  {
    id: "kpmg", kind: "work", year: "2024", ...job("KPMG"), place: "United States",
    moment: ["pump", "30 seconds!"], quote: "An answer without a source is only a guess.",
    wins: [["45 min → 30 sec", "to find cited evidence"], ["34%", "less manual review"], ["0.74 → 0.91", "F1 after fine-tuning"]],
    skills: ["Agents", "Evaluation", "Fine-tuning"],
    sky: "#16245e", accent: "#1f6feb", night: true, weather: ["stars", "fireflies"], props: ["lamp", "hydrant", "taxi"],
    art: <GlassTower />, back: <Skyline />,
    detail: { company: "KPMG", projects: ["audit-intelligence-platform", "deal-advisory-due-diligence", "domain-adapted-llama3"], tools: ["Azure OpenAI", "LangGraph", "Pinecone", "FastAPI", "RAGAS", "Llama 3", "QLoRA", "MLflow"] },
  },
  {
    id: "tcs", kind: "work", year: "Now", ...job("Tata Consultancy Services"), place: "United States",
    moment: ["point", "Still building!"], quote: "Today, my agents ask before they act.",
    wins: [["Agents", "plan, check and report on paid media"], ["A person", "approves every launch and big budget move"], ["Cited", "answers that respect who is asking"]],
    skills: ["LangGraph", "Injection defence", "Release tests"],
    sky: "#2b3274", accent: "#7b5cff", night: true, weather: ["stars"], props: ["lamp", "taxi", "bench"],
    art: <BankPlatform />, back: <Bridge />,
    detail: { company: "Tata Consultancy Services", projects: [], tools: ["Next.js", "FastAPI", "LangGraph"], flow: ["Plan the campaign", "Check compliance", "A person approves", "Launch", "Report results"] },
  },
  { id: "next", kind: "end", year: "Next", moment: ["welcome", "Let’s build what’s next."], quote: "That is the road so far.", title: "What comes next", meta: "Three countries, two master’s degrees, and still learning.", sky: "#ffb38a", accent: "#e8663a", weather: ["petals"], art: <Horizon /> },
];
