import useLocalStorage from "./hooks/useLocalStorage";
import usePageNavigation from "./hooks/usePageNavigation";
import { seedReports, seedUsers } from "./data/seed";
import { hashOf } from "./utils/hash";
import ReportsListPage from "./pages/ReportsListPage";
import NewReportPage from "./pages/NewReportPage";
import AuthPage from "./pages/AuthPage";
import { useState } from "react";
import useUserLocation from "./hooks/useUserLocation";
import MapPage from "./pages/MapPage";
import LocationPrompt from "./components/LocationPrompt";
import { nearestNeighborhood } from "./utils/geo";

function App() {
  const [reports, setReports] = useLocalStorage("reports-" + hashOf(seedReports), seedReports);
  const [users, setUsers] = useLocalStorage("users-" + hashOf(seedUsers), seedUsers);
  const [currentUserId, setCurrentUserId] = useLocalStorage("current-user", null);
  const { page, goTo, goBack } = usePageNavigation("list");
    const [affectedAreas, setAffectedAreas] = useLocalStorage("affected-areas", {});
  const location = useUserLocation();
  const [promptDismissed, setPromptDismissed] = useState(false);

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  function handleRegistered(user) {
    setUsers([...users, user]);
    setCurrentUserId(user.id);
  }

  function handleLoggedIn(user) {
    setCurrentUserId(user.id);
  }

  function handleLogout() {
    setCurrentUserId(null);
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
    goBack();
  }

  function deleteReport(id) {
    setReports(reports.filter((r) => r.id !== id));
  }

  function saveReport(id, changes) {
    setReports(reports.map((r) => (r.id === id ? { ...r, ...changes } : r)));
  }
  function saveArea(name, changes) {
    if (currentUser?.role !== "admin") return;
    setAffectedAreas({ ...affectedAreas, [name]: { ...changes, updatedAt: new Date().toISOString() } });
  }

  function removeArea(name) {
    if (currentUser?.role !== "admin") return;
    const rest = { ...affectedAreas };
    delete rest[name];
    setAffectedAreas(rest);
  }

  function renderPage() {
  if (!currentUser) {
    return <AuthPage users={users} onRegistered={handleRegistered} onLoggedIn={handleLoggedIn} />;
  }

    if (page === "form") {
    return (
      <NewReportPage
        onAdd={addReport}
        onBack={goBack}
        defaultNeighborhood={nearestNeighborhood(location.position) || ""}
      />
    );
  }

  if (page === "map") {
    return (
      <MapPage
        affectedAreas={affectedAreas}
        currentUser={currentUser}
        location={location}

        onSaveArea={saveArea}
        onRemoveArea={removeArea}
        onBack={goBack}
      />
    );
  }
  return (
    <ReportsListPage
          onMap={() => goTo("map")}
      location={location}
      affectedAreas={affectedAreas}
      reports={reports}
      currentUser={currentUser}
      onNew={() => goTo("form")}
      onDelete={deleteReport}
      onSave={saveReport}
      onLogout={handleLogout}
    />
  );
    }

  return (
    <>
      {location.status === "idle" && !promptDismissed && (
        <LocationPrompt onAllow={location.requestLocation} onDismiss={() => setPromptDismissed(true)} />
      )}
      {renderPage()}
    </>
  );
}

export default App;