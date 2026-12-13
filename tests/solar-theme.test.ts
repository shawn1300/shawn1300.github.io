import assert from "node:assert/strict";
import test from "node:test";
import { solarSchedule } from "../lib/solar-theme";

const at = (instant: string, zone: string, offset: number) =>
  solarSchedule(new Date(instant), zone, offset);

test("Perth switches at sunrise and sunset on the local date, even across UTC midnight", () => {
  const perth = (date: Date) => solarSchedule(date, "Australia/Perth", 480);
  const { rise, set } = perth(new Date("2026-12-13T04:00Z"));
  assert.ok(rise && set);
  assert.equal(new Date(rise).toISOString().slice(0, 13), "2026-12-12T21");
  assert.equal(new Date(set).toISOString().slice(0, 13), "2026-12-13T11");
  assert.equal(perth(new Date(rise - 1)).daylight, false);
  assert.equal(perth(new Date(rise - 1)).nextChange, rise);
  assert.equal(perth(new Date(rise)).daylight, true);
  assert.equal(perth(new Date(set - 1)).nextChange, set);
  assert.equal(perth(new Date(set)).daylight, false);
  assert.equal(perth(new Date(set)).nextChange, Date.parse("2026-12-13T16:00Z"));
});

test("locations sharing an offset have different seasonal light", () => {
  const instant = "2026-12-13T10:00Z";
  assert.equal(at(instant, "Australia/Perth", 480).daylight, true);
  assert.equal(at(instant, "Asia/Shanghai", 480).daylight, false);
  assert.equal(at(instant, "Australia/West", 480).daylight, true);
});

test("the local date follows daylight saving time and the date line", () => {
  for (const [date, offset] of [["2026-03-08", -240], ["2026-11-01", -300]] as const) {
    const noon = at(date + "T17:00Z", "America/New_York", offset);
    assert.equal(noon.daylight, true);
    assert.ok(noon.rise && noon.set);
    assert.equal(new Date(noon.rise).toISOString().slice(0, 10), date);
  }
  const island = at("2026-12-12T23:00Z", "Pacific/Kiritimati", 840);
  assert.equal(island.daylight, true);
  assert.ok(island.set);
  assert.equal(new Date(island.set).toISOString().slice(0, 10), "2026-12-13");
});

test("polar days and nights work without sunrise or sunset", () => {
  const summer = at("2026-06-21T00:00Z", "Arctic/Longyearbyen", 120);
  const winter = at("2026-12-21T11:00Z", "Arctic/Longyearbyen", 60);
  assert.equal(summer.rise, undefined);
  assert.equal(summer.daylight, true);
  assert.equal(winter.set, undefined);
  assert.equal(winter.daylight, false);
});

test("offset-only zones use 06:00–18:00 in local time, including fractional offsets", () => {
  const sample = at("2026-01-01T00:30Z", "Unknown", 330);
  assert.equal(sample.fallback, true);
  assert.equal(sample.daylight, true);
  assert.equal(sample.nextChange, Date.parse("2026-01-01T12:30Z"));
  assert.equal(at("2026-01-01T18:00Z", "UTC", 0).daylight, false);
});
