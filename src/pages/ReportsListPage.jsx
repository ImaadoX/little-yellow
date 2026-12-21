import ReportCard from "../components/ReportCard";

export default function ReportsPage({ reports, currentUser, onNew, onDelete, onSave }) {
  return (
    <div className="p-6 pb-24">
      <h1 className="text-3xl font-bold text-yellow-500 mb-4">Little Yellow</h1>
      {reports.map((r) => (
        <ReportCard key={r.id} report={r} currentUser={currentUser} onDelete={onDelete} onSave={onSave} />
      ))}
      <button
        onClick={onNew}
        className="fixed bottom-6 right-6 bg-yellow-400 hover:bg-yellow-500 font-bold px-5 py-3 rounded-full shadow-lg"
      >
        + Report
      </button>
    </div>
  );
}