import { useState } from "react";
import { TYPES, NEIGHBORHOODS } from "../data/seed";
import ReportCard from "../components/ReportCard";
import FilterSelect from "../components/Mainfilters";
import LocationStatus from "../components/LocationStatus";


export default function ReportsListPage({ reports, currentUser, onNew, onMap, location, affectedAreas, onDelete, onSave, onLogout }) {
  const [typeFilter, setTypeFilter] = useState("");
  const [neighborhoodFilter, setNeighborhoodFilter] = useState("");

  const visibleReports = reports.filter(
    (r) =>
      (typeFilter === "" || r.type === typeFilter) &&
      (neighborhoodFilter === "" || r.neighborhood === neighborhoodFilter)
  );

  return (
    <div className="p-6 pb-24">
      <div className="flex justify-between items-center mb-4">
  <h1 className="text-3xl font-bold text-yellow-500">Little Yellow</h1>
  <div className="text-sm text-right">
    <p>{currentUser.name} ({currentUser.role})</p>
    <button onClick={onLogout} className="underline">Log out</button>
  </div>
</div>
<div>
            <LocationStatus location={location} affectedAreas={affectedAreas} />
                    <button onClick={onMap} className="border border-yellow-500 font-bold rounded px-4 py-2 mr-auto hover:bg-yellow-100">
          Map of affected areas
        </button>
        <FilterSelect
        
          options={TYPES}
          value={typeFilter}
          onChange={setTypeFilter}
          placeholder="Filter by problem"
        />
        <FilterSelect
          options={NEIGHBORHOODS}
          value={neighborhoodFilter}
          onChange={setNeighborhoodFilter}
          placeholder="Filter by neighborhood"
        />
      </div>

      {visibleReports.length === 0 && (
        <p className="text-gray-500">No reports match these filters.</p>
      )}

      {visibleReports.map((r) => (
        <ReportCard key={r.id} report={r} currentUser={currentUser} onDelete={onDelete} onSave={onSave} />
      ))}

      <button
        onClick={onNew}
        className="fixed bottom-6 right-6 bg-yellow-400 hover:bg-yellow-500 font-bold px-5 py-3 rounded-full shadow-lg"
      >
        + Report
      </button>
    </div>
  );
}