export const TYPES = ["Water outage", "Water quality", "Low water pressure", "Infrastructure"];

export const NEIGHBORHOODS = ["Novi Grad", "Centar", "Ilidža", "Stup", "Hrasnica", "Butmir", "Vogošća", "Novo Sarajevo", "Stari Grad",];

export const STATUSES = ["open", "confirmed", "in progress", "resolved"];

export const seedReports = [
  {
    id: 1,
    type: "Water outage",
    neighborhood: "Ilidža",
    description: "No water since the morning on the main street.",
    status: "open",
    confirmations: [],
    reporterId: 1,
    createdAt: "2026-12-17T08:30:00",
    history: [{ status: "open", at: "2026-12-17T08:30:00" }]
  },
  {
    id: 2,
    type: "Water quality",
    neighborhood: "Stup",
    description: "Tap water is brown and smells strange since this morning.",
    status: "confirmed",
    confirmations: [2, 3, 4],
    reporterId: 2,
    createdAt: "2026-12-16T21:10:00",
    history: [
      { status: "open", at: "2026-12-16T21:10:00" },
      { status: "confirmed", at: "2026-12-17T07:00:00" }
    ]
  },
  {
    id: 3,
    type: "Low water pressure",
    neighborhood: "Hrasnica",
    description: "Water barely comes out of the taps on upper floors.",
    status: "in progress",
    confirmations: [1, 3],
    reporterId: 3,
    createdAt: "2026-12-15T10:00:00",
    history: [
      { status: "open", at: "2026-12-15T10:00:00" },
      { status: "in progress", at: "2026-12-16T09:00:00" }
    ]
  },
  {
    id: 4,
    type: "Infrastructure",
    neighborhood: "Stari Grad",
    description: "Pipe burst in the middle of the street next to the bus stop.",
    status: "resolved",
    confirmations: [1, 2, 4],
    reporterId: 4,
    createdAt: "2026-12-10T12:00:00",
    history: [
      { status: "open", at: "2026-12-10T12:00:00" },
      { status: "confirmed", at: "2026-12-10T18:00:00" },
      { status: "resolved", at: "2026-12-14T15:00:00" }
    ]
  }
];

export const seedUsers = [
  { id: 1, name: "Admin", email: "admin@test.com", password: "admin123", role: "admin", neighborhood: "Ilidža" },
  { id: 2, name: "Test User", email: "user@test.com", password: "user123", role: "resident", neighborhood: "Stup" }
];