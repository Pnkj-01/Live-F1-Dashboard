function getRaceUtcDate(race) {
  if (!race?.date) return null;
  return new Date(`${race.date}T${race.time || "00:00:00Z"}`);
}

function rowState(race, nextRace) {
  const now = new Date();
  const raceDate = getRaceUtcDate(race);
  if (!raceDate) return "upcoming";

  if (nextRace?.round === race?.round) return "next";
  if (raceDate < now) return "past";
  return "upcoming";
}

export default function RaceCalendar({ races, nextRace, loading }) {
  function statusLabel(status) {
    if (status === "next") return "Next";
    if (status === "past") return "Completed";
    return "Upcoming";
  }

  return (
    <section className="calendar-panel">
      <h2>Full Race Calendar</h2>
      <div className="calendar-head">
        <span>Round</span>
        <span>Race</span>
        <span>Location</span>
        <span>Date</span>
      </div>
      <div className="calendar-list">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : races.length ? (
          races.map((race) => {
            const status = rowState(race, nextRace);
            const date = getRaceUtcDate(race);
            return (
              <div key={race.round} className={`calendar-row ${status}`}>
                <span className="calendar-round">#{race.round}</span>
                <span className="calendar-race-name">{race.raceName}</span>
                <span className="calendar-location">
                  {race?.Circuit?.Location?.locality},{" "}
                  {race?.Circuit?.Location?.country}
                </span>
                <span className="calendar-date-block">
                  <span>{date ? date.toUTCString().replace("GMT", "UTC") : "-"}</span>
                  <span className={`calendar-status ${status}`}>
                    {statusLabel(status)}
                  </span>
                </span>
              </div>
            );
          })
        ) : (
          <div className="loading">Loading...</div>
        )}
      </div>
    </section>
  );
}
