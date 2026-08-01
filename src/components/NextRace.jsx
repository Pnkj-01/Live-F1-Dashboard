import Countdown from "./Countdown";

function toDateTime(race) {
  if (!race?.date) return null;
  return new Date(`${race.date}T${race.time || "00:00:00Z"}`);
}

function formatRaceDate(race) {
  const dateObj = toDateTime(race);
  if (!dateObj) return "Date unavailable";
  return dateObj.toUTCString().replace("GMT", "UTC");
}

function buildCircuitPath(seedText) {
  const seed = (seedText || "f1-circuit")
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const points = [];
  for (let i = 0; i < 8; i += 1) {
    const x = 8 + ((seed * (i + 3)) % 84);
    const y = 10 + ((seed * (i + 5) + i * 17) % 78);
    points.push(`${x},${y}`);
  }
  return `${points.join(" ")} ${points[0]}`;
}

export default function NextRace({ nextRace, loading }) {
  const targetDate = toDateTime(nextRace);
  const circuitPath = buildCircuitPath(nextRace?.Circuit?.circuitId);

  return (
    <section className="panel next-race-panel">
      <h2>Upcoming Race & Circuit</h2>
      <div className="panel-content next-race-content">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            <div className="next-race-title">{nextRace?.raceName || "No upcoming race"}</div>
            <div className="next-race-sub">
              {nextRace?.Circuit?.Location
                ? `${nextRace.Circuit.Location.locality}, ${nextRace.Circuit.Location.country}`
                : "Schedule unavailable"}
            </div>
            <div className="next-race-date">{formatRaceDate(nextRace)}</div>
            <div className="next-race-visual">
              <svg viewBox="0 0 100 100" role="img" aria-label="Circuit layout">
                <rect x="0" y="0" width="100" height="100" rx="8" />
                <polyline
                  points={circuitPath}
                  className="track-outline"
                  vectorEffect="non-scaling-stroke"
                />
                <circle cx="12" cy="12" r="3.5" className="track-start" />
                <text x="50" y="92" textAnchor="middle" className="track-label">
                  {nextRace?.Circuit?.circuitId || "f1-track"}
                </text>
              </svg>
            </div>
            <div className="next-race-circuit-name">
              {nextRace?.Circuit?.circuitName || "Circuit unavailable"}
            </div>
            <Countdown targetDate={targetDate} />
          </>
        )}
      </div>
    </section>
  );
}
