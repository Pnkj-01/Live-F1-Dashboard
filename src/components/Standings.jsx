export default function Standings({ standings, loading }) {
  const topDrivers = standings.slice(0, 10);

  return (
    <section className="panel">
      <h2>Driver Standings</h2>
      <div className="panel-content list">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : topDrivers.length ? (
          topDrivers.map((driver) => (
            <div key={driver?.position} className="list-item standings-item">
              <span className="rank">P{driver?.position || "-"}</span>
              <span className="name">
                {driver?.Driver?.givenName} {driver?.Driver?.familyName}
              </span>
              <span className="meta">
                {driver?.Constructors?.[0]?.name || "-"} -{" "}
                {driver?.points || "-"} pts
              </span>
            </div>
          ))
        ) : (
          <div className="loading">Loading...</div>
        )}
      </div>
    </section>
  );
}
