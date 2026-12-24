import { useState } from "react";
import { AREA_LEVELS } from "../data/neighborhoodCoords";

export default function AffectedAreaForm({ name, area, onSave, onRemove }) {
  const [level, setLevel] = useState(area?.level || "stoppage");
  const [note, setNote] = useState(area?.note || "");

  function handleSubmit(e) {
    e.preventDefault();
    onSave(name, { level, note: note.trim() });
  }

  function handleRemove() {
    onRemove(name);
    setNote("");
  }


  return (
    <form onSubmit={handleSubmit} className="border rounded p-4 mt-3">
      <h2 className="font-bold mb-2">Admin: {name}</h2>

      <label htmlFor="area-level" className="block mb-1">Water supply</label>
      <select id="area-level" value={level} onChange={(e) => setLevel(e.target.value)} className="border rounded p-2 w-full mb-2">
        {Object.entries(AREA_LEVELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <label htmlFor="area-note" className="block mb-1">Note (optional)</label>
      <input
        id="area-note"
        value={note}

        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. Repairs until 18:00"
        className="border rounded p-2 w-full"
      />

      <button type="submit" className="bg-yellow-400 hover:bg-yellow-500 font-bold px-4 py-2 rounded mt-3 mr-2">
        {area ? "Update area" : "Mark area"}
      </button>
      {area && (
        <button type="button" onClick={handleRemove} className="border border-red-500 text-red-600 px-4 py-2 rounded mt-3">
          Remove mark
        </button>
      )}
    </form>
  );
}