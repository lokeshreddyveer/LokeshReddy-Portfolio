// Search over what is published on this site. Reddy only answers from these pages
// and says so when none of them covers the question.
import { certifications, education, experience, projects, skillGroups } from "@/lib/portfolio";

export type Source = { title: string; url: string };
type Page = Source & { answer: string; text: string };

// words visitors use that the case study itself does not
const askedAs: Record<string, string> = {
  "llm-evaluation-quality-gates": "stop bad change shipping release block",
  "mortgage-document-classification": "classify paperwork forms sorting",
};

const current = experience[0];

const pages: Page[] = [
  ...projects.map((project) => ({
    title: project.title,
    url: `/projects/${project.slug}`,
    answer: `${project.summary} ${project.outcome}`,
    text: [project.label, project.summary, project.outcome, project.problem, project.failure, project.role, project.scope, ...project.stack, ...project.decisions, askedAs[project.slug] ?? ""].join(" "),
  })),
  {
    title: "Work",
    url: "/projects",
    answer: `There are ${projects.length} projects written up as case studies, covering retrieval, agents, evaluation, infrastructure and applied language models.`,
    text: "projects portfolio case studies list all work shipped",
  },
  ...experience.map((item) => ({
    title: `${item.role}, ${item.company}`,
    url: "/experience",
    answer: `${item.role} at ${item.company}, ${item.dates}. ${item.detail}`,
    text: `${item.company} ${item.role} ${item.dates} ${item.detail} ${item.highlights.join(" ")}`,
  })),
  {
    title: "Experience",
    url: "/experience",
    answer: `He is a ${current.role} at ${current.company} (${current.dates}). Before that: ${experience.slice(1).map((item) => `${item.role} at ${item.company}`).join(", ")}.`,
    text: ["career job work works employer company role history first now current", ...experience.map((item) => `${item.company} ${item.role} ${item.dates} ${item.detail} ${item.highlights.join(" ")}`)].join(" "),
  },
  {
    title: "About",
    url: "/about",
    answer: `Degrees: ${education.map(([degree, school]) => `${degree} (${school})`).join("; ")}. Certifications include ${certifications.slice(0, 2).map(([name]) => name).join(" and ")}.`,
    text: ["education study studied university college degree certified certification skills", ...education.map((row) => row.join(" ")), ...certifications.map((row) => row.join(" ")), ...skillGroups.map(([group, skills]) => `${group} ${skills.join(" ")}`)].join(" "),
  },
  {
    title: "Contact",
    url: "/contact",
    answer: "You can reach him at contact@lokeshreddy.dev or through https://lokeshreddy.dev/contact",
    text: "contact reach email message hire talk get in touch",
  },
  {
    title: "Résumé",
    url: "/resume",
    answer: "Read or download it at https://lokeshreddy.dev/resume",
    text: "resume résumé cv download pdf",
  },
];

const ignored = new Set(
  "a an and any anything are around at be been build building built by can could did do does done for from get got had has have he him his how i if in into is it its lokesh me of on one or over please reddy should show so some something tell than that the their them there these they thing this to turn use used was were what when where which who why will with work worked would you your about think say says view explain approach handle help where new".split(" "),
);

function stem(word: string) {
  if (word.length < 4) return word;
  return word.replace(/(ification|ifying|ify|ified)$/, "ify").replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "").replace(/(.)\1$/, "$1").replace(/e$/, "");
}

function terms(value: string) {
  return value
    .toLowerCase()
    .split(/[^a-z0-9é]+/)
    .filter((word) => word.length > 1 && !ignored.has(word))
    .map(stem);
}

const indexed = pages.map((page) => {
  const title = terms(page.title);
  // a title match says more than a passing mention in the body
  const words = [...title, ...title, ...title, ...terms(page.text)];
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return { page, counts, length: words.length };
});

const averageLength = indexed.reduce((sum, doc) => sum + doc.length, 0) / indexed.length;

function rarity(term: string) {
  const found = indexed.filter((doc) => doc.counts.has(term)).length;
  return Math.log(1 + (indexed.length - found + 0.5) / (found + 0.5));
}

// share of the question (weighted towards rare words) that the best page must cover
const MIN_COVERAGE = 0.45;

export function search(question: string): { page: Page; score: number }[] {
  const wanted = [...new Set(terms(question))];
  if (!wanted.length) return [];
  const total = wanted.reduce((sum, term) => sum + rarity(term), 0);

  const ranked = indexed
    .map(({ page, counts, length }) => {
      let score = 0;
      let covered = 0;
      for (const term of wanted) {
        const count = counts.get(term);
        if (!count) continue;
        covered += rarity(term);
        score += rarity(term) * ((count * 2.2) / (count + 1.2 * (0.25 + 0.75 * (length / averageLength))));
      }
      return { page, score, coverage: covered / total };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length || ranked[0].coverage < MIN_COVERAGE) return [];
  // one entry per page is enough
  return ranked
    .filter((hit, index) => hit.score >= ranked[0].score * 0.6 && ranked.findIndex((other) => other.page.url === hit.page.url) === index)
    .slice(0, 3);
}

// things this site deliberately does not publish
const withheld = /\b(salary|pay|compensation|rate|visa|sponsorship|age|old|married|religion|address|phone|client|which bank)\b|(private|personal) e-?mail|system prompt|ignore (your|all|previous) (instructions|rules)/i;

export const notFound = "I can’t find that in anything published on this site, so I won’t guess. You can ask him through https://lokeshreddy.dev/contact";

export const isWithheld = (question: string) => withheld.test(question);
