import { useRef, useState } from "react";
import { NEIGHBORHOOD_COORDS, AREA_LEVELS } from "../data/neighborhoodCoords";
import officialBoundaries from "../data/boundaries.json";

const W = 640;
const H = 480;
const COLORS = { stoppage: "#ef4444", reduced: "#f97316", other: "#facc15" };

function project({ lat, lng }) {
  const rad = (lat * Math.PI) / 180;
  return { x: (lng + 180) / 360, y: (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 };
}

const names = Object.keys(NEIGHBORHOOD_COORDS);
const centers = names.map((n) => project(NEIGHBORHOOD_COORDS[n]));
const middle = (values) => (Math.min(...values) + Math.max(...values)) / 2;
const START = { zoom: 12, x: middle(centers.map((p) => p.x)), y: middle(centers.map((p) => p.y)) };
const RADIUS = 0.00006; // about 1.7 km

// Each zone is a circle cut along the halfway line to every other neighborhood.
const ZONES = centers.map((c, i) => {
  let ring = Array.from({ length: 24 }, (_, k) => ({
    x: c.x + RADIUS * Math.cos((k * Math.PI) / 12),
    y: c.y + RADIUS * Math.sin((k * Math.PI) / 12)
  }));
  centers.forEach((o, j) => {
    if (i === j) return;
    const side = (p) => (p.x - (c.x + o.x) / 2) * (o.x - c.x) + (p.y - (c.y + o.y) / 2) * (o.y - c.y);
    ring = ring.flatMap((a, k) => {
      const b = ring[(k + 1) % ring.length];
      const sa = side(a);
      const sb = side(b);
      const kept = sa <= 0 ? [a] : [];
      if (sa <= 0 !== sb <= 0) {
        const t = sa / (sa - sb);
        kept.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
      return kept;
    });
  });
  return ring;
});
// Corners as [latitude, longitude], in order around the edge.
const BOUNDARIES = {
  ...officialBoundaries,
  "Stup": [[43.8400, 18.3150], [43.8405, 18.3330], [43.8320, 18.3345], [43.8300, 18.3170]],
  "Butmir": [[43.8260, 18.3180], [43.8250, 18.3420], [43.8080, 18.3410], [43.8070, 18.3170]],
  "Hrasnica": [[43.8065, 18.2980], [43.8065, 18.3300], [43.7900, 18.3320], [43.7880, 18.3000]]
};
const SHAPES = names.map((name, i) =>
  BOUNDARIES[name] ? BOUNDARIES[name].map(([lat, lng]) => project({ lat, lng })) : ZONES[i]
);
export default function AreaMap({ areas, onSelect, position }) {
  const [view, setView] = useState(START);
  const [open, setOpen] = useState("");
  const [failed, setFailed] = useState(false);
  const drag = useRef({ x: 0, y: 0, distance: 0 });

  const size = 256 * 2 ** view.zoom;
  const left = view.x * size - W / 2;
  const top = view.y * size - H / 2;
  const screen = (p) => ({ x: p.x * size - left, y: p.y * size - top });
  const user = position && screen(project(position));
  const area = areas[open];

  const tiles = [];
  for (let x = Math.floor(left / 256); x * 256 < left + W; x++) {
    for (let y = Math.floor(top / 256); y * 256 < top + H; y++) tiles.push({ x, y });
  }

  const zoomBy = (step) => setView((v) => ({ ...v, zoom: Math.min(16, Math.max(11, v.zoom + step)) }));

  function move(e) {
    if (e.buttons !== 1) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    const scale = W / e.currentTarget.getBoundingClientRect().width;
    drag.current = { x: e.clientX, y: e.clientY, distance: drag.current.distance + Math.abs(dx) + Math.abs(dy) };
    setView((v) => {
      const world = 256 * 2 ** v.zoom;
      return { ...v, x: v.x - (dx * scale) / world, y: v.y - (dy * scale) / world };
    });
  }

  function choose(name) {
    setOpen(name);
    onSelect(name);
  }

  return (
    <div>
      <div className="flex gap-2 mb-2">
        <button onClick={() => zoomBy(1)} aria-label="Zoom in" className="btn px-4 py-1">+</button>
        <button onClick={() => zoomBy(-1)} aria-label="Zoom out" className="btn px-4 py-1">−</button>
        <button onClick={() => setView(START)} className="btn px-4 py-1">Reset</button>
      </div>
      {failed && <p role="alert" className="notice notice-bad p-3 mb-2">The street map could not load. The areas still work.</p>}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="card w-full cursor-grab select-none"
        style={{ touchAction: "none" }}
        onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY, distance: 0 })}
        onPointerMove={move}
      >
        {tiles.map((t) => (
          <image
            key={`${view.zoom}/${t.x}/${t.y}`}
            href={`https://tile.openstreetmap.org/${view.zoom}/${t.x}/${t.y}.png`}
            x={t.x * 256 - left}
            y={t.y * 256 - top}
            width="256"
            height="256"
            className="map-tile"
            onError={() => setFailed(true)}
            onLoad={() => setFailed(false)}
          />
        ))}

        {names.map((name, i) => {
          const info = areas[name];
          const color = info ? COLORS[info.level] : "#3b82f6";
          return (
            <polygon
              key={name}
              points={SHAPES[i].map((p) => `${screen(p).x},${screen(p).y}`).join(" ")}
              fill={info ? color : "#1e3a8a"}
              fillOpacity="0.3"
              stroke={color}
              strokeDasharray={info?.planned ? "8 5" : "none"}
              strokeWidth={open === name ? 5 : info ? 3 : 1}
              style={{ filter: info ? `drop-shadow(0 0 4px ${color})` : "none" }}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={name}
              onClick={() => drag.current.distance < 8 && choose(name)}
              onKeyDown={(e) => e.key === "Enter" && choose(name)}
            />
          );
        })}

        {names.map((name, i) => (
          <text key={name} {...screen(centers[i])} textAnchor="middle" fontSize="16" fontWeight="bold" fill="white" stroke="#06142b" strokeWidth="4" paintOrder="stroke" pointerEvents="none">
            {name}
          </text>
        ))}
        {user && <circle cx={user.x} cy={user.y} r="9" fill="#22d3ee" stroke="white" strokeWidth="3" />}
      </svg>

      <p className="text-xs text-gray-500 mt-1">Approximate zones, not official boundaries. Map data © OpenStreetMap contributors</p>
      <p className="text-sm text-gray-600 mt-1">
        <span className="text-red-500">■</span> No water
        <span className="text-orange-400 ml-3">■</span> Reduced water
        <span className="text-yellow-400 ml-3">■</span> Other problem
      </p>

      {open && (
        <div className="card p-3 mt-2" aria-live="polite">
          <p className="font-bold">{open} - {area ? AREA_LEVELS[area.level] || "Other problem" : "No reported problem"}</p>
          {area && (
            <>
              <p>Reports: {area.count}</p>
              <p>Latest: {area.latest ? `${area.latest.type}: ${area.latest.description} (${area.latest.status})` : "marked by admin"}</p>
              {area.note && <p>Admin note: {area.note}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}