import { useState } from "react";
import { TYPES, STATUSES } from "../data/seed";
import StatusBadge from "./StatusBadge";
import Dropdown from "./Dropdown";
import ConfirmDialog from "./ConfirmDialog";
import NeighborhoodSearchSelect from "./NeighborhoodSearchSelect";
import useAutoRefreshTime from "../hooks/useAutoRefreshTime";
import { formatPostDay, formatPostClock, timeSincePosted } from "../utils/postDate";

export default function ReportCard({ report, currentUser, onDelete, onSave }) {
  const isAdmin = currentUser.role === "admin";
  const canEdit = isAdmin || report.reporterId === currentUser.id;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(report);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const now = useAutoRefreshTime();

  // One entry per user id (1 = up, -1 = down), so nobody can vote twice.
  const votes = report.votes || {};
  const myVote = votes[currentUser.id];

  function vote(value) {
    const next = { ...votes };
    if (myVote === value) delete next[currentUser.id];
    else next[currentUser.id] = value;
    onSave(report.id, { votes: next });
  }

  function change(field, value) {
    setDraft({ ...draft, [field]: value });
  }

  function startEditing() {
    setDraft(report);
    setError("");
    setEditing(true);
  }

  function handleSave() {
    const description = draft.description.trim();
    if (!draft.neighborhood) return setError("Choose a neighborhood from the list");
    if (description.length < 10) return setError("Description must be at least 10 characters");

    const changes = { type: draft.type, neighborhood: draft.neighborhood, description };
    if (isAdmin && draft.status !== report.status) {
      changes.status = draft.status;
      changes.history = [...report.history, { status: draft.status, at: new Date().toISOString() }];
    }
    onSave(report.id, changes);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="card p-4 mb-3 flex flex-col gap-2">
        <Dropdown options={TYPES} value={draft.type} onChange={(v) => change("type", v)} placeholder="Problem type" />
        <NeighborhoodSearchSelect value={draft.neighborhood} onChange={(v) => change("neighborhood", v)} />
        {isAdmin && (
          <Dropdown options={STATUSES} value={draft.status} onChange={(v) => change("status", v)} placeholder="Status" />
        )}
        <textarea value={draft.description} onChange={(e) => change("description", e.target.value)} rows="3" className="p-2 w-full" />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div>
          <button onClick={handleSave} className="btn btn-primary px-3 py-1 mr-2">Save</button>
          <button onClick={() => setEditing(false)} className="btn px-3 py-1">Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4 mb-3 flex flex-col sm:flex-row sm:justify-between gap-3">
      <div>
        <p className="font-bold">{report.type} - {report.neighborhood}</p>
        <p>{report.description}</p>
        <StatusBadge status={report.status} />
                <details className="text-sm my-1">
          <summary className="cursor-pointer">Status history</summary>
          {report.history.map((h, i) => (
            <p key={i}>{h.status}: {new Date(h.at).toLocaleString("en-GB")}</p>
          ))}
        </details>
        {report.attachment && (
          <p className="my-1">
            <a href={`/api/reports/${report.id}/attachment`} target="_blank" rel="noreferrer" className="underline break-all">{report.attachment}</a>
            {isAdmin && <button onClick={() => setRemoving(true)} className="btn btn-danger px-2 ml-2 text-sm">Delete attachment</button>}
          </p>
        )}
        {removing && (
          <ConfirmDialog
            message={`Delete the attachment "${report.attachment}"? The report stays.`}
            onCancel={() => setRemoving(false)}
            onConfirm={() => {
              setRemoving(false);
              onSave(report.id, { removeAttachment: true });
            }}
          />
        )}
        <div className="flex flex-wrap gap-2 mt-2">
          {[[1, "▲", "Upvote"], [-1, "▼", "Downvote"]].map(([value, icon, label]) => (
            <button
              key={value}
              onClick={() => vote(value)}
              aria-label={label}
              aria-pressed={myVote === value}
              className={"btn px-3 py-1" + (myVote === value ? (value === 1 ? " btn-primary" : " btn-down") : "")}
            >
              {icon} {Object.values(votes).filter((v) => v === value).length}
            </button>
          ))}
                    {report.reporterId !== currentUser.id && report.status !== "resolved" && (
            <button onClick={() => onSave(report.id, { confirm: true })} aria-pressed={report.confirmations.includes(currentUser.id)} className={"btn px-3 py-1" + (report.confirmations.includes(currentUser.id) ? " btn-primary" : "")}>
              I have this too
            </button>
          )}
          <span className="self-center text-sm">Confirmed by {report.confirmations.length}</span>
          {canEdit && (
            <>
              <button onClick={startEditing} className="btn px-3 py-1">Edit</button>
              <button onClick={() => setAsking(true)} className="btn btn-danger px-3 py-1">Delete</button>
            </>
          )}
        </div>
      </div>
      {asking && (
        <ConfirmDialog message={`Delete the ${report.type} report for ${report.neighborhood}?`} onCancel={() => setAsking(false)} onConfirm={() => onDelete(report.id)} />
      )}
      <div className="sm:text-right text-sm text-gray-500 shrink-0">
        <p>{formatPostDay(report.createdAt)}</p>
        <p>{formatPostClock(report.createdAt)}</p>
        <p className="mt-1">{timeSincePosted(report.createdAt, now)}</p>
      </div>
    </div>
  );
}