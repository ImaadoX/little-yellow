import { useState } from "react";

export default function Dropdown({ options, value, onChange, placeholder, allLabel, searchable, className = "" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(null);
  const found = query ? options.filter((o) => o.toLowerCase().includes(query.toLowerCase())) : options;
  const list = allLabel ? ["", ...found] : found;

  function close() {
    setOpen(false);
    setQuery(null);
  }

  return (

    <div
      className={"relative " + className}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <input
        value={query ?? value}
        readOnly={!searchable}
        placeholder={placeholder}
        aria-label={placeholder}
        className="p-2 w-full cursor-pointer"
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);

          }
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
      />
      {open && (
        <ul className="card absolute z-50 w-full max-h-48 overflow-y-auto mt-1">
          {list.length === 0 && <li className="p-2 text-gray-500">No match</li>}
          {list.map((o) => (
            <li key={o}>
              <button
                type="button"
                className={"option" + (o === value ? " option-selected" : "")}
                onMouseDown={(e) => e.preventDefault()}

                onClick={() => {
                  onChange(o);
                  close();
                }}
              >
                {o || allLabel}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
