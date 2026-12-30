// Each chapter in pictures: the way there, then the place where the work gets done.

import { Office } from "./story-furniture";
import { Seated } from "./story-person";

const ink = "#10183d";

import type { Vehicle } from "./story-vehicles";
export type Scene = { ride: Vehicle; seat: "bench" | "desk"; from: string; to: string; file: string; code: string; out: string };

// The screens tell the story in code: each file starts from what the chapter before it taught.
export const scenes: Record<string, Scene> = {
  kl: { ride: "bike", seat: "bench", from: "2014", to: "2018", file: "me.c", out: "Degree: Electronics & Computer Engineering", code: `int main(void) {
  Student me = { .age = TEEN, .knows = 0 };

  for (me.year = 2014; me.year < 2018; me.year++) {
    learn(&me, CIRCUITS);
    learn(&me, CODE);
  }

  graduate(&me);
  return 0;   // no errors. a few warnings.
}` },
  tm: { ride: "car", seat: "desk", from: "2018", to: "2019", file: "first_job.py", out: "93.4% macro F1 on mortgage documents", code: `from kl import logic

# first job: teach a model to read
for ticket in inbox:
    team, sure = model.read(ticket)

    if sure:
        route(ticket, team)
    else:
        ask_a_person(ticket)   # remember this` },
  ntu: { ride: "bus", seat: "bench", from: "2020", to: "2021", file: "trust.py", out: "M.S. Information Technology Security", code: `from tm import models

# new question: who could break this?
def trust(anything):
    return False        # until it is checked

for message in everything:
    verify(message.sender)
    verify(message.content)
    keep_a_record(message)` },
  bt: { ride: "car", seat: "desk", from: "2021", to: "2022", file: "network.py", out: "Provisioning 60% faster", code: `from tm import models
from ntu import trust_nothing

engineer.says("set up a voice VLAN")
plan = ai.draft(engineer.words)

if not allowed(plan):
    reject(plan)
elif engineer.approves(plan):
    apply(plan)          # never before` },
  cu: { ride: "car", seat: "bench", from: "2023", to: "2024", file: "me.yaml", out: "M.S. Computer Science", code: `apiVersion: life/v2
kind: Student            # again, on purpose
metadata:
  name: me
  labels: { came-from: bt }
spec:
  replicas: 1            # there is only one
  learning:
    - computer-science
    - kubernetes
  readinessProbe:
    exam: passed` },
  kpmg: { ride: "car", seat: "desk", from: "2024", to: "2026", file: "audit.py", out: "Cited evidence: 45 min → 30 sec", code: `from bt import human_approval
from cu import scale

answer = agents.research(question)

if not answer.sources:
    raise Guessing("show me where it says so")

if human_approval(answer):
    send(answer, to=client)` },
  tcs: { ride: "car", seat: "desk", from: "2026", to: "Now", file: "today.py", out: "Still running…", code: `from kl import logic
from tm import models
from ntu import trust_nothing
from bt import human_approval
from kpmg import cite_sources

while working:
    plan = agents.plan(campaign)
    check(plan)
    if human_approval(plan):
        launch(plan)

# to be continued` },
};

export function Studio({ scene, name, place }: { scene: Scene; name: string; place: React.ReactNode }) {
  const college = scene.seat === "bench";
  return (
    <div className={`studio-set is-${scene.seat}`}>
      {/* the building he travels to; for a job it opens into the office once he sits down */}
      <div className="studio-place" aria-hidden="true">{place}</div>
      {!college && (
        <div className="studio-wall" aria-hidden="true">
          <div className="office"><Office work={scene.file} /></div>
          <strong>{name}</strong>
        </div>
      )}
      <div className="studio-figure" aria-hidden="true"><Seated seat={scene.seat} /></div>
    </div>
  );
}

type Intro = { label: string; quote: string; name: string; meta: string; wins: [string, string][] };

/** One window per chapter: who and where as comments, then the code typing under them. */
export function Terminal({ scene, label, quote, name, meta, wins }: { scene: Scene } & Intro) {
  const mark = /\.(c)$/.test(scene.file) ? "//" : "#";
  return (
    <article className="term">
      <header>
        <i /><i /><i />
        <span>{scene.file}</span>
        <b className="term-years" data-from={scene.from} data-to={scene.to}>{scene.from} – {scene.to}</b>
      </header>
      <div className="term-intro">
        <small>{mark} {label}</small>
        <p className="quote">{quote}</p>
        <h2>{name}</h2>
        <p>{mark} {meta}</p>
        <ul>{wins.map(([big, small]) => <li key={big}><strong>{big}</strong> {small}</li>)}</ul>
      </div>
      <pre data-code={scene.code} data-lang={scene.file.split(".").pop()}>{scene.code}</pre>
      <p className="term-out">✓ {scene.out}</p>
      <em><i /></em>
    </article>
  );
}

export function Home() {
  return (
    <svg viewBox="0 0 360 300" className="home-art">
      <rect x="248" y="56" width="26" height="62" fill="#a8473c" stroke={ink} strokeWidth="3" /><rect x="243" y="48" width="36" height="12" fill="#f3d9b1" stroke={ink} strokeWidth="3" />
      <rect x="44" y="132" width="252" height="168" fill="#f3d9b1" stroke={ink} strokeWidth="4" />
      <rect x="246" y="134" width="48" height="164" fill="#10183d1f" />
      <path d="M24 140 170 36l146 104z" fill="#c8423a" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${54 + i * 28} ${128 - i * 20}H${286 - i * 28}`} stroke="#a2332c" strokeWidth="3" />)}
      <circle cx="170" cy="100" r="17" fill="#bfe4ff" stroke={ink} strokeWidth="3" /><path d="M170 83v34M153 100h34" stroke={ink} strokeWidth="2" />
      <rect x="146" y="198" width="60" height="102" rx="6" fill="#7a3f2c" stroke={ink} strokeWidth="4" />
      <path d="M156 212h40v32h-40zM156 254h40v36h-40z" fill="none" stroke="#5b2e22" strokeWidth="3" />
      <circle cx="195" cy="252" r="5" fill="#ffd34d" />
      <path d="M136 198h80l-8-14h-64z" fill="#c8423a" stroke={ink} strokeWidth="3" />
      {[70, 232].map((x) => <g key={x}><rect x={x} y="172" width="50" height="52" rx="5" fill="#bfe4ff" stroke={ink} strokeWidth="4" /><path d={`M${x + 25} 172v52M${x} 198h50`} stroke={ink} strokeWidth="3" /><path d={`M${x + 7} 190l12-12`} stroke="#fff" strokeWidth="4" /><rect x={x - 4} y="226" width="58" height="11" rx="3" fill="#a5714a" />{[8, 20, 32, 44].map((d) => <circle key={d} cx={x + d} cy="225" r="5" fill={d % 24 === 8 ? "#ff6b8b" : "#ffd34d"} />)}</g>)}
      <rect x="138" y="150" width="76" height="28" rx="7" fill="#fff" stroke={ink} strokeWidth="3" />
      <text x="176" y="170" textAnchor="middle" fontSize="17" fontWeight="700" fill={ink}>Home</text>
      <path d="M132 300h88l8-6h-104z" fill="#e9dcc3" />
      <path d="M20 300q-4-28 18-24 10-18 24-2 16 4 10 26zM292 300q-4-28 18-24 10-18 24-2 16 4 10 26z" fill="#2f9e74" />
    </svg>
  );
}

export function Airport() {
  return (
    <svg viewBox="0 0 360 300" className="home-art">
      <path d="M322 300V86h16v214" fill="#c9d3f0" stroke={ink} strokeWidth="3" /><path d="M306 86h48l-6-30h-36z" fill="#9fd6ff" stroke={ink} strokeWidth="3" /><path d="M330 56V36" stroke={ink} strokeWidth="3" /><circle cx="330" cy="34" r="4" fill="#ff5d5d" />
      <path d="M14 152q166-92 332 0v18H14z" fill="#dbe4ff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M44 146q136-66 272 0" fill="none" stroke="#fff" strokeWidth="6" />
      <rect x="30" y="170" width="300" height="130" fill="#f3f7ff" stroke={ink} strokeWidth="4" />
      {[48, 92, 224, 268].map((x) => <g key={x}><rect x={x} y="188" width="36" height="88" rx="4" fill="#9fd6ff" stroke={ink} strokeWidth="3" /><path d={`M${x} 232h36`} stroke={ink} strokeWidth="2" /><path d={`M${x + 6} 222l20-26`} stroke="#fff" strokeWidth="5" opacity=".7" /></g>)}
      <path d="M146 300v-96h68v96M180 204v96" fill="#bfe4ff" stroke={ink} strokeWidth="4" />
      <path d="M132 204h96l-8-16h-80z" fill="#c9d3f0" stroke={ink} strokeWidth="3" />
      <rect x="108" y="122" width="144" height="34" rx="8" fill="#ffd34d" stroke={ink} strokeWidth="3" />
      <text x="180" y="145" textAnchor="middle" fontSize="17" fontWeight="800" fill={ink}>ARRIVALS</text>
    </svg>
  );
}
