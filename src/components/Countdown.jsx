import { useEffect, useMemo, useState } from "react";

function getDifference(targetDate) {
  const diffMs = targetDate - new Date();
  const safeDiff = Math.max(diffMs, 0);

  const days = Math.floor(safeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((safeDiff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((safeDiff / (1000 * 60)) % 60);
  const seconds = Math.floor((safeDiff / 1000) % 60);

  return { days, hours, minutes, seconds };
}

function pad(num) {
  return String(num).padStart(2, "0");
}

export default function Countdown({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState(() =>
    targetDate ? getDifference(targetDate) : null
  );

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft(null);
      return undefined;
    }

    setTimeLeft(getDifference(targetDate));
    const interval = setInterval(() => {
      setTimeLeft(getDifference(targetDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const blocks = useMemo(() => {
    if (!timeLeft) {
      return [
        { label: "DAYS", value: "--" },
        { label: "HOURS", value: "--" },
        { label: "MIN", value: "--" },
        { label: "SEC", value: "--" },
      ];
    }
    return [
      { label: "DAYS", value: pad(timeLeft.days) },
      { label: "HOURS", value: pad(timeLeft.hours) },
      { label: "MIN", value: pad(timeLeft.minutes) },
      { label: "SEC", value: pad(timeLeft.seconds) },
    ];
  }, [timeLeft]);

  return (
    <div className="countdown-grid">
      {blocks.map((block) => (
        <div key={block.label} className="countdown-box">
          <div className="countdown-value">{block.value}</div>
          <div className="countdown-label">{block.label}</div>
        </div>
      ))}
    </div>
  );
}
