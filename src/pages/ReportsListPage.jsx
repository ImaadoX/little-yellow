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
  // Unresolved reports of the same type in the same neighborhood are grouped.
  const groups = {};
  for (const r of visibleReports) {
    const key = r.status === "resolved" ? "report " + r.id : r.type + " " + r.neighborhood;
    (groups[key] ||= []).push(r);
  }
  const card = (r) => <ReportCard key={r.id} report={r} currentUser={currentUser} onDelete={onDelete} onSave={onSave} />;
  return (
   <div className="p-4 sm:p-6 pb-24 max-w-3xl mx-auto">
  <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
  <h1 className="title">AquaAlert</h1>
  <div>
    <span className="mr-3 text-sm">{currentUser.name} ({currentUser.role})</span>
    <button onClick={onLogout} className="btn px-3 py-1">Log out</button>
  </div>
</div>

  <LocationStatus location={location} affectedAreas={affectedAreas} />

  <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
    <button onClick={onMap} className="btn px-4 py-2 sm:mr-auto">Map of affected areas</button>
    <FilterSelect options={TYPES} value={typeFilter} onChange={setTypeFilter} placeholder="Filter by problem" />
    <FilterSelect options={NEIGHBORHOODS} value={neighborhoodFilter} onChange={setNeighborhoodFilter} placeholder="Filter by neighborhood" />
  </div>

      {visibleReports.length === 0 && (
        <p className="text-gray-500">No reports match these filters.</p>
      )}

            {Object.entries(groups).map(([key, [first, ...similar]]) => (
        <div key={key}>
          {card(first)}
          {similar.length > 0 && (
            <details className="ml-4 mb-3">
              <summary className="cursor-pointer text-cyan-300 mb-2">
                {similar.length} similar report(s): {first.type} in {first.neighborhood}
              </summary>
              {similar.map(card)}
            </details>
          )}
        </div>
      ))}

      <button
        onClick={onNew}
        className="btn btn-primary fixed bottom-6 right-6 px-5 py-3 rounded-full shadow-lg"
      >
        + Report
      </button>
    </div>
  );
}