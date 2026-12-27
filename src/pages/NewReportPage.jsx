import ReportForm from "../components/NewReportForm";

export default function NewReportPage({ onAdd, onBack, defaultNeighborhood = "" }) {
  return (
    <div className="p-6 max-w-xl mx-auto">
      <button onClick={onBack} className="btn px-3 py-1 mb-4">← Back to reports</button>
      <h1 className="title mb-4">Report a problem</h1>
      <ReportForm onAdd={onAdd} defaultNeighborhood={defaultNeighborhood} />
    </div>
  );
}