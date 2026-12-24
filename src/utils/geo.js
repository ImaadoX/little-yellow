import { NEIGHBORHOOD_COORDS } from "../data/neighborhoodCoords";

const KM_PER_DEGREE = 111.32;
const MAX_DISTANCE_KM = 4;

// Turns latitude/longitude into x/y in kilometres.
// This simple formula is accurate enough for an area the size of one city.
export function toKm({ lat, lng }) {
  return {
    x: lng * KM_PER_DEGREE * Math.cos((43.85 * Math.PI) / 180),
    y: lat * KM_PER_DEGREE
  };
}

export function distanceKm(a, b) {
  const p = toKm(a);
  const q = toKm(b);
  return Math.hypot(p.x - q.x, p.y - q.y);
}

// Returns the closest neighborhood name, or null if the user is too far from all of them.
export function nearestNeighborhood(position) {
  if (!position) return null;

  let best = null;
  let bestDistance = MAX_DISTANCE_KM;

  for (const [name, point] of Object.entries(NEIGHBORHOOD_COORDS)) {
    const distance = distanceKm(position, point);
    if (distance <= bestDistance) {
      best = name;
      bestDistance = distance;
    }
  }

  return best;
}