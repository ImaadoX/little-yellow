import Dropdown from "./Dropdown";
import { NEIGHBORHOODS } from "../data/seed";

export default function NeighborhoodSelect({ value, onChange }) {
  return (
    <Dropdown options={NEIGHBORHOODS} value={value} onChange={onChange} placeholder="Type or select neighborhood" searchable />
  );
}