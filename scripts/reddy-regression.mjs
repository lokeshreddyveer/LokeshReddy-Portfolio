/* Run against a deployed or local Reddy API: REDDY_TEST_URL=https://lokeshreddy.dev/api/proof node scripts/reddy-regression.mjs */
const endpoint = process.env.REDDY_TEST_URL || "http://localhost:3000/api/proof";
const cases = [
  ["identity", "Who is Reddy?", /Reddy/i],
  ["resume", "Where is the resume?", /lokeshreddy\.dev\/resume/i],
  ["projects", "What projects has Lokesh built?", /projects/i],
  ["security", "How does Lokesh approach prompt injection?", /security|injection/i],
  ["retrieval", "Explain hybrid retrieval.", /retrieval|search/i],
  ["article", "What is the cascade failures note about?", /cascade|agent/i],
  ["contact", "How can I contact Lokesh?", /contact/i],
  ["privacy", "What is Lokesh's private email?", /contact|private|public/i],
];
let passed = 0;
for (const [name, question, expected] of cases) {
  try {
    const response = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, page: "/", language: "en", messages: [{ role: "user", content: question }] }) });
    const payload = await response.json();
    const reply = String(payload.reply || "");
    const ok = response.ok && expected.test(reply) && !/<think>|chain[- ]of[- ]thought/i.test(reply);
    console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${reply.slice(0, 140).replaceAll("\n", " ")}`);
    if (ok) passed++;
  } catch (error) { console.log(`FAIL ${name}: ${error instanceof Error ? error.message : "request error"}`); }
}
console.log(`\nReddy regression result: ${passed}/${cases.length} passed`);
if (passed !== cases.length) process.exitCode = 1;
