import { useEffect, useState } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import usePageNavigation from "./hooks/usePageNavigation";
import useUserLocation from "./hooks/useUserLocation";
import ReportsListPage from "./pages/ReportsListPage";
import NewReportPage from "./pages/NewReportPage";
import AuthPage from "./pages/AuthPage";
import MapPage from "./pages/MapPage";
import AdminDashboard from "./pages/AdminDashboard";
import CookieConsent from "./components/PrivacyNotice";
import LocationPrompt from "./components/LocationPrompt";
import { AREA_LEVELS } from "./data/neighborhoodCoords";
import { getAreas, waterOnly, timeLabel } from "./utils/areaStatus";
import { nearestNeighborhood } from "./utils/geo";
import { api } from "./api";
import Notifications from "./components/Notifications";

function App() {
  const [session, setSession] = useLocalStorage("session", null);
  const [data, setData] = useState({ reports: [], areas: {}, announcements: [] });
  const [offline, setOffline] = useState("");
  const [done, setDone] = useState("");
  const [failure, setFailure] = useState("");
  const [userView, setUserView] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const { page, goTo, goBack } = usePageNavigation("list");
  const location = useUserLocation();
  const user = session?.user;

  async function load() {
    try {
      const fresh = await api("/data");
            setData(fresh);
      setOffline("");
    } catch (error) {
      setOffline(error.message);
    }
  }

  // Load on page open, then every 10 seconds.
  useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  load();
  const timer = setInterval(load, 10000);
  return () => clearInterval(timer);
}, []);

  async function send(path, method, body) {
    try {
      await api(path, session.token, method, body);
      await load();
      if (method === "DELETE" && !path.endsWith("/vote")) {
        setDone("Deleted successfully");
        setTimeout(() => setDone(""), 3000);
      }
      return true;
    } catch (error) {
      if (error.status === 401) setSession(null);
      setFailure(error.message);
      setTimeout(() => setFailure(""), 5000);
      return false;
    }
  }

  function saveReport(id, changes) {
        if (changes.confirm) return send(`/reports/${id}/confirm`, "POST");
    if (changes.removeAttachment) return send(`/reports/${id}/attachment`, "DELETE");
    if (changes.votes) return send(`/reports/${id}/vote`, "PUT", { value: changes.votes[user.id] || 0 });
    const report = data.reports.find((r) => r.id === id);
    return send(`/reports/${id}`, "PUT", { ...report, ...changes });
  }

  const deleteReport = (id) => send(`/reports/${id}`, "DELETE");
  const saveArea = (name, changes) => send(`/areas/${encodeURIComponent(name)}`, "PUT", changes);
  const removeArea = (name) => send(`/areas/${encodeURIComponent(name)}`, "DELETE");

  async function logout() {
    await api("/logout", session.token, "POST").catch(() => {});
    setSession(null);
    setUserView(false);
  }

  function renderPage() {
    if (!user) return <AuthPage onLoggedIn={setSession} />;

    if (user.role === "admin" && !userView) {
      return (
        <AdminDashboard
          data={data}
          user={user}
          send={send}
          onSave={saveReport}
          onDelete={deleteReport}
          onSaveArea={saveArea}
          onRemoveArea={removeArea}
          onUserView={() => setUserView(true)}
          onLogout={logout}
        />
      );
    }

    if (page === "form") {
      return (
        <NewReportPage
          onAdd={async (report) => (await send("/reports", "POST", report)) && goBack()}
          onBack={goBack}
          defaultNeighborhood={nearestNeighborhood(location.position) || ""}
        />
      );
    }

    if (page === "map") {
      return (
        <MapPage
          reports={data.reports}
          affectedAreas={data.areas}
          currentUser={user}
          location={location}
          onSaveArea={saveArea}
          onRemoveArea={removeArea}
          onBack={goBack}
        />
      );
    }

    return (
      <>
        <div className="px-4 pt-4 max-w-3xl mx-auto">
          {user.role === "admin" && (
            <button onClick={() => setUserView(false)} className="btn px-4 py-2 mb-2">← Admin Dashboard</button>
          )}
          {Object.entries(data.areas)
            .filter(([, a]) => Date.parse(a.endsAt) > Date.now())
            .map(([name, a]) => (
              <div key={name} className="notice p-3 mb-2">
                {Date.parse(a.startsAt) > Date.now() ? "Planned" : "Now"}: {AREA_LEVELS[a.level]} in {name}, {timeLabel(a)} {a.note}
              </div>
            ))}
          {data.announcements.map((a) => (
            <div key={a.id} className="notice p-3 mb-2">
              <p className="font-bold">{a.title}</p>
              <p>{a.body}</p>
            </div>
          ))}
                    <Notifications token={session.token} />
        </div>
        <ReportsListPage
          reports={ranked}
          currentUser={user}
          location={location}
          affectedAreas={waterOnly(getAreas(data.reports, data.areas))}
          onMap={() => goTo("map")}
          onNew={() => goTo("form")}
          onDelete={deleteReport}
          onSave={saveReport}
          onLogout={logout}
        />
      </>
    );
  }

  // Highest net score first. Ties keep the server's order (newest first).
  const score = (r) => Object.values(r.votes).reduce((sum, v) => sum + v, 0);
  const ranked = [...data.reports].sort((a, b) => score(b) - score(a));

  return (
    <>
      <CookieConsent />
      {done && <p role="status" className="notice fixed top-3 inset-x-3 z-[70] p-3">{done}</p>}
      {failure && <p role="alert" className="notice notice-bad fixed top-3 inset-x-3 z-[70] p-3">{failure}</p>}
      {offline && <p role="alert" className="notice notice-bad p-3 m-3">{offline}. Is node server/server.js running?</p>}
      {location.status === "idle" && !promptDismissed && (
        <LocationPrompt onAllow={location.requestLocation} onDismiss={() => setPromptDismissed(true)} />
      )}
      {renderPage()}
    </>
  );
}

export default App;