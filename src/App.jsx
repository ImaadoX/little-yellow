import useLocalStorage from "./hooks/useLocalStorage";
import { seedReports } from "./data/seed";
import StatusBadge from "./components/StatusBadge";

function App() {
  const [reports, setReports] = useLocalStorage("reports", seedReports);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-yellow-500 mb-4">Little Yellow</h1>
      {reports.map((r) => (
        <div key={r.id} className="border rounded p-3 mb-2">
          <p className="font-bold">{r.type} - {r.neighborhood}</p>
          <p>{r.description}</p>
          <StatusBadge status={r.status} />
        </div>
      ))}
    </div>
  );
}

export default App;