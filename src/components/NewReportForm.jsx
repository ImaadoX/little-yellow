import { useState } from "react";
import Dropdown from "./Dropdown";
import { TYPES } from "../data/seed";
import NeighborhoodSelect from "./NeighborhoodSearchSelect";

export default function ReportForm({ onAdd, defaultNeighborhood = "" }) {
    const [neighborhood, setNeighborhood] = useState(defaultNeighborhood);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({});
const [type, setType] = useState("");
  const [file, setFile] = useState(null);

  function chooseFile(e) {
    const picked = e.target.files[0];
    setFile(null);
    if (!picked) return;
    if (!["image/jpeg", "image/png", "application/pdf"].includes(picked.type) || picked.size > 2 * 1024 * 1024) {
      e.target.value = "";
      return setErrors({ file: "Choose a JPG, PNG or PDF up to 2 MB" });
    }
    const reader = new FileReader();
    reader.onload = () => setFile({ name: picked.name, data: reader.result.split(",")[1] });
    reader.readAsDataURL(picked);
    setErrors({});
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    if (!type) newErrors.type = "Choose a type";
    if (!neighborhood) newErrors.neighborhood = "Choose a neighborhood from the list";
    if (description.trim().length < 10) newErrors.description = "Description must be at least 10 characters";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    onAdd({ type, neighborhood, description: description.trim(), file });
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4">
      <label className="block mb-1">Type</label>
      <Dropdown options={TYPES} value={type} onChange={setType} placeholder="Select type" searchable />
      {errors.type && <p className="text-red-600 text-sm mb-2">{errors.type}</p>}

      <label className="block mb-1 mt-2">Neighborhood</label>
      <NeighborhoodSelect value={neighborhood} onChange={setNeighborhood} />
      {errors.neighborhood && <p className="text-red-600 text-sm mb-2">{errors.neighborhood}</p>}

            <label className="block mb-1 mt-2">{type === "Other" ? "Describe your problem" : "Description"}</label>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows="3"
        placeholder={type === "Other" ? "Explain what is happening and where" : ""}
        className="p-2 w-full mb-1"
      />
      {errors.description && <p className="text-red-600 text-sm mb-2">{errors.description}</p>}

      <label className="block mb-1 mt-2">Attachment (optional)</label>
      <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={chooseFile} className="p-2 w-full" />
      {errors.file && <p className="text-red-600 text-sm">{errors.file}</p>}

      <button type="submit" className="btn btn-primary px-4 py-2 mt-2">
        Submit report
      </button>
    </form>
  );
}