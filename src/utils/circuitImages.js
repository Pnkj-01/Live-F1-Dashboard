export function getCircuitImage(race) {
  const lat = race?.Circuit?.Location?.lat;
  const lon = race?.Circuit?.Location?.long;
  if (lat && lon) {
    return `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lon}&zoom=12&size=1200x620&markers=${lat},${lon},red-pushpin`;
  }

  const seed = race?.Circuit?.circuitId || "formula1";
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/620`;
}
