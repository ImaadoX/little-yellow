import { useState } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import { seedReports } from "./data/seed";
import { hashOf } from "./utils/hash";
import ReportsListPage from "./pages/ReportsListPage";
import NewReportPage from "./pages/NewReportPage";
const currentUser = { id: 0, role: "resident" };

function App() {
  const [reports, setReports] = useLocalStorage("reports-" + hashOf(seedReports), seedReports);
  const [page, setPage] = useState("list");

  function addReport(data) {
    const now = new Date().toISOString();
    const newReport = {
      id: Date.now(),
      type: data.type,
      neighborhood: data.neighborhood,
      description: data.description,
      status: "open",
      confirmations: [],
      reporterId: 0,
      createdAt: now,
      history: [{ status: "open", at: now }]
    };
    setReports([newReport, ...reports]);
    setPage("list");
  }

  function deleteReport(id) {
  setReports(reports.filter((r) => r.id !== id));
}

function saveReport(id, changes) {
  setReports(reports.map((r) => (r.id === id ? { ...r, ...changes } : r)));
}

  if (page === "form") {
    return <NewReportPage onAdd={addReport} onBack={() => setPage("list")} />;
  }

  return (
  <ReportsListPage
    reports={reports}
    currentUser={currentUser}
    onNew={() => setPage("form")}
    onDelete={deleteReport}
    onSave={saveReport}
  />
);
}

export default App;