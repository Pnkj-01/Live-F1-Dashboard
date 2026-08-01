import { useEffect, useMemo, useState } from "react";
import Standings from "./components/Standings";
import NextRace from "./components/NextRace";
import RaceCalendar from "./components/RaceCalendar";
import Qualifying from "./components/Qualifying";
import "./App.css";

const API_BASES = [
  "https://api.jolpi.ca/ergast/f1",
  "https://ergast.com/api/f1",
];

function getRaceDateTimeUtc(race) {
  if (!race?.date) return null;
  const utcTime = race.time || "00:00:00Z";
  return new Date(`${race.date}T${utcTime}`);
}

function calcAge(dateOfBirth) {
  if (!dateOfBirth) return "-";
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return "-";
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age;
}

export default function App() {
  const [standings, setStandings] = useState([]);
  const [races, setRaces] = useState([]);
  const [qualifying, setQualifying] = useState([]);
  const [qualifyingRace, setQualifyingRace] = useState(null);
  const [nextRace, setNextRace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openTab, setOpenTab] = useState("driver");

  useEffect(() => {
    let mounted = true;

    async function fetchFromBase(baseUrl) {
      const [standingsRes, racesRes, qualifyingRes] = await Promise.all([
        fetch(`${baseUrl}/current/driverStandings.json`),
        fetch(`${baseUrl}/current.json`),
        fetch(`${baseUrl}/current/last/qualifying.json`),
      ]);

      if (!standingsRes.ok || !racesRes.ok || !qualifyingRes.ok) {
        throw new Error("Data request failed");
      }

      const [standingsJson, racesJson, qualifyingJson] = await Promise.all([
        standingsRes.json(),
        racesRes.json(),
        qualifyingRes.json(),
      ]);

      return { standingsJson, racesJson, qualifyingJson };
    }

    async function fetchAllData() {
      try {
        setLoading(true);
        setError("");

        let responseData = null;
        for (const baseUrl of API_BASES) {
          try {
            responseData = await fetchFromBase(baseUrl);
            break;
          } catch (err) {
            responseData = null;
          }
        }

        if (!responseData) {
          throw new Error("Unable to load API data from configured sources");
        }

        if (!mounted) return;

        const { standingsJson, racesJson, qualifyingJson } = responseData;

        const parsedStandings =
          standingsJson?.MRData?.StandingsTable?.StandingsLists?.[0]
            ?.DriverStandings || [];

        const parsedRaces = racesJson?.MRData?.RaceTable?.Races || [];
        const latestQualifyingRace =
          qualifyingJson?.MRData?.RaceTable?.Races?.[0] || null;
        const parsedQualifying =
          latestQualifyingRace?.QualifyingResults || [];

        const nowUtc = new Date();
        const computedNextRace =
          parsedRaces.find((race) => {
            const raceDate = getRaceDateTimeUtc(race);
            return raceDate && raceDate > nowUtc;
          }) || null;

        setStandings(parsedStandings);
        setRaces(parsedRaces);
        setQualifying(parsedQualifying);
        setQualifyingRace(latestQualifyingRace);
        setNextRace(computedNextRace);
      } catch (err) {
        if (mounted) {
          setError("Unable to load data.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchAllData();

    return () => {
      mounted = false;
    };
  }, []);

  const featureRace = useMemo(
    () => nextRace || races[races.length - 1] || null,
    [nextRace, races]
  );

  const season = races?.[0]?.season || "Current";
  const completedRounds = useMemo(() => {
    const now = new Date();
    return races.filter((r) => {
      const dt = getRaceDateTimeUtc(r);
      return dt && dt < now;
    }).length;
  }, [races]);

  function toggleTab(key) {
    setOpenTab((prev) => (prev === key ? "" : key));
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>
          <span className="car">🏎️</span> Live F1 Dashboard
        </h1>
        <p>Real-time Formula 1 Updates</p>
      </header>

      <div className="red-divider" />

      {error ? <div className="error-banner">{error}</div> : null}

      <main className="dashboard-grid">
        <Standings standings={standings} loading={loading} />
        <NextRace nextRace={featureRace} loading={loading} />
        <Qualifying
          qualifying={qualifying}
          qualifyingRace={qualifyingRace}
          loading={loading}
        />
      </main>

      <section className="lower-grid">
        <div className="lower-left">
          <RaceCalendar races={races} nextRace={nextRace} loading={loading} />
        </div>

        <div className="lower-right">
          <section className={`accordion-card ${openTab === "driver" ? "open" : ""}`}>
            <button
              type="button"
              className="accordion-row"
              onClick={() => toggleTab("driver")}
              aria-expanded={openTab === "driver"}
            >
              <h2>Driver Information</h2>
              <span>{openTab === "driver" ? "▲" : "▼"}</span>
            </button>
            <div className="accordion-body">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : standings.length ? (
                <div className="info-grid">
                  <div className="info-kv">
                    <span className="k">Season</span>
                    <span className="v">{season}</span>
                  </div>
                  <div className="info-kv">
                    <span className="k">Rounds completed</span>
                    <span className="v">
                      {completedRounds} / {races.length || "-"}
                    </span>
                  </div>
                  <div className="info-kv">
                    <span className="k">Championship leader</span>
                    <span className="v">
                      {standings?.[0]?.Driver?.givenName}{" "}
                      {standings?.[0]?.Driver?.familyName} (
                      {standings?.[0]?.points} pts)
                    </span>
                  </div>
                  <div className="info-kv">
                    <span className="k">Leader team</span>
                    <span className="v">
                      {standings?.[0]?.Constructors?.[0]?.name || "-"}
                    </span>
                  </div>

                  <div className="mini-table">
                    <div className="mini-head">
                      <span>Pos</span>
                      <span>Driver</span>
                      <span>Nat</span>
                      <span>Age</span>
                      <span>Pts</span>
                    </div>
                    {standings.slice(0, 10).map((d) => (
                      <div key={d.position} className="mini-row">
                        <span>{d.position}</span>
                        <span>
                          {d?.Driver?.givenName} {d?.Driver?.familyName}
                        </span>
                        <span>{d?.Driver?.nationality || "-"}</span>
                        <span>{calcAge(d?.Driver?.dateOfBirth)}</span>
                        <span>{d.points}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="loading">Loading...</div>
              )}
            </div>
          </section>

          <section className={`accordion-card ${openTab === "records" ? "open" : ""}`}>
            <button
              type="button"
              className="accordion-row"
              onClick={() => toggleTab("records")}
              aria-expanded={openTab === "records"}
            >
              <h2>F1 Records</h2>
              <span>{openTab === "records" ? "▲" : "▼"}</span>
            </button>
            <div className="accordion-body">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : (
                <div className="info-grid">
                  <div className="info-kv">
                    <span className="k">Next race</span>
                    <span className="v">{nextRace?.raceName || "TBD"}</span>
                  </div>
                  <div className="info-kv">
                    <span className="k">Circuit</span>
                    <span className="v">{nextRace?.Circuit?.circuitName || "TBD"}</span>
                  </div>
                  <div className="info-kv">
                    <span className="k">Latest qualifying</span>
                    <span className="v">{qualifyingRace?.raceName || "TBD"}</span>
                  </div>
                  <div className="info-kv">
                    <span className="k">Pole (latest quali)</span>
                    <span className="v">
                      {qualifying?.[0]?.Driver?.givenName}{" "}
                      {qualifying?.[0]?.Driver?.familyName} (
                      {qualifying?.[0]?.Q3 ||
                        qualifying?.[0]?.Q2 ||
                        qualifying?.[0]?.Q1 ||
                        "-"}
                      )
                    </span>
                  </div>

                  <div className="mini-table">
                    <div className="mini-head mini-3">
                      <span>Record</span>
                      <span>Holder</span>
                      <span>Note</span>
                    </div>
                    <div className="mini-row mini-3">
                      <span>Most World Championships</span>
                      <span>Lewis Hamilton / Michael Schumacher</span>
                      <span>7 titles</span>
                    </div>
                    <div className="mini-row mini-3">
                      <span>Most Race Wins (all‑time)</span>
                      <span>Lewis Hamilton</span>
                      <span>All‑time</span>
                    </div>
                    <div className="mini-row mini-3">
                      <span>Most Pole Positions (all‑time)</span>
                      <span>Lewis Hamilton</span>
                      <span>All‑time</span>
                    </div>
                    <div className="mini-row mini-3">
                      <span>Youngest Grand Prix winner</span>
                      <span>Max Verstappen</span>
                      <span>18 years, 228 days</span>
                    </div>
                    <div className="mini-row mini-3">
                      <span>Longest F1 circuit (current)</span>
                      <span>Spa‑Francorchamps</span>
                      <span>Belgium</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className={`accordion-card ${openTab === "glossary" ? "open" : ""}`}>
            <button
              type="button"
              className="accordion-row"
              onClick={() => toggleTab("glossary")}
              aria-expanded={openTab === "glossary"}
            >
              <h2>F1 Terms &amp; Glossary</h2>
              <span>{openTab === "glossary" ? "▲" : "▼"}</span>
            </button>
            <div className="accordion-body">
              <div className="glossary">
                <div className="term">
                  <div className="term-k">DRS</div>
                  <div className="term-v">
                    Drag Reduction System — opens a rear wing flap to reduce drag
                    and increase top speed in designated zones.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Pole Position</div>
                  <div className="term-v">
                    P1 starting spot, awarded to the fastest driver in qualifying.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Undercut</div>
                  <div className="term-v">
                    Pitting earlier to gain time with fresh tyres and overtake after
                    rivals pit.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Safety Car</div>
                  <div className="term-v">
                    Neutralizes the race for on-track incidents; cars follow at
                    reduced speed.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">VSC</div>
                  <div className="term-v">
                    Virtual Safety Car — drivers must slow to a target delta time
                    without forming a physical queue behind a safety car.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Parc Fermé</div>
                  <div className="term-v">
                    Period where major setup changes are restricted, typically from
                    qualifying until the race start.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Sprint</div>
                  <div className="term-v">
                    Shorter race session on select weekends that sets grid or awards
                    points depending on the weekend format.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">ERS</div>
                  <div className="term-v">
                    Energy Recovery System — hybrid system that harvests and deploys
                    electrical energy for extra power.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Track Limits</div>
                  <div className="term-v">
                    Rules defining the circuit boundaries; repeated violations can
                    lead to penalties or deleted lap times.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Blue Flag</div>
                  <div className="term-v">
                    Signals a driver to let a faster car through, usually when being
                    lapped.
                  </div>
                </div>
                <div className="term">
                  <div className="term-k">Red Flag</div>
                  <div className="term-v">
                    Session stopped due to an incident or conditions; cars return to
                    the pit lane.
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
