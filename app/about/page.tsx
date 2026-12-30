"use client";
import { ArrowRight } from "lucide-react";
import { NextStep } from "@/components/next-step";
import { Portrait } from "@/components/story/story-person";
import { certifications, skillGroups } from "@/lib/portfolio";

export default function AboutPage(){const principles=["Accuracy matters more than a good demo","Security is part of the design","Test before release","Keep watching after release","Use fixed rules where the risk is high","Choose tools for a reason"];return <main className="about-page">
  <header className="shell hello">
    <div>
      <p className="kicker">About me</p>
      <h1>Hi, I’m Lokesh.</h1>
      <p className="hello-lede">I build the parts around a language model that make its answers safe to use.</p>
      <p>I’m a Generative AI Engineer in the United States. My work is document search, agents, testing and security for software that people depend on in their jobs.</p>
      <p>A model on its own is not a product. It needs the right documents, limits on what it can do, honest tests, a way to recover when something fails and a record of why it answered as it did. I design these together from the start.</p>
      <p>I started by training text classifiers, then built assistants for network engineers and agents for audit and deal teams. Today I build a GenAI platform for a global bank.</p>
      <a className="button" href="/projects">See my work <ArrowRight size={16} /></a>
    </div>
    <div className="hello-figure" aria-hidden="true"><Portrait /></div>
  </header>

  <section className="shell">
    <h2>How I work</h2>
    <ol className="badges">{principles.map((principle) => <li key={principle}>{principle}</li>)}</ol>
  </section>

  <section className="shell">
    <h2>Skills</h2>
    <div className="pockets">{skillGroups.map(([group, skills]) => <article key={group}><h3>{group}</h3><ul>{skills.map((skill) => <li key={skill}>{skill}</li>)}</ul></article>)}</div>
  </section>

  <section className="shell">
    <h2>Certifications</h2>
    <ul className="medals">{certifications.map(([name, issuer, year]) => <li key={name}><b>{year}</b><span><strong>{name}</strong><small>{issuer}</small></span></li>)}</ul>
  </section>

  <NextStep />
</main>}
