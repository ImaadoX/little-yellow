import { useEffect, useState } from "react";
import { api } from "../api";
import { NEIGHBORHOODS } from "../data/seed";

export default function Notifications({ token }) {
  const [me, setMe] = useState({ follows: [], notifications: [] });

  async function load() {
    try {
      setMe(await api("/me", token));
    } catch {

      // The app already shows a message when the server is unreachable.
    }
  }

    useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function change(path, body) {
    await api(path, token, "PUT", body).catch(() => {});
    load();
  }

  const unread = me.notifications.filter((n) => !n.isRead).length;


  return (
    <details className="card p-3 mb-2">
      <summary className="cursor-pointer font-bold">
        Notifications {unread > 0 && <span className="text-cyan-300">({unread} new)</span>}
      </summary>
      <p className="text-sm my-2">Follow neighborhoods:</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {NEIGHBORHOODS.map((name) => {
          const on = me.follows.includes(name);
          return (
            <button key={name} aria-pressed={on} onClick={() => change(`/follows/${encodeURIComponent(name)}`, { follow: !on })} className={"btn px-3 py-1 text-sm" + (on ? " btn-primary" : "")}>
              {name}
            </button>
          );
        })}

      </div>
      {me.notifications.map((n) => (
        <p key={n.id} className={"text-sm py-1 " + (n.isRead ? "text-gray-500" : "font-bold")}>
          {n.message} <span className="text-gray-500">({new Date(n.createdAt).toLocaleString("en-GB")})</span>
        </p>
      ))}
      {unread > 0 && <button onClick={() => change("/me/read")} className="btn px-3 py-1 text-sm">Mark all as read</button>}
    </details>
  );
}
