import { NEIGHBORHOODS } from "../data/seed";

const LEVEL_BY_TYPE = { "Water outage": "stoppage", "Low water pressure": "reduced" };

// A mark without times lasts until it is removed.
export function isActive(mark) {
  const now = Date.now();
  return !mark.startsAt || (now >= Date.parse(mark.startsAt) && now < Date.parse(mark.endsAt));
}

export function timeLabel(mark) {
  if (!mark.startsAt) return "";
  const time = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const day = new Date(mark.startsAt).toLocaleDateString("en-GB");

  const endDay = new Date(mark.endsAt).toLocaleDateString("en-GB");
  return `${day} ${time(mark.startsAt)}–${day === endDay ? "" : endDay + " "}${time(mark.endsAt)}`;
}

// Combines unresolved reports with the admin's marks. An admin mark sets the level.
export function getAreas(reports, marks) {
  const areas = {};
  for (const name of NEIGHBORHOODS) {
    const active = reports
      .filter((r) => r.neighborhood === name && r.status !== "resolved" && !(LEVEL_BY_TYPE[r.type] && Date.parse(r.createdAt) <= Date.parse(marks[name]?.endsAt) && Date.parse(marks[name].endsAt) <= Date.now()))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const mark = marks[name] && isActive(marks[name]) ? marks[name] : undefined;
    // A schedule that has not started yet is shown as "planned".
    const planned = Date.parse(marks[name]?.startsAt) > Date.now() ? marks[name] : undefined;
    if (!active.length && !mark && !planned) continue;


    const levels = active.map((r) => LEVEL_BY_TYPE[r.type]);
    const fromReports = ["stoppage", "reduced"].find((l) => levels.includes(l));
    const shown = mark || (fromReports ? undefined : planned); // current problems come first

    areas[name] = {
      level: shown?.level || fromReports || "other",
      planned: Boolean(planned) && shown === planned,
      types: [...new Set(active.map((r) => r.type))].join(", "),
      count: active.length,
      latest: active[0],
      note: (mark || planned) && [planned ? "Planned:" : "", timeLabel(mark || planned), (mark || planned).note].filter(Boolean).join(" "),
      updatedAt: (mark || planned)?.updatedAt || active[0]?.createdAt
    };
  }
  return areas;
}


export function waterOnly(areas) {
  return Object.fromEntries(Object.entries(areas).filter(([, a]) => a.level !== "other" && !a.planned));
}
