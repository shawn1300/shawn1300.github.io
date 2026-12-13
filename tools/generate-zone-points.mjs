// Run with the directory of an unpacked IANA tzdb release as the argument.
// https://data.iana.org/time-zones/  (public domain)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const read = name => readFileSync(join(process.argv[2], name), "utf8").trim();
const points = new Map();

function degrees(value, digits) {
  const d = Number(value.slice(1, digits + 1));
  const m = Number(value.slice(digits + 1, digits + 3));
  const s = Number(value.slice(digits + 3));
  return Number(((d + m / 60 + s / 3600) * (value[0] === "-" ? -1 : 1)).toFixed(4));
}

// Retain distinct cities even when their clocks agree (e.g. Longyearbyen and Berlin).
for (const file of ["zone1970.tab", "zone.tab"]) {
  for (const line of read(file).split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const [, pair, zone] = line.split("\t");
    const [, lat, lon] = pair.match(/^([+-]\d{4,6})([+-]\d{5,7})$/);
    points.set(zone, [degrees(lat, 2), degrees(lon, 3)]);
  }
}
for (const line of read("backward").split(/\r?\n/)) {
  const [type, target, alias] = line.split(/\s+/);
  if (type === "Link" && points.has(target) && !points.has(alias)) {
    points.set(alias, points.get(target));
  }
}
const rows = [...points.keys()].sort().map(zone =>
  `  ${JSON.stringify(zone)}: ${JSON.stringify(points.get(zone))}`
);
writeFileSync(new URL("../lib/zone-points.json", import.meta.url), "{\n" + rows.join(",\n") + "\n}\n");
console.log(`IANA tzdb ${read("version")}: ${rows.length} zone coordinates`);
