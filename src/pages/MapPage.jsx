import { useState } from "react";
import AreaMap from "../components/AreaMap";
import AffectedAreaForm from "../components/AffectedAreaForm";
import LocationStatus from "../components/LocationStatus";
import { AREA_LEVELS } from "../data/neighborhoodCoords";
import { formatPostDay, formatPostClock } from "../utils/postDate";

export default function MapPage({ affectedAreas, currentUser, location, onSaveArea, onRemoveArea, onBack }) {
  const [selected, setSelected] = useState("");
  const isAdmin = currentUser.role === "admin";
  const affected = Object.entries(affectedAreas);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <button onClick={onBack} className="mb-4 underline">← Back to reports</button>
      <h1 className="text-3xl font-bold text-yellow-500 mb-4">Affected areas</h1>


      <LocationStatus location={location} affectedAreas={affectedAreas} />

      <AreaMap affectedAreas={affectedAreas} selected={selected} onSelect={setSelected} position={location.position} />

      {isAdmin && !selected && <p className="text-sm mt-3">Click a neighborhood to mark or clear it.</p>}
      {isAdmin && selected && (
        <AffectedAreaForm
          key={selected}
          name={selected}
          area={affectedAreas[selected]}
          onSave={onSaveArea}
          onRemove={onRemoveArea}
        />
      )}


      <h2 className="text-xl font-bold mt-5 mb-2">Current problems</h2>
      {affected.length === 0 && <p className="text-gray-500">No areas are marked as affected.</p>}
      {affected.map(([name, area]) => (
        <div key={name} className="border rounded p-3 mb-2">
          <p className="font-bold">{name} - {AREA_LEVELS[area.level]}</p>
          {area.note && <p>{area.note}</p>}
          <p className="text-sm text-gray-500">
            Updated {formatPostDay(area.updatedAt)} at {formatPostClock(area.updatedAt)}
          </p>
        </div>
      ))}
    </div>
  );
}