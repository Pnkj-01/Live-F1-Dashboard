function formatQualiRace(qualifyingRace) {
  if (!qualifyingRace?.raceName) return "Latest qualifying session";
  return `From ${qualifyingRace.raceName} (Round ${qualifyingRace.round || "-"})`;
}

export default function Qualifying({ qualifying, qualifyingRace, loading }) {
  const topTen = qualifying.slice(0, 10);

  return (
    <section className="panel">
      <h2>Qualifying Results</h2>
      <div className="quali-source">{formatQualiRace(qualifyingRace)}</div>
      <div className="panel-content list">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : topTen.length ? (
          topTen.map((driver) => (
            <div key={driver?.position} className="list-item qual-item">
              <span className="rank">P{driver?.position || "-"}</span>
              <span className="name">
                {driver?.Driver?.givenName} {driver?.Driver?.familyName}
              </span>
              <span className="lap">{driver?.Q3 || driver?.Q2 || driver?.Q1 || "-"}</span>
            </div>
          ))
        ) : (
          <div className="loading">Loading...</div>
        )}
      </div>
    </section>
  );
}
