import { useState } from "react";
import { TYPES } from "../data/seed";
import NeighborhoodSelect from "./NeighborhoodSearchSelect";

export default function ReportForm({ onAdd, defaultNeighborhood = "" }) {
    const [neighborhood, setNeighborhood] = useState(defaultNeighborhood);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({});
const [type, setType] = useState("");
  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    if (!type) newErrors.type = "Choose a type";
    if (!neighborhood) newErrors.neighborhood = "Choose a neighborhood from the list";
    if (description.trim().length < 10) newErrors.description = "Description must be at least 10 characters";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    onAdd({ type, neighborhood, description: description.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="border rounded p-4">
      <label className="block mb-1">Type</label>
      <select value={type} onChange={(e) => setType(e.target.value)} className="border rounded p-2 w-full mb-1">
        <option value="">Select type</option>
        {TYPES.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
      {errors.type && <p className="text-red-600 text-sm mb-2">{errors.type}</p>}

      <label className="block mb-1 mt-2">Neighborhood</label>
      <NeighborhoodSelect value={neighborhood} onChange={setNeighborhood} />
      {errors.neighborhood && <p className="text-red-600 text-sm mb-2">{errors.neighborhood}</p>}

      <label className="block mb-1 mt-2">Description</label>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows="3"
        className="border rounded p-2 w-full mb-1"
      />
      {errors.description && <p className="text-red-600 text-sm mb-2">{errors.description}</p>}

      <button type="submit" className="bg-yellow-400 hover:bg-yellow-500 font-bold px-4 py-2 rounded mt-2">
        Submit report
      </button>
    </form>
  );
}