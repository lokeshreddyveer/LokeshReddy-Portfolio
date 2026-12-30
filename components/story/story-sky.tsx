// Weather and light for each place. Positions come from the index so server and browser agree.

export type Weather = "petals" | "sun" | "rain" | "leaves" | "stars" | "fireflies" | "birds";

const spread = (i: number, step: number) => (i * step) % 100;

export default function Sky({ weather }: { weather: Weather[] }) {
  return (
    <div className="weather" aria-hidden="true">
      {weather.map((kind) =>
        Array.from({ length: kind === "rain" ? 70 : kind === "stars" ? 60 : kind === "birds" ? 5 : 22 }, (_, i) => (
          <i
            key={`${kind}-${i}`}
            className={kind}
            style={{
              "--x": `${spread(i, 37.7)}%`,
              "--y": `${spread(i, 61.3)}%`,
              "--d": `${-((i * 0.73) % 9).toFixed(2)}s`,
              "--s": (0.6 + ((i * 7) % 10) / 14).toFixed(2),
            } as React.CSSProperties}
          />
        )),
      )}
    </div>
  );
}
