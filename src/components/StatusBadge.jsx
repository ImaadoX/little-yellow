const colors = {
  open: "bg-red-500/20 text-red-300",
  confirmed: "bg-orange-500/20 text-orange-300",
  "in progress": "bg-yellow-500/20 text-yellow-300",
  resolved: "bg-green-500/20 text-green-300"
};

export default function StatusBadge({ status }) {
  return (
    <span className={"inline-block mt-2 px-2 py-1 rounded text-sm " + colors[status]}>
      {status}
    </span>
  );
}