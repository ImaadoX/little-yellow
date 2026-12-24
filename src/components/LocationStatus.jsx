import { AREA_LEVELS } from "../data/neighborhoodCoords";
import { nearestNeighborhood } from "../utils/geo";

export default function LocationStatus({ location, affectedAreas }) {
  const { status, position, error, requestLocation } = location;

  if (status === "checking") return null;

  if (status === "loading") {
    return <p className="text-sm text-gray-600 mb-3">Finding your location…</p>;
  }

  if (status !== "ready") {
    return (
      <p className="text-sm text-gray-600 mb-3">
        {error || "Your location is off."}{" "}

        <button onClick={requestLocation} className="underline">
          {status === "error" ? "Try again" : "Use my location"}
        </button>
      </p>
    );
  }

  const name = nearestNeighborhood(position);
  const area = name ? affectedAreas[name] : null;
  const accuracy =
    position.accuracy > 1000
      ? (position.accuracy / 1000).toFixed(1) + " km"
      : Math.round(position.accuracy) + " m";

  return (
    <div className={"text-sm rounded p-2 mb-3 " + (area ? "bg-red-100 text-red-800" : "bg-blue-50 text-blue-900")}>

      <p>
        {name ? "You are closest to " + name + "." : "You are outside the neighborhoods this app covers."}{" "}
        <span className="text-gray-600">(accurate to about {accuracy})</span>
      </p>
      {area && <p className="font-bold">{AREA_LEVELS[area.level]} is marked in this area.</p>}
    </div>
  );
}