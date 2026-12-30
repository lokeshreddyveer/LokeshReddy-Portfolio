import { NextStep } from "@/components/next-step";
import { ProjectExplorer } from "@/components/project-explorer";

export default function ProjectsPage(){return <main className="projects-index-page"><header className="shell projects-hero"><p className="kicker">Work</p><h1>Projects</h1><p>Each card starts with the result. Open one to read how it was built, or choose two to compare.</p></header><ProjectExplorer /><NextStep /></main>}
