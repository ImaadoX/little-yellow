import { writeFileSync } from "node:fs";

const names = ["Novi Grad", "Centar", "Ilidža", "Vogošća", "Novo Sarajevo", "Stari Grad"];
const result = {};

for (const name of names) {
    const query = encodeURIComponent(`Općina ${name}, Kanton Sarajevo`);
    const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=jsonv2&accept-language=bs&polygon_geojson=1&polygon_threshold=0.0003`;
    const response = await fetch(url, { headers: { "User-Agent": "AquaAlert student project" } });
    const places = await response.json();
    const place = places.find((p) =>
    p.category === "boundary" &&
    p.name.startsWith("Općina") &&
    p.name.includes(name) &&
    p.display_name.includes("Kanton Sarajevo") &&
    p.geojson.type.endsWith("Polygon")
  );

  if (place) {
    const { type, coordinates } = place.geojson;
    const rings = type === "Polygon" ? [coordinates[0]] : coordinates.map((p) => p[0]);
    const largest = rings.sort((a, b) => b.length - a.length)[0];
    result[name] = largest.map(([lng, lat]) => [lat, lng]);
    console.log("OK:", place.display_name);
  } else {
    console.log("NOT FOUND:", name);
  }
  await new Promise((done) => setTimeout(done, 1100));
}

writeFileSync("src/data/boundaries.json", JSON.stringify(result));