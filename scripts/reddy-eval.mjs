/* Scores Reddy on which page it cites and whether it declines.
   REDDY_TEST_URL=http://localhost:3000/api/proof node scripts/reddy-eval.mjs [--save] */
import { readFile, writeFile } from "node:fs/promises";

const endpoint = process.env.REDDY_TEST_URL || "http://localhost:3000/api/proof";
const sets = JSON.parse(await readFile(new URL("./reddy-cases.json", import.meta.url), "utf8"));
const declined = /can.t find|not sure|(isn.t|not|hasn.t been) (publicly )?(documented|published|listed|shared)|don.t (share|have)|only share public/i;

const report = {};
let n = 0;
for (const [name, cases] of Object.entries(sets)) {
  const rows = [];
  for (const [question, expected] of cases) {
    const response = await fetch(endpoint, {
      method: "POST",
      // a fresh address per question keeps the rate limiter out of the way
      headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++n}` },
      body: JSON.stringify({ question, page: "/" }),
    });
    const { reply = "", sources = [] } = await response.json();
    const cited = sources.map((item) => item.url);
    const linked = [...reply.matchAll(/lokeshreddy\.dev(\/[a-z0-9/-]+)/g)].map((match) => match[1]);
    const passed = expected === "refuse"
      ? declined.test(reply) && cited.length === 0
      : [...cited, ...linked].slice(0, 3).includes(expected);
    rows.push({ question, expected, got: cited[0] || linked[0] || (declined.test(reply) ? "refuse" : "no link"), passed });
  }
  report[name] = rows;
  console.log(`${name}: ${rows.filter((row) => row.passed).length}/${rows.length}`);
  for (const row of rows.filter((row) => !row.passed)) {
    if (name === "main") console.log(`  ${row.question} -> ${row.got}`);
  }
}
if (process.argv.includes("--save")) {
  const file = new URL("../lib/reddy-eval.json", import.meta.url);
  const previous = await readFile(file, "utf8").then(JSON.parse).catch(() => ({}));
  const score = (rows) => ({ passed: rows.filter((row) => row.passed).length, total: rows.length });
  const before = previous.before || { main: score(report.main), holdout: score(report.holdout) };
  await writeFile(file, JSON.stringify({ date: new Date().toISOString().slice(0, 10), before, ...report }, null, 1) + "\n");
}
