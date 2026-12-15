import assert from "node:assert/strict";
import test from "node:test";
import { burnQuota, expiryHours } from "../lib/burn/limits";
import { validPreviewKey, validPreviewName, previewDocument } from "../lib/html-preview";

test("public creation uses five distinct slots per IP and fixed 10-minute window", () => {
  const headers = new Headers({ "x-vercel-forwarded-for": "192.0.2.1" });
  const quota = burnQuota(headers, "key", 0, true);
  assert.equal(new Set(quota.slots).size, 5);
  assert.equal(quota.reset, 600000);
  assert.equal(quota.retrySeconds, 600);
  assert.ok(quota.slots.every(slot => /^[a-f0-9]{64}$/.test(slot)));
  headers.set("x-forwarded-for", "192.0.2.2");
  assert.deepEqual(burnQuota(headers, "key", 599999, true).slots, quota.slots);
  assert.equal(burnQuota(headers, "key", 599999, true).retrySeconds, 1);
  assert.notDeepEqual(burnQuota(headers, "key", 600000, true).slots, quota.slots);
  headers.set("x-vercel-forwarded-for", "2001:db8::1");
  assert.notDeepEqual(burnQuota(headers, "key", 0, true).slots, quota.slots);
  assert.deepEqual(burnQuota(headers, "key", 0, false), burnQuota(new Headers(), "key", 0, true));
  assert.deepEqual(expiryHours, { "1h": 1, "24h": 24, "7d": 168 });
});

test("preview storage accepts HTML filenames and opaque keys only", () => {
  for (const name of ["例子.HTML", "test.htm", "a".repeat(145) + ".html"]) {
    assert.ok(validPreviewName(name));
    const key = "a".repeat(32) + "-" + Buffer.from(name).toString("base64url") + ".bin";
    assert.ok(validPreviewKey(key));
    assert.ok(!validPreviewKey("../" + key));
  }
  for (const value of ["../test.html", "a\\c.htm", "a\u0000.html", "a.html.js", "文".repeat(49) + ".htm", null]) {
    assert.ok(!validPreviewName(value));
  }
  for (const key of ["enarsi.bin", "guide.bin", "encor.bin", "html-preview/file.bin", null]) {
    assert.ok(!validPreviewKey(key));
  }
});

test("preview isolation policy precedes the document and scripts require opt-in", () => {
  const source = "<!doctype html><html><head><title>Test</title></head></html>";
  for (const scripts of [true, false]) {
    const page = previewDocument(source, scripts);
    assert.ok(page.endsWith(source));
    assert.ok(page.includes("default-src 'none'"));
    assert.ok(page.includes("form-action 'none'"));
    assert.ok(page.includes(scripts ? "script-src 'unsafe-inline'" : "script-src 'none'"));
  }
});
