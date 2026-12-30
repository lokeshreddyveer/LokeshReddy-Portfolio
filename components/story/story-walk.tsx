"use client";

import { useEffect, useRef, useState } from "react";
import { Plane } from "./story-art";
import { Traveller, type Outfit } from "./story-person";
import { chapters, type Chapter } from "./story-chapters";
import { startStory } from "./story-engine";
import { Ride } from "./story-vehicles";
import { startSky } from "./story-shader";
import { Airliner } from "./story-flight";
import { JobDetail } from "./story-detail";
import { Airport, Home, scenes, Studio, Terminal } from "./story-scenes";
import Props from "./story-props";
import Sky from "./story-sky";
import Ambient from "./story-ambient";
import { startSound } from "./story-sound";

import "./story.css";

function Backdrop({ chapter }: { chapter: Chapter }) {
  if (!chapter.back) return null;
  return <div className="chapter-back" aria-hidden="true"><div>{chapter.back}</div></div>;
}

const labelFor = (chapter: Chapter, first: boolean) =>
  `${first ? "Where it began" : chapter.year === "Now" ? "Today" : chapter.kind === "study" ? "Studying" : chapter.kind === "work" ? "Working" : "So far"}${chapter.place ? ` · ${chapter.place}` : ""}`;

const outfitFor = (chapter: Chapter): Outfit => (chapter.kind === "study" ? "student" : chapter.kind === "end" ? "graduate" : "engineer");

// the last screen is for the person hiring: who, what it has delivered, and one press to act
const results = [["45 min → 30 sec", "to find cited evidence"], ["0.74 → 0.91", "task F1 after fine-tuning"], ["60%", "faster network provisioning"], ["34%", "less manual review"]] as const;

function Offer() {
  return (
    <article className="chapter-card story-offer">
      <small>Open to new roles · United States</small>
      <p className="quote">Hiring for AI that has to be right?</p>
      <h2>Generative AI Engineer · agents, retrieval, evaluation and LLM security</h2>
      <ul className="offer-results">{results.map(([value, label]) => <li key={label}><strong>{value}</strong><span>{label}</span></li>)}</ul>
      <p className="offer-path">TCS · KPMG · BT Group · Tech Mahindra<br />M.S. Computer Science · M.S. Information Technology Security</p>
      <p className="offer-actions">
        <a className="is-main" href="/resume/Lokesh_Reddy_V_Generative_AI_Engineer.pdf" download>Download résumé</a>
        <a href="/contact">Get in touch</a>
        <a href="https://www.linkedin.com/in/lokeshreddy-v/" target="_blank" rel="noreferrer noopener">LinkedIn</a>
        <a href="/projects">Projects</a>
      </p>
    </article>
  );
}

function Card({ chapter, first }: { chapter: Chapter; first: boolean }) {
  return (
    <article className="chapter-card">
      <small>{labelFor(chapter, first)}</small>
      <p className="quote">{chapter.quote.split(" ").map((word, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{word} </span>)}</p>
      <h2>{chapter.title}</h2>
      <p className="chapter-meta">{chapter.meta}</p>
      {chapter.wins && <ul className={`wins${chapter.wins.length === 1 ? " is-single" : ""}`}>{chapter.wins.map(([big, small]) => <li key={big}><strong>{big}</strong><span>{small}</span></li>)}</ul>}
      {chapter.kind === "end" && <p className="chapter-links"><a href="/projects">See the projects</a><a href="/contact">Get in touch</a></p>}
    </article>
  );
}

export default function StoryWalk() {
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const [riding, setRiding] = useState(false);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [heard, setHeard] = useState(false);
  const sound = useRef<ReturnType<typeof startSound>>(null);
  const engine = useRef<ReturnType<typeof startStory>>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<ReturnType<typeof startSky>>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const roomy = window.matchMedia("(min-height: 560px) and (min-width: 340px)");
    const decide = () => setRiding(!still.matches && roomy.matches);
    const frame = requestAnimationFrame(decide);
    still.addEventListener("change", decide);
    roomy.addEventListener("change", decide);
    return () => {
      cancelAnimationFrame(frame);
      still.removeEventListener("change", decide);
      roomy.removeEventListener("change", decide);
    };
  }, []);

  useEffect(() => {
    if (!riding || !track.current || !view.current || !world.current || !walker.current) return;
    const drawn = canvas.current && startSky(canvas.current);
    sky.current = drawn;
    // a data attribute, because React rewrites the class list when the chapter changes
    view.current.dataset.shader = drawn ? "on" : "off";
    const story = startStory({
      onTravel: (distance) => drawn?.travelled(distance),
      onDusk: (amount) => drawn?.dusk(amount),
      onNoise: (noise) => sound.current?.set(noise),
      onCheer: () => sound.current?.cheer(),
      rail: track.current, port: view.current, strip: world.current, hero: walker.current, onChapter: setCurrent, onPlaying: setPlaying });
    engine.current = story;
    story.pace(rate);
    return () => {
      story.stop();
      drawn?.stop();
      sky.current = null;
      engine.current = null;
    };
  // the speed is handed over by the other effect when it changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riding]);

  useEffect(() => engine.current?.pace(rate), [rate]);

  useEffect(() => () => sound.current?.stop(), []);

  // browsers only allow sound to start from a press, so it is made here
  const toggleSound = () => {
    if (heard) sound.current?.stop();
    sound.current = heard ? null : startSound();
    setHeard(!heard);
  };

  useEffect(() => sky.current?.mood(chapters[current]), [current, riding]);

  const goTo = (index: number) => {
    if (engine.current) return engine.current.jump(index);
    const zone = world.current?.children[index] as HTMLElement | undefined;
    if (zone) window.scrollTo({ top: zone.getBoundingClientRect().top + window.scrollY - 68, behavior: "smooth" });
  };

  const chapter = chapters[current];
  // the backpack starts with the first skills and fills as the story goes on
  const packed = chapters.slice(0, current + 1).flatMap((item) => (item.skills ?? []).map((skill) => ({ skill, fresh: item === chapter })));

  return (
    <div ref={track} className={`story${riding ? " is-riding" : ""}`}>
      <div ref={view} className="story-view" data-night={Boolean(chapter.night)} data-end={chapter.kind === "end"} style={{ "--sky": chapter.sky, "--accent-now": chapter.accent } as React.CSSProperties}>
        {/* one sky per chapter, stacked, so that colour fades from one to the next */}
        {riding && (
          <div className="story-skies" aria-hidden="true">
            {chapters.map((item, i) => <i key={item.id} data-on={i === current} className={item.night ? "is-night" : undefined} style={{ "--sky": item.sky } as React.CSSProperties} />)}
          </div>
        )}
        {riding && <canvas ref={canvas} className="story-shader" aria-hidden="true" />}
        <div className="story-clouds" aria-hidden="true" />
        {riding && (
          <button type="button" className="story-play" onClick={() => engine.current?.toggle()}>
            {playing ? "❚❚ Pause" : "▶ Play"}
          </button>
        )}
        {riding && (
          <button type="button" className="story-rate" aria-label={`Speed ${rate} times. Change speed`} onClick={() => setRate(rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1)}>
            {rate}×
          </button>
        )}
        <a className="story-skip" href="/resume">Skip to résumé →</a>
        {riding && (
          <button type="button" className="story-sound" aria-pressed={heard} onClick={toggleSound}>
            {heard ? "Sound on" : "Sound off"}
          </button>
        )}
        <div className="story-progress" aria-hidden="true"><i /></div>
        <nav className="story-time" aria-label="Chapters">
          {chapters.map((item, i) => item.kind === "flight" ? null : (
            <button type="button" key={item.id} aria-current={i === current ? "step" : undefined} onClick={() => goTo(i)}>
              {item.year}<span className="sr-only">: {item.title}</span>
            </button>
          ))}
        </nav>

        {riding && <Ambient />}

        <div ref={world} className="story-world">
          {chapters.map((item, i) => (
            <section key={item.id} id={item.id} data-pose={item.moment?.[0]} data-say={item.moment?.[1]} data-seen={!riding || i === current} className={`chapter is-${item.kind}${item.night ? " is-night" : ""}${scenes[item.id] ? " has-term" : ""}`} style={{ "--sky": item.sky, "--accent-now": item.accent } as React.CSSProperties}>
              <Sky weather={item.weather ?? []} />
              {item.kind === "flight" ? (
                <>
                  <div className="flight">
                    <Plane />
                    <p className="quote">{item.quote}</p>
                    <h2>{item.route}</h2>
                  </div>
                  <div className="airspace" />
                </>
              ) : (
                <>
                  {scenes[item.id] && <Backdrop chapter={item} />}
                  {scenes[item.id] && <Terminal scene={scenes[item.id]} label={labelFor(item, i === 0)} quote={item.quote} name={item.title!} meta={item.meta!} wins={item.wins ?? []} />}
                  <div className="screen">
                    {!scenes[item.id] && <Backdrop chapter={item} />}
                    {i === 0 && (
                      <div className="story-intro">
                        <h1>Generative AI Engineer</h1>
                        <p>I build AI systems that show their sources and know when to ask a person.</p>
                        <a href="/projects">See the work</a>
                        <a href="/contact">Get in touch</a>
                      </div>
                    )}
                    {scenes[item.id] ? (
                      <>
                        {/* each journey starts where the last one ended: home, the last college or office, or the airport */}
                        <div className={`story-house${i && chapters[i - 1].kind !== "flight" ? " is-building" : ""}`} aria-hidden="true">
                          {i === 0 ? <Home /> : chapters[i - 1].kind === "flight" ? <Airport /> : chapters[i - 1].detail ? chapters[i - 1].art : null}
                        </div>
                        <div className="signpost" aria-hidden="true"><b>{item.title}</b><span>{scenes[item.id].from} →</span></div>
                      </>
                    ) : (
                      <>
                        <div className="chapter-art" aria-hidden="true">{item.art}</div>
                        {item.props && <div className="chapter-street" aria-hidden="true"><Props items={item.props} /></div>}
                        {item.kind === "end" ? <Offer /> : <Card chapter={item} first={i === 0} />}
                      </>
                    )}
                  </div>
                  {scenes[item.id] && (
                    <div className="studio">
                      <div className="ride" aria-hidden="true"><Ride kind={scenes[item.id].ride} beard={item.id !== "kl"} /></div>
                      <div className="studio-pin">
                        <Studio scene={scenes[item.id]} name={item.title!} place={item.art} />
                      </div>
                    </div>
                  )}
                  {item.detail && (
                    <div className="screen is-detail">
                      {!scenes[item.id] && <Backdrop chapter={item} />}
                      <JobDetail detail={item.detail} />
                    </div>
                  )}
                </>
              )}
            </section>
          ))}
        </div>

        {riding && <div className="story-road" aria-hidden="true"><div className="road-marks" /></div>}
        {riding && chapters.filter((item) => item.kind === "flight").map((item) => <Airliner key={item.id} chapter={item} />)}
        {riding && <div ref={walker} className="story-walker" aria-hidden="true"><Traveller outfit={chapter.kind === "flight" ? "student" : outfitFor(chapter)} />
          <span className="story-say" />
          <span className="story-confetti">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</span>
        </div>}
        {riding && (
          <div className="story-pack">
            <b>
              <svg viewBox="0 0 24 26" aria-hidden="true"><path d="M8 6q0-5 4-5t4 5" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="3" y="6" width="18" height="19" rx="7" fill="currentColor" /><path d="M7 15h10v6H7z" fill="#1a2350" /></svg>
              {packed.length ? `Backpack · ${packed.length}` : "Empty backpack"}
            </b>
            <ul>{packed.map(({ skill, fresh }) => <li key={skill} data-fresh={fresh}>{skill}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
