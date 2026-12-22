import { useState } from "react";

export default function Mainfilters({ options, value, onChange, placeholder }) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);

  const filtered = value
    ? options
    : options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));

  function handleType(e) {
    setQuery(e.target.value);
    onChange("");
    setOpen(true);
  }

  function pick(o) {
    setQuery(o);
    onChange(o);
    setOpen(false);
  }

  return (
    <div className="relative w-full sm:w-64">
      <input
        value={query}
        onChange={handleType}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        placeholder={placeholder}
        className="border rounded p-2 w-full"
      />
      {open && (
        <ul className="absolute z-10 bg-white border rounded w-full max-h-48 overflow-y-auto mt-1">
          <li onMouseDown={() => pick("")} className="p-2 hover:bg-yellow-100 cursor-pointer text-gray-500">
            All
          </li>
          {filtered.length === 0 && <li className="p-2 text-gray-500">No match</li>}
          {filtered.map((o) => (
            <li key={o} onMouseDown={() => pick(o)} className="p-2 hover:bg-yellow-100 cursor-pointer">
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}