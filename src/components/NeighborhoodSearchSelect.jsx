import { useState } from "react";
import { NEIGHBORHOODS } from "../data/seed";

export default function NeighborhoodSelect({ value, onChange }) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);

  const filtered = value
    ? NEIGHBORHOODS
    : NEIGHBORHOODS.filter((n) => n.toLowerCase().includes(query.toLowerCase()));

  function handleType(e) {
    setQuery(e.target.value);
    onChange("");
    setOpen(true);
  }

  function pick(n) {
    setQuery(n);
    onChange(n);
    setOpen(false);
  }

  return (
    <div className="relative">
      <input
        value={query}
        onChange={handleType}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        placeholder="Type or select neighborhood"
        className="border rounded p-2 w-full"
      />
      {open && (
        <ul className="absolute z-10 bg-white border rounded w-full max-h-48 overflow-y-auto mt-1">
          {filtered.length === 0 && <li className="p-2 text-gray-500">No match</li>}
          {filtered.map((n) => (
            <li key={n} onMouseDown={() => pick(n)} className="p-2 hover:bg-yellow-100 cursor-pointer">
              {n}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}