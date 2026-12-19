const colors = {
  open: "bg-yellow-200 text-yellow-800",
  confirmed: "bg-orange-200 text-orange-800",
  "in progress": "bg-blue-200 text-blue-800",
  resolved: "bg-green-200 text-green-800"
};

export default function StatusBadge({ status }) {
  return (
    <span className={"inline-block mt-2 px-2 py-1 rounded text-sm " + colors[status]}>
      {status}
    </span>
  );
}