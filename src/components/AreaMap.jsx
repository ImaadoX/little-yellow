import { NEIGHBORHOOD_COORDS, AREA_LEVELS } from "../data/neighborhoodCoords";
import { toKm } from "../utils/geo";

const SCALE = 45; // pixels per kilometre
const PAD_X = 2; // empty space around the points, in kilometres
const PAD_Y = 1.3;

const points = Object.values(NEIGHBORHOOD_COORDS).map(toKm);
const minX = Math.min(...points.map((p) => p.x)) - PAD_X;
const maxX = Math.max(...points.map((p) => p.x)) + PAD_X;
const minY = Math.min(...points.map((p) => p.y)) - PAD_Y;
const maxY = Math.max(...points.map((p) => p.y)) + PAD_Y;
const WIDTH = (maxX - minX) * SCALE;
const HEIGHT = (maxY - minY) * SCALE;

// SVG y grows downwards, latitude grows upwards, so y is flipped.

function toSvg(coords) {
  const p = toKm(coords);
  return { x: (p.x - minX) * SCALE, y: (maxY - p.y) * SCALE };
}

// Where each name goes, so that close neighborhoods do not overlap.
const LABELS = {
  "Ilidža": { dx: -20, dy: -28, anchor: "middle" },
  "Stup": { dx: 28, dy: -12, anchor: "start" }
};

const FILLS = {
  stoppage: "fill-red-500",
  reduced: "fill-orange-400"
};


export default function AreaMap({ affectedAreas, selected, onSelect, position }) {
  const user = position ? toSvg(position) : null;
  const userOnMap = user && user.x >= 0 && user.x <= WIDTH && user.y >= 0 && user.y <= HEIGHT;

  function handleKey(e, name) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(name);
    }
  }

  return (
    <div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full border rounded bg-stone-50" aria-label="Map of neighborhoods">
        {Object.entries(NEIGHBORHOOD_COORDS).map(([name, coords]) => {
          const { x, y } = toSvg(coords);

          const area = affectedAreas[name];
          const label = LABELS[name] || { dx: 0, dy: 42, anchor: "middle" };

          return (
            <g
              key={name}
              role="button"
              tabIndex={0}
              aria-label={name + ": " + (area ? AREA_LEVELS[area.level] : "no problem marked")}
              aria-pressed={selected === name}
              onClick={() => onSelect(name)}
              onKeyDown={(e) => handleKey(e, name)}
              className="cursor-pointer"
            >
              <circle
                cx={x}

                cy={y}
                r="22"
                className={(area ? FILLS[area.level] : "fill-gray-300") + (selected === name ? " stroke-black stroke-3" : " stroke-white stroke-2")}
              />
              <text x={x + label.dx} y={y + label.dy} textAnchor={label.anchor} fontSize="18" className="fill-gray-800">
                {name}
              </text>
            </g>
          );
        })}

        {userOnMap && (
          <g pointerEvents="none">
            <circle cx={user.x} cy={user.y} r="9" className="fill-blue-600 stroke-white stroke-3" />
            <text x={user.x} y={user.y + 26} textAnchor="middle" fontSize="16" className="fill-blue-700 font-bold">
              You

            </text>
          </g>
        )}
      </svg>

      <p className="text-sm text-gray-600 mt-2">
        <span className="text-red-500">●</span> No water{" "}
        <span className="text-orange-400 ml-3">●</span> Reduced water{" "}
        <span className="text-gray-300 ml-3">●</span> No problem marked{" "}
        <span className="text-blue-600 ml-3">●</span> You
      </p>
      <p className="text-xs text-gray-500 mt-1">
        Simplified map, north is up. Each circle is a neighborhood's approximate centre, not its borders.
      </p>
      {user && !userOnMap && <p className="text-xs text-gray-500">Your location is outside this map.</p>}
    </div>

  );
}