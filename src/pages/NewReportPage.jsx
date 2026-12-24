import ReportForm from "../components/NewReportForm";

export default function NewReportPage({ onAdd, onBack, defaultNeighborhood = "" }) {
  return (
    <div className="p-6 max-w-xl mx-auto">
      <button onClick={onBack} className="mb-4 underline">← Back to reports</button>
      <h1 className="text-3xl font-bold text-yellow-500 mb-4">Report a problem</h1>
      <ReportForm onAdd={onAdd} defaultNeighborhood={defaultNeighborhood} />
    </div>
  );
}