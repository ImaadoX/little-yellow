import Dropdown from "./Dropdown";

export default function Mainfilters(props) {
  return <Dropdown {...props} allLabel="All" searchable className="w-full sm:w-64" />;
}