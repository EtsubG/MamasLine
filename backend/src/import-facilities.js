
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";

const datasetPath = fileURLToPath(
  new URL("../data/health-facilities/extracted/health_facilities.geojson", import.meta.url)
);

const dataset = JSON.parse(readFileSync(datasetPath, "utf8"));

if (!Array.isArray(dataset.features)) {
  throw new Error("Invalid health facilities GeoJSON dataset.");
}

// Calculate the centroid of a polygon's outer ring.
// GeoJSON coordinate order is [longitude, latitude].
function polygonCenter(ring) {
  if (!Array.isArray(ring) || ring.length < 3) return null;

  let area = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];

    const cross = x1 * y2 - x2 * y1;

    area += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
  }

  if (Math.abs(area) < 1e-12) {
    const points = ring.slice(0, -1);
    return [
      points.reduce((sum, p) => sum + p[0], 0) / points.length,
      points.reduce((sum, p) => sum + p[1], 0) / points.length,
    ];
  }

  return [cx / (3 * area), cy / (3 * area)];
}

function getCoordinates(geometry) {
  if (!geometry) return null;

  if (geometry.type === "Point") {
    return geometry.coordinates;
  }

  if (geometry.type === "Polygon") {
    return polygonCenter(geometry.coordinates?.[0]);
  }

  if (geometry.type === "MultiPolygon") {
    const polygons = geometry.coordinates ?? [];

    const centers = polygons
      .map(polygon => polygonCenter(polygon[0]))
      .filter(Boolean);

    return centers[0] ?? null;
  }

  return null;
}

function classifyFacility(properties) {
  const amenity = String(properties.amenity ?? "")
    .toLowerCase()
    .split(";")
    .map(value => value.trim());

  const healthcare = String(properties.healthcare ?? "")
    .toLowerCase()
    .split(";")
    .map(value => value.trim());

  const categories = [...amenity, ...healthcare];

  if (categories.includes("hospital")) return "hospital";

  if (
    categories.includes("clinic") ||
    categories.includes("doctors") ||
    categories.includes("doctor") ||
    categories.includes("dentist")
  ) {
    return "clinic";
  }

  if (
    categories.includes("health_centre") ||
    categories.includes("health_center") ||
    categories.includes("health_post") ||
    categories.includes("centre")
  ) {
    return "center";
  }

  return null;
}

const insert = db.prepare(`
  INSERT OR REPLACE INTO facilities
    (id, name, type, lat, lng, phone)
  VALUES (?, ?, ?, ?, ?, ?)
`);

let imported = 0;
let skipped = 0;

const skipReasons = {
  missingName: 0,
  unsupportedCategory: 0,
  invalidCoordinates: 0,
  missingId: 0,
};

db.exec("BEGIN TRANSACTION");

try {
  for (const feature of dataset.features) {
    const properties = feature.properties ?? {};

    const name =
      properties.name_en ||
      properties.name_latin ||
      properties.name;

    const type = classifyFacility(properties);
    const coordinates = getCoordinates(feature.geometry);

    if (!name || !String(name).trim()) {
      skipped++;
      skipReasons.missingName++;
      continue;
    }

    if (!type) {
      skipped++;
      skipReasons.unsupportedCategory++;
      continue;
    }

    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      skipped++;
      skipReasons.invalidCoordinates++;
      continue;
    }

    const lng = Number(coordinates[0]);
    const lat = Number(coordinates[1]);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 || lat > 90 ||
      lng < -180 || lng > 180
    ) {
      skipped++;
      skipReasons.invalidCoordinates++;
      continue;
    }

    const sourceId = properties.id || feature.id;

    if (!sourceId) {
      skipped++;
      skipReasons.missingId++;
      continue;
    }

    insert.run(
      `hotosm-${sourceId}`,
      String(name).trim(),
      type,
      lat,
      lng,
      null
    );

    imported++;
  }

  db.exec("COMMIT");

  console.log("\nFacility import completed successfully.");
  console.log("Processed records:", dataset.features.length);
  console.log("Imported records:", imported);
  console.log("Skipped records:", skipped);
  console.log("\nSkip reasons:");
  console.table(skipReasons);

  const totals = db.prepare(`
    SELECT type, COUNT(*) AS total
    FROM facilities
    GROUP BY type
    ORDER BY type
  `).all();

  console.log("\nFacilities currently in database:");
  console.table(totals);
} catch (error) {
  db.exec("ROLLBACK");
  console.error("Facility import failed:", error);
  process.exitCode = 1;
}
