import { useMemo, useState } from "react";
import AreaMap from "../components/AreaMap";
import AffectedAreaForm from "../components/AffectedAreaForm";
import LocationStatus from "../components/LocationStatus";
import { AREA_LEVELS } from "../data/neighborhoodCoords";
import { getAreas, waterOnly } from "../utils/areaStatus";
import { formatPostDay, formatPostClock } from "../utils/postDate";

export default function MapPage({ reports, affectedAreas, currentUser, location, onSaveArea, onRemoveArea, onBack }) {
  const [selected, setSelected] = useState("");
  const isAdmin = currentUser.role === "admin";
  const areas = useMemo(() => getAreas(reports, affectedAreas), [reports, affectedAreas]);
  const list = Object.entries(areas);

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <button onClick={onBack} className="btn px-3 py-1 mb-4">← Back to reports</button>
      <h1 className="title mb-4">Affected areas</h1>
      <LocationStatus location={location} affectedAreas={waterOnly(areas)} />
      <AreaMap areas={areas} onSelect={setSelected} position={location.position} />

      {isAdmin && !selected && <p className="text-sm mt-3">Click a neighborhood to mark or clear it.</p>}
      {isAdmin && selected && (
        <AffectedAreaForm key={selected} name={selected} area={affectedAreas[selected]} onSave={onSaveArea} onRemove={onRemoveArea} />
      )}

      <h2 className="text-xl font-bold mt-5 mb-2">Current problems</h2>
      {list.length === 0 && <p className="text-gray-500">No areas are affected.</p>}
      {list.map(([name, area]) => (
        <div key={name} className="card p-4 mb-3">
          <p className="font-bold">{name} - {AREA_LEVELS[area.level] || area.types}</p>
          <p>{area.note || area.latest?.description}</p>
          <p className="text-sm text-gray-500">
            Reports: {area.count}. Updated {formatPostDay(area.updatedAt)} at {formatPostClock(area.updatedAt)}
          </p>
        </div>
      ))}
    </div>
  );
}