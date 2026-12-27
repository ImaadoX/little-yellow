import { useState } from "react";
import Dropdown from "./Dropdown";
import ConfirmDialog from "./ConfirmDialog";
import { AREA_LEVELS } from "../data/neighborhoodCoords";

const clock = (iso) => (iso ? new Date(iso).toTimeString().slice(0, 5) : "");

export default function AffectedAreaForm({ name, area, onSave, onRemove }) {
  const [level, setLevel] = useState(area?.level || "stoppage");
  const [note, setNote] = useState(area?.note || "");
  const day = (iso) => new Date(iso || Date.now()).toLocaleDateString("en-CA");
  const [date, setDate] = useState(() => day(area?.startsAt));
  const [endDate, setEndDate] = useState(() => day(area?.endsAt));
  const [from, setFrom] = useState(clock(area?.startsAt));
  const [to, setTo] = useState(clock(area?.endsAt));
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!from !== !to || (from && (!date || !endDate))) return setError("Choose the date, start and end, or leave both times empty");

    let startsAt = null;
    let endsAt = null;
    if (from) {
      const start = new Date(`${date}T${from}`);
      const end = new Date(`${endDate}T${to}`);
      if (end <= start) return setError("The end must be after the start");
      if (end <= new Date()) return setError("That time has already passed");
      startsAt = start.toISOString();
      endsAt = end.toISOString();
    }
    setError("");
    onSave(name, { level, note: note.trim(), startsAt, endsAt });
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 mt-3">
      <h2 className="font-bold mb-2">Admin: {name}</h2>
      <p className="mb-1">Water supply</p>
      <Dropdown
        options={Object.values(AREA_LEVELS)}
        value={AREA_LEVELS[level]}
        onChange={(label) => setLevel(Object.keys(AREA_LEVELS).find((k) => AREA_LEVELS[k] === label))}
        placeholder="Water supply"
        className="mb-2"
      />

      <div className="flex flex-wrap gap-3 mb-2">
        <label>Start date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="block p-2" /></label>
        <label>Start time<input type="time" value={from} onChange={(e) => setFrom(e.target.value)} className="block p-2" /></label>
        <label>End date<input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="block p-2" /></label>
        <label>End time<input type="time" value={to} onChange={(e) => setTo(e.target.value)} className="block p-2" /></label>
      </div>

      <label className="block">
        Note (optional)
        <input value={note} onChange={(e) => setNote(e.target.value)} className="block p-2 w-full" />
      </label>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      <button type="submit" className="btn btn-primary px-4 py-2 mt-3 mr-2">{area ? "Update area" : "Mark area"}</button>
      {area && (
        <button type="button" onClick={() => setAsking(true)} className="btn btn-danger px-4 py-2 mt-3">Remove mark</button>
      )}
      {asking && (
        <ConfirmDialog
          message={`Remove the mark for ${name}?`}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            onRemove(name);
          }}
        />
      )}
    </form>
  );
}