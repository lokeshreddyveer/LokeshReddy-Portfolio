import { ArrowRight } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import RequestPath from "@/components/request-path";
import AttackLab from "@/components/attack-lab";
import ReleaseGate from "@/components/release-gate";

const rules = [
  ["Show the source", "Every claim links to an approved document. When there is none, the system says so."],
  ["Set limits in code", "Permissions, personal data, output formats and approvals are enforced by software, not asked for in a prompt."],
  ["Test before release", "Accuracy, safety, speed, cost and past failures are each measured separately."],
  ["Start with fixed steps", "Give an agent more freedom only when fixed steps and limited tools cannot do the job."],
  ["Keep a record", "Log what ran and why, with sensitive values removed."],
] as const;

export default function HowIBuildPage() {
  return <main className="how-page">
    <PageHeading eyebrow="How I build" title="Five rules I build by" intro="The model is one part of the system. These rules cover everything around it, with three demos you can try." />
    <section className="shell">
      <ol className="rules">{rules.map(([title, text]) => <li key={title}><h2>{title}</h2><p>{text}</p></li>)}</ol>
    </section>

    <p className="shell">Reddy, the assistant in the corner of this site, follows the first and third rules. <a href="/how-i-build/reddy">See how Reddy is tested →</a></p>

    <section className="shell try-head" id="path">
      <h2>Follow a request</h2>
      <p>A question passes seven checks before an answer goes out. Choose one, or play them all.</p>
    </section>
    <RequestPath />

    <div id="attack"><AttackLab /></div>

    <section className="shell gate-grid" id="gate">
      <div>
        <h2>Try a release check</h2>
        <p>Raise the minimum score and see which check stops the release first.</p>
      </div>
      <ReleaseGate />
    </section>
  </main>;
}
