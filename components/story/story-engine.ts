// Moves the story. Everything is measured once, and each frame only writes transforms,
// so the browser never has to lay the page out again while it plays.

import { colour } from "./story-code";
import { fly, type Flight } from "./story-flight";
import type { Noise } from "./story-sound";

const HEADER = 68;

type Options = {
  rail: HTMLElement;
  port: HTMLElement;
  strip: HTMLElement;
  hero: HTMLElement;
  onChapter: (index: number) => void;
  onPlaying: (playing: boolean) => void;
  onTravel: (distance: number) => void;
  onNoise: (noise: Noise) => void;
  onDusk: (amount: number) => void;
  onCheer: () => void;
};

type Panel = { el: HTMLElement; left: number; width: number; back: HTMLElement | null; shown?: boolean };

const data = (el: HTMLElement, key: string, value: string) => {
  if (el.dataset[key] !== value) el.dataset[key] = value;
};

export function startStory({ rail, port, strip, hero, onChapter, onPlaying, onTravel, onNoise, onDusk, onCheer }: Options) {
  const zones = Array.from(strip.children) as HTMLElement[];
  const road = port.querySelector<HTMLElement>(".road-marks")!;
  const clouds = port.querySelector<HTMLElement>(".story-clouds")!;
  const meter = port.querySelector<HTMLElement>(".story-progress i")!;

  const studios = Array.from(strip.querySelectorAll<HTMLElement>(".studio")).map((el) => {
    const term = el.parentElement!.querySelector<HTMLElement>(".term")!;
    return {
      el,
      term,
      sky: el.parentElement!.querySelector<HTMLElement>(":scope > .chapter-back")!,
      room: 0,
      // nothing to dissolve into when a flight or the ending comes next
      last: !el.parentElement!.nextElementSibling?.classList.contains("has-term"),
      home: 0,
      mount: 0,
      left: 0,
      span: 0,
      pin: el.querySelector<HTMLElement>(".studio-pin")!,
      weather: el.parentElement!.querySelector<HTMLElement>(":scope > .weather"),
      ride: el.querySelector<HTMLElement>(".ride")!,
      wheels: Array.from(el.querySelectorAll<SVGElement>(".spin")),
      code: term.querySelector("pre")!,
      years: term.querySelector<HTMLElement>(".term-years")!,
      bar: term.querySelector<HTMLElement>("em i")!,
    };
  });
  const flights = Array.from(port.querySelectorAll<HTMLElement>(".airliner")).map((el): Flight & { left: number; width: number } => ({
    el,
    left: 0,
    width: 1,
    body: el.querySelector<HTMLElement>(".airliner-body")!,
    banner: el.querySelector<HTMLElement>(".airliner-banner")!,
    cloud: el.querySelector<HTMLElement>(".airliner-clouds")!,
    stairs: el.querySelector<SVGElement>(".stairs")!,
    wheels: el.querySelector<SVGElement>(".wheels")!,
  }));

  let panels: Panel[] = [];
  let holds: { at: number; seconds: number }[] = [];
  // places where he stops and does something: set off on the way, after each degree, at the work, at the end
  let moments: { at: number; pose: string; say: string }[] = [];
  const bubble = hero.querySelector<HTMLElement>(".story-say")!;
  let lefts: number[] = [];
  let wide = 0;
  let tall = 0;
  let feetAt = 0;
  let base = 0;
  let distance = 0;

  let x = 0;
  let target = 0;
  let speed = 0;
  let waiting = 1.2;
  let playing = false;
  let rate = 1;
  let frame = 0;
  let then = 0;
  let chapter = -1;
  let flew = false;
  // upright screens: phones and tablets held tall
  let compact = false;
  let typing = false;

  const measure = () => {
    wide = port.clientWidth;
    tall = port.clientHeight;
    compact = wide < tall;
    feetAt = hero.offsetLeft + hero.offsetWidth / 2;
    lefts = zones.map((zone) => zone.offsetLeft);
    const place = (el: HTMLElement) => (el.parentElement === strip ? el.offsetLeft : el.parentElement!.offsetLeft + el.offsetLeft);
    panels = Array.from(strip.querySelectorAll<HTMLElement>(".screen, .studio")).map((el) => {
      const pin = el.querySelector<HTMLElement>(".studio-pin");
      return { el: pin ?? el, left: place(el), width: el.offsetWidth, back: el.querySelector<HTMLElement>(".chapter-back > div") };
    });
    for (const [index, studio] of studios.entries()) {
      studio.left = place(studio.el);
      studio.home = studio.el.parentElement!.offsetLeft;
      // where he gets on: after the first chapter the vehicle waits close by, to keep the walk short
      studio.mount = studio.home + wide * (index ? 0.15 : 0.45);
      studio.room = studio.el.parentElement!.offsetWidth - wide;
      studio.span = studio.el.offsetWidth - wide;
    }
    for (const flight of flights) {
      const sky = zones.find((zone) => zone.id === flight.el.dataset.flight)!.querySelector<HTMLElement>(".airspace")!;
      flight.left = place(sky) - wide * 0.5;
      flight.width = sky.offsetWidth;
    }
    distance = Math.max(0, strip.scrollWidth - wide);
    rail.style.height = `${distance + tall}px`;
    base = rail.getBoundingClientRect().top + window.scrollY - HEADER;
    moments = [{ at: 0, pose: "wave", say: "Let’s go!" }];
    for (const zone of zones) {
      const { pose, say } = zone.dataset;
      if (!pose || !say) continue;
      const studio = studios.find((item) => item.el.parentElement === zone);
      const detail = zone.querySelector<HTMLElement>(".screen.is-detail");
      // a job is celebrated beside its project, a degree as soon as he stands up from the bench
      const at = detail ? place(detail) : studio ? studio.left + studio.span + wide * 0.04 : distance;
      moments.push({ at: Math.min(distance, at), pose, say });
    }
    // where auto play stops for a moment so things can be read
    holds = [
      ...studios.map((studio) => ({ at: studio.left + studio.span * 0.9, seconds: 1.2 })),
      ...moments.filter((item) => item.pose === "cheer" && item.at < distance).map((item) => ({ at: item.at, seconds: 1.8 })),
      ...Array.from(strip.querySelectorAll<HTMLElement>(".screen.is-detail")).map((el) => ({ at: place(el), seconds: 3.5 })),
    ].sort((a, b) => a.at - b.at);
  };

  // the speeds are set for a desktop; a narrow screen covers less ground each second
  const paceAt = (at: number) => cruise(at) * Math.max(0.5, Math.min(1, wide / 1100));

  const cruise = (at: number) => {
    if (flights.some((flight) => at > flight.left && at < flight.left + flight.width)) return 1100;
    if (studios.some((studio) => at >= studio.left && at <= studio.left + studio.span)) return 360;
    // on the bike, in the car or on the bus; walking keeps its own pace
    const feet = at + feetAt;
    if (studios.some((studio) => feet >= studio.mount && feet < studio.left + wide * 0.13)) return 900;
    return 480;
  };

  const draw = () => {
    strip.style.transform = `translate3d(${-x}px,0,0)`;
    // the line along the top follows the whole journey, not just the chapter
    meter.style.scale = `${distance ? (x / distance).toFixed(4) : 0} 1`;
    // the ground only moves while he does: the distance spent sitting does not count
    const sat = (until: number) => studios.reduce((sum, studio) => sum + Math.min(studio.span, Math.max(0, until - studio.left)), 0);
    const gone = x - sat(x);
    onTravel(gone);
    road.style.transform = `translate3d(${-(gone % 216)}px,0,0)`;
    clouds.style.transform = `translate3d(${-((gone * 0.12) % 620)}px,0,0)`;

    for (const panel of panels) {
      // only what is on screen gets painted or animated
      const shown = panel.left - x < wide * 1.1 && panel.left + panel.width - x > -wide * 0.1;
      if (shown !== panel.shown) {
        panel.shown = shown;
        panel.el.style.visibility = shown ? "" : "hidden";
        panel.el.parentElement!.classList.toggle("is-away", !shown);
      }
      if (shown && panel.back) panel.back.style.transform = `translate3d(${((x - panel.left) * 0.22).toFixed(1)}px,0,0)`;
    }

    let flying = false;
    for (const flight of flights) flying = fly(flight, hero, (x - flight.left) / flight.width, wide, tall, feetAt) || flying;
    if (flew && !flying) hero.style.cssText = "";
    flew = flying;

    // the way in: ride up, park, walk over, sit down and type, then carry on
    const feet = x + feetAt;
    let driving = false;
    let seated = false;
    let grown = false;
    let dusk = 0;
    typing = false;
    studios.forEach((studio, index) => {
      // he walks from home to where it is parked, gets on, and leaves it outside the building
      const { mount } = studio;
      const spot = studio.left + wide * 0.13;
      const onRoad = feet >= mount && feet < spot;
      driving ||= onRoad;
      studio.ride.hidden = studio.home - x > wide || x - studio.left > wide;
      data(studio.ride, "parked", String(!onRoad));
      if (!studio.ride.hidden) {
        const at = Math.min(spot, Math.max(mount, feet));
        studio.ride.style.transform = `translate3d(${(at - spot).toFixed(1)}px,0,0)`;
        if (onRoad) for (const wheel of studio.wheels) wheel.style.transform = `rotate(${Math.round(x * 1.4) % 360}deg)`;
      }

      // one backdrop per chapter, held in view; the next one dissolves in over it, so there is no join
      const fade = wide * 0.6;
      const end = studio.home + studio.room + wide;
      let shade = Math.min(1, Math.max(0, (x - studio.home + fade) / fade));
      if (x >= end) shade = 0;
      else if (studio.last) shade = Math.min(shade, (end - x) / fade);
      studio.sky.style.visibility = shade > 0 ? "" : "hidden";
      if (shade > 0) {
        const reach = Math.min(studio.home + studio.room, Math.max(studio.home, x));
        const drift = reach - studio.home - (sat(reach) - sat(studio.home));
        studio.sky.style.opacity = shade.toFixed(3);
        studio.sky.style.transform = `translate3d(${(x - studio.home).toFixed(1)}px,0,0)`;
        (studio.sky.firstElementChild as HTMLElement).style.transform = `translate3d(${(-drift * 0.06).toFixed(1)}px,0,0)`;
      }

      // the screen opens only once he has sat down
      const open = x >= studio.left - 1 && x <= studio.left + studio.span + 1;
      studio.term.classList.toggle("is-open", open);
      studio.el.parentElement!.classList.toggle("is-working", open);
      if (open) studio.term.style.transform = `translate3d(${(x - studio.home).toFixed(1)}px,0,0)`;

      const held = Math.min(studio.span, Math.max(0, x - studio.left));
      const p = studio.span ? held / studio.span : 0;
      const sitting = x >= studio.left - 2 && x <= studio.left + studio.span + 2;
      seated ||= sitting;
      if (index === 0) grown = p > 0.55;
      studio.pin.style.transform = `translate3d(${held.toFixed(1)}px,0,0)`;
      data(studio.el, "sitting", String(sitting));
      // the day moves on while he sits: the light warms and the weather settles in
      if (sitting) {
        dusk = p;
        typing = p > 0 && p < 0.85;
      }
      const passed = p.toFixed(2);
      if (studio.el.dataset.dusk !== passed) {
        studio.el.dataset.dusk = passed;
        studio.el.style.setProperty("--dusk", passed);
        if (studio.weather) studio.weather.style.opacity = String(0.35 + 0.65 * p);
      }
      data(studio.term, "done", String(p >= 0.85));
      studio.el.classList.toggle("is-grown", index > 0 || p > 0.55);
      studio.bar.style.transform = `scaleX(${p.toFixed(3)})`;

      const full = studio.code.dataset.code!;
      const typed = Math.round(full.length * Math.min(1, p / 0.85));
      if (studio.code.dataset.typed !== String(typed)) {
        studio.code.dataset.typed = String(typed);
        studio.code.innerHTML = colour(full, typed, studio.code.dataset.lang === "yaml");
        // a small window keeps the line being typed in view
        if (compact) studio.code.scrollTop = studio.code.scrollHeight;
      }
      const { from, to } = studio.years.dataset;
      const last = Number(to) || Number(from);
      const label = p >= 0.99 ? `${from} – ${to}` : String(Number(from) + Math.floor((last - Number(from) + 0.99) * p));
      if (studio.years.textContent !== label) studio.years.textContent = label;
    });
    port.classList.toggle("is-riding-in", driving);
    port.classList.toggle("is-seated", seated);
    port.classList.toggle("grown", grown);
    data(port, "flying", String(flying));
    onDusk(dusk);

    const index = Math.max(0, lefts.findLastIndex((left) => left <= x + wide * 0.4));
    if (index !== chapter) onChapter((chapter = index));
  };

  const act = (walking: boolean) => {
    const moment = walking ? undefined : moments.find((item) => Math.abs(x - item.at) < wide * 0.08);
    const pose = moment?.pose ?? "";
    if ((hero.dataset.gesture ?? "") === pose) return;
    hero.dataset.gesture = pose;
    if (moment) bubble.textContent = moment.say;
    if (pose === "cheer") onCheer();
  };

  const tick = (now: number) => {
    const dt = Math.min(0.05, then ? (now - then) / 1000 : 0.016);
    then = now;
    const before = x;
    if (playing) {
      if (waiting > 0) waiting -= dt;
      speed += ((waiting > 0 ? 0 : paceAt(x) * rate) - speed) * (1 - Math.exp(-5 * dt));
      const next = Math.min(distance, x + speed * dt);
      const hold = holds.find((item) => item.at - speed / 5 > x && item.at - speed / 5 <= next);
      if (hold) waiting = hold.seconds / rate;
      x = target = next;
      window.scrollTo({ top: base + x, behavior: "instant" });
      if (x >= distance) play(false);
    } else {
      x = Math.abs(target - x) < 0.4 ? target : x + (target - x) * (1 - Math.exp(-10 * dt));
    }
    const moved = x - before;
    const walking = Math.abs(moved) > 0.4;
    if (walking) port.classList.toggle("faces-left", moved < 0);
    port.classList.toggle("is-walking", walking);
    draw();
    act(walking);
    const riding = port.classList.contains("is-riding-in");
    onNoise(port.dataset.flying === "true" ? (walking ? "fly" : "quiet") : typing && (walking || playing) ? "type" : !walking ? "quiet" : riding ? "ride" : "walk");
    if (playing || x !== target) frame = requestAnimationFrame(tick);
    else {
      frame = 0;
      then = 0;
      port.classList.remove("is-walking");
      act(false);
      onNoise("quiet");
    }
  };
  const run = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  function play(next: boolean) {
    if (next && x >= distance - 1) {
      x = target = 0;
      waiting = 1;
    }
    playing = next;
    speed = 0;
    onPlaying(next);
    run();
  }

  const scrolled = () => {
    if (playing) return;
    target = Math.min(distance, Math.max(0, window.scrollY - base));
    run();
  };
  const jump = (index: number) => {
    const at = Math.min(distance, lefts[index] ?? 0);
    if (!playing) return window.scrollTo({ top: base + at, behavior: "smooth" });
    x = target = at;
    waiting = 1.2;
    speed = 0;
  };
  // one stop back or forward; flights are passed over
  const step = (by: 1 | -1) => {
    let next = chapter + by;
    while (zones[next]?.classList.contains("is-flight")) next += by;
    if (zones[next]) jump(next);
  };
  // space plays and pauses, the side arrows move between stops
  const keys = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || (event.target as HTMLElement | null)?.closest?.("a, button, input, textarea, select")) return;
    const onStory = rail.getBoundingClientRect().bottom > tall;
    if (!onStory) return;
    if (event.key === " ") play(!playing);
    else if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else return;
    event.preventDefault();
  };
  // the reader always wins: touching the page hands the controls back
  const takeOver = (event: Event) => {
    if (!playing || (event.target as HTMLElement | null)?.closest?.(".story-play, .story-rate, .story-sound, .story-time")) return;
    if (event instanceof KeyboardEvent && !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) return;
    play(false);
  };
  const hands = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

  measure();
  x = target = Math.min(distance, Math.max(0, window.scrollY - base));
  draw();
  // measuring changes the height of the page, so it waits for the next frame
  let resized = 0;
  const sized = new ResizeObserver(() => {
    cancelAnimationFrame(resized);
    resized = requestAnimationFrame(() => {
      measure();
      run();
    });
  });
  sized.observe(strip);
  sized.observe(port);
  window.addEventListener("scroll", scrolled, { passive: true });
  hands.forEach((name) => window.addEventListener(name, takeOver, { passive: true }));
  window.addEventListener("keydown", keys);
  play(true);

  return {
    toggle: () => play(!playing),
    jump,
    pace(next: number) {
      rate = next;
    },
    stop() {
      sized.disconnect();
      cancelAnimationFrame(resized);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("keydown", keys);
      hands.forEach((name) => window.removeEventListener(name, takeOver));
      cancelAnimationFrame(frame);
      rail.style.height = "";
      strip.style.transform = meter.style.scale = "";
      hero.style.cssText = "";
      delete hero.dataset.gesture;
      for (const panel of panels) panel.el.style.visibility = "";
      for (const studio of studios) {
        studio.code.textContent = studio.code.dataset.code!;
        delete studio.code.dataset.typed;
        studio.pin.style.transform = studio.ride.style.transform = studio.term.style.transform = "";
        studio.term.classList.remove("is-open");
        studio.sky.style.transform = studio.sky.style.visibility = studio.sky.style.opacity = "";
        delete studio.term.dataset.done;
      }
      for (const flight of flights) flight.el.hidden = true;
    },
  };
}
