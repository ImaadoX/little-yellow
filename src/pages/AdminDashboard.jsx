import { useState } from "react";
import useAutoRefreshTime from "../hooks/useAutoRefreshTime";
import ReportCard from "../components/ReportCard";
import ReportForm from "../components/NewReportForm";
import AffectedAreaForm from "../components/AffectedAreaForm";
import NeighborhoodSelect from "../components/NeighborhoodSearchSelect";
import ConfirmDialog from "../components/ConfirmDialog";
import { timeLabel } from "../utils/areaStatus";
import { AREA_LEVELS } from "../data/neighborhoodCoords";

const TABS = ["Reports", "Water areas", "Announcements"];
const EMPTY = { title: "", body: "" };

export default function AdminDashboard({ data, user, send, onSave, onDelete, onSaveArea, onRemoveArea, onUserView, onLogout }) {
  const [tab, setTab] = useState(TABS[0]);
  const now = useAutoRefreshTime();
  const [formKey, setFormKey] = useState(0);
  const [area, setArea] = useState("");
  const [draft, setDraft] = useState(EMPTY);
  const [doomed, setDoomed] = useState(null); // announcement waiting for delete confirmation

  async function addReport(report) {
    if (await send("/reports", "POST", report)) setFormKey(formKey + 1);
  }

  async function publish(e) {
    e.preventDefault();
    const path = draft.id ? `/announcements/${draft.id}` : "/announcements";
    if (await send(path, "POST", draft)) setDraft(EMPTY);
  }

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h1 className="title">AquaAlert Admin</h1>
        <div>
          <span className="mr-3 text-sm">{user.name}</span>
          <button onClick={onUserView} className="btn px-3 py-1 mr-2">User view</button>
          <button onClick={onLogout} className="btn px-3 py-1">Log out</button>
        </div>
      </div>

      <nav className="flex flex-wrap gap-2 mb-4">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={"btn px-4 py-2" + (t === tab ? " btn-primary" : "")}>
            {t}
          </button>
        ))}
      </nav>
    
      {tab === "Reports" && (
        <>
          <ReportForm key={formKey} onAdd={addReport} />
          <h2 className="text-xl font-bold my-3">All reports</h2>
          {data.reports.map((r) => (
            <div key={r.id} className="mb-4">
              <ReportCard report={r} currentUser={user} onSave={onSave} onDelete={onDelete} />
              {r.status !== "resolved" && (
                <button onClick={() => onSave(r.id, { status: "resolved" })} className="btn px-3 py-1">
                  Mark resolved
                </button>
              )}
            </div>
          ))}
        </>
      )}

      {tab === "Water areas" && (
        <>
          <NeighborhoodSelect value={area} onChange={setArea} />
          {area && (
            <AffectedAreaForm key={area} name={area} area={data.areas[area]} onSave={onSaveArea} onRemove={onRemoveArea} />
          )}
          <h2 className="text-xl font-bold my-3">Marked areas</h2>
          {Object.entries(data.areas).map(([name, a]) => (
            <button key={name} onClick={() => setArea(name)} className="btn block w-full text-left p-3 mb-2">
              {name}: {AREA_LEVELS[a.level]} {timeLabel(a)} {a.note} {Date.parse(a.endsAt) <= now && "(ended)"} (edit)
            </button>
          ))}
        </>
      )}

      {tab === "Announcements" && (
        <>
          <form onSubmit={publish} className="card p-4 mb-3 flex flex-col gap-2">
            <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title" required className="p-2" />
            <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder="Announcement text" required rows="3" className="p-2" />
            <div>
              <button className="btn btn-primary px-4 py-2 mr-2">{draft.id ? "Save changes" : "Publish"}</button>
              {draft.id && <button type="button" onClick={() => setDraft(EMPTY)} className="btn px-4 py-2">Cancel</button>}
            </div>
          </form>
          {data.announcements.map((a) => (
            <div key={a.id} className="card p-4 mb-3">
              <p className="font-bold">{a.title}</p>
              <p className="mb-2">{a.body}</p>
              <button onClick={() => setDraft(a)} className="btn px-3 py-1 mr-2">Edit</button>
              <button onClick={() => setDoomed(a)} className="btn btn-danger px-3 py-1">
                Delete
              </button>
            </div>
          ))}
        </>
      )}
      {doomed && (
        <ConfirmDialog
          message={`Delete "${doomed.title}"?`}
          onCancel={() => setDoomed(null)}
          onConfirm={() => {
            send(`/announcements/${doomed.id}`, "DELETE");
            setDoomed(null);
          }}
        />
      )}
    </div>
  );
}