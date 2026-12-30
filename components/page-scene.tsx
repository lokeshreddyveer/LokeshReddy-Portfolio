"use client";

import { usePathname } from "next/navigation";
import Robot, { type Prop } from "@/components/journey/robot";
import { Castle, Flags, Hills, Mailbox, Signpost, Skyline } from "@/components/journey/scenery";

// each page borrows the sky of its stop on the home walk
const scenes: Record<string, { sky: string; night?: boolean; art: React.ReactNode; holding: Prop }> = {
  projects: { sky: "#18245c", night: true, art: <Skyline />, holding: "lens" },
  experience: { sky: "#ffc9ae", art: <Flags />, holding: "flag" },
  "how-i-build": { sky: "#b9ecd9", art: <Castle />, holding: "lens" },
  about: { sky: "#bfe4ff", art: <Signpost />, holding: "wave" },
  contact: { sky: "#2f5bff", night: true, art: <Mailbox />, holding: "letter" },
  resume: { sky: "#9fd6ff", art: <Hills />, holding: "book" },
};

export default function PageScene() {
  const scene = scenes[usePathname().split("/")[1]];
  if (!scene) return null;
  return (
    <div className={`page-scene${scene.night ? " is-night" : ""}`} style={{ "--sky": scene.sky } as React.CSSProperties} aria-hidden="true">
      <div className="page-scene-inner">
        <Robot holding={scene.holding} />
        {scene.art}
      </div>
    </div>
  );
}
