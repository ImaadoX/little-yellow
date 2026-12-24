import { useState } from "react";
import { TYPES } from "../data/seed";
import StatusBadge from "./StatusBadge";
import NeighborhoodSearchSelect from "./NeighborhoodSearchSelect";
import useAutoRefreshTime from "../hooks/useAutoRefreshTime";
import { formatPostDay, formatPostClock, timeSincePosted } from "../utils/postDate";

export default function ReportCard({ report, currentUser, onDelete, onSave }) {
  const canEdit = currentUser.role === "admin" || report.reporterId === currentUser.id;
  const [editing, setEditing] = useState(false);
  const [type, setType] = useState(report.type);
  const [neighborhood, setNeighborhood] = useState(report.neighborhood);
  const [description, setDescription] = useState(report.description);
  const [errors, setErrors] = useState({});
  const now = useAutoRefreshTime();

  function handleSave() {
    const newErrors = {};
    if (!neighborhood) newErrors.neighborhood = "Choose a neighborhood from the list";
    if (description.trim().length < 10) newErrors.description = "Description must be at least 10 characters";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSave(report.id, { type, neighborhood, description: description.trim() });
    setEditing(false);
  }

  function handleCancel() {
    setType(report.type);
    setNeighborhood(report.neighborhood);
    setDescription(report.description);
    setErrors({});
    setEditing(false);
  }

  function handleDelete() {
    if (window.confirm("Delete this report?")) {
      onDelete(report.id);
    }
  }

  if (editing) {
    return (
      <div className="border rounded p-3 mb-2">
        <select value={type} onChange={(e) => setType(e.target.value)} className="border rounded p-2 w-full mb-2">
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <NeighborhoodSearchSelect value={neighborhood} onChange={setNeighborhood} />
        {errors.neighborhood && <p className="text-red-600 text-sm mt-1">{errors.neighborhood}</p>}

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="3"
          className="border rounded p-2 w-full mt-2 mb-1"
        />
        {errors.description && <p className="text-red-600 text-sm mb-2">{errors.description}</p>}

        <button onClick={handleSave} className="bg-yellow-400 hover:bg-yellow-500 font-bold px-3 py-1 rounded mr-2">
          Save
        </button>
        <button onClick={handleCancel} className="border px-3 py-1 rounded">
          Cancel
        </button>
      </div>
    );
  }

    return (
    <div className="border rounded p-3 mb-2 flex justify-between gap-4">
      <div>
        <p className="font-bold">{report.type} - {report.neighborhood}</p>
        <p>{report.description}</p>
        <StatusBadge status={report.status} />
        {canEdit && (
          <div className="mt-2">
            <button onClick={() => setEditing(true)} className="border px-3 py-1 rounded mr-2">
              Edit
            </button>
            <button onClick={handleDelete} className="border border-red-500 text-red-600 px-3 py-1 rounded">
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="text-right text-sm text-gray-500 shrink-0">
        <p>{formatPostDay(report.createdAt)}</p>
        <p>{formatPostClock(report.createdAt)}</p>
        <p className="mt-1">{timeSincePosted(report.createdAt, now)}</p>
      </div>
    </div>
  );
}