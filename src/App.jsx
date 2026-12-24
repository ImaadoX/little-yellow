import { useState } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import { seedReports, seedUsers } from "./data/seed";
import { hashOf } from "./utils/hash";
import ReportsListPage from "./pages/ReportsListPage";
import NewReportPage from "./pages/NewReportPage";
import AuthPage from "./pages/AuthPage";

function App() {
  const [reports, setReports] = useLocalStorage("reports-" + hashOf(seedReports), seedReports);
  const [users, setUsers] = useLocalStorage("users-" + hashOf(seedUsers), seedUsers);
  const [currentUserId, setCurrentUserId] = useLocalStorage("current-user", null);
  const [page, setPage] = useState("list");

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  function handleRegistered(user) {
    setUsers([...users, user]);
    setCurrentUserId(user.id);
    setPage("list");
  }

  function handleLoggedIn(user) {
    setCurrentUserId(user.id);
    setPage("list");
  }

  function handleLogout() {
    setCurrentUserId(null);
    setPage("list");
  }

  function addReport(data) {
    const now = new Date().toISOString();
    const newReport = {
      id: Date.now(),
      type: data.type,
      neighborhood: data.neighborhood,
      description: data.description,
      status: "open",
      confirmations: [],
      reporterId: currentUser.id,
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

  if (!currentUser) {
    return <AuthPage users={users} onRegistered={handleRegistered} onLoggedIn={handleLoggedIn} />;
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
      onLogout={handleLogout}
    />
  );
}

export default App;