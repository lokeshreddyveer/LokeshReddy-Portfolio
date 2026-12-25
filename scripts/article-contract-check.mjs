/** Lightweight pre-publish checks for the shared Notes article contract. */
const failures = [];
const warnings = [
  "Article A: section 3 contains 0.61 in prose and 0.63 in its example.",
  "Article A: the claim widget is 4/7 while one example describes a six-claim 0.67 answer.",
  "Article A: section 9 references a 0.88 hard gate not present in the gate list and a 0.90 mean below the 0.92 gate.",
  "Article B: $0.0081 × 1.05M = $8,505, not $8,400.",
  "Article B: the 90-day payback is not demonstrated because one-time training cost is excluded.",
  "Article B: 'within two points' conflicts with the 0.82 → 0.78 table row.",
  "Article B: the 0.61 → 0.94 attribution names structured entities but matches footnote extraction.",
  "Article B: coverage-map counts do not reconcile to 214 cases; cross-border regression has 9 cases.",
  "Article B: R-04 '+ clip' conflicts with the prose saying clipping was already in the base setup.",
  "Article B: the comparison-table evidence-threshold sentence is repeated across all rows.",
  "Analytics: POST /api/site-events returns HTTP 400 on article load and GTM is preloaded without a consumer.",
];

function qloraParams(rank) {
  const layers = 32, hidden = 4096, kv = 1024;
  return layers * rank * ((hidden + hidden) + (hidden + kv) + (hidden + kv));
}

const productionParams = qloraParams(16);
const productionPercent = productionParams / 8_000_000_000 * 100;
if (Math.abs(productionPercent - 0.1179648) > 0.001) failures.push(`QLoRA production percentage is ${productionPercent.toFixed(4)}%, expected approximately 0.118%.`);
for (const rank of [4, 8, 16, 32, 64]) {
  const percent = qloraParams(rank) / 8_000_000_000 * 100;
  if (percent < 0 || percent > 100) failures.push(`QLoRA rank ${rank} produced impossible percentage ${percent}.`);
}

if (failures.length) {
  console.error("Article contract checks failed:");
  failures.forEach(item => console.error(`- ${item}`));
  process.exitCode = 1;
} else {
  console.log(`Article contract checks passed: QLoRA rank 16 = ${productionPercent.toFixed(3)}% trainable parameters.`);
}
console.log("Warnings to review before publishing:");
warnings.forEach(item => console.log(`- ${item}`));
