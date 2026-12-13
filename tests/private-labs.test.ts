import assert from "node:assert/strict";
import test from "node:test";
import { adminAccess } from "../lib/supabase/admin-access";
import { buildLabDocument, labHash } from "../lib/lab-document";
import { isLabDocument, isLabSlug } from "../lib/labs";

const factor = { id: "factor", factor_type: "totp", status: "verified" };
const owner = { id: "owner", factors: [factor] };
const claims = { sub: owner.id, aal: "aal2" };

test("admin access requires a matching owner, verified TOTP and AAL2", () => {
  assert.equal(adminAccess(owner.id, claims, null).status, "signed-out");
  assert.equal(adminAccess(owner.id, { ...claims, sub: "other" }, owner).status, "signed-out");
  assert.equal(adminAccess("other", claims, owner).status, "forbidden");
  assert.equal(adminAccess(owner.id, claims, { id: owner.id }).status, "enroll");
  for (const invalid of [{ ...factor, status: "unverified" }, { ...factor, factor_type: "phone" }]) {
    assert.equal(adminAccess(owner.id, claims, { ...owner, factors: [invalid] }).status, "enroll");
  }
  for (const aal of ["aal1", undefined]) {
    assert.deepEqual(adminAccess(owner.id, { ...claims, aal }, owner), { status: "verify", factorId: factor.id });
  }
  assert.equal(adminAccess(owner.id, claims, owner).status, "allowed");
});

test("lab links accept only the three private files and simple fragments", () => {
  assert.ok(["guide", "encor", "enarsi"].every(isLabSlug));
  for (const bad of ["../encor", "encor.bin", "toString", null]) assert.equal(isLabSlug(bad), false);
  assert.equal(labHash("#lab-2"), "#lab-2");
  assert.equal(labHash("#assurance"), "#assurance");
  assert.equal(labHash("#</script>"), "");
});

test("saved progress cannot break out of the frame bootstrap script", () => {
  const html = '<!doctype html><html><head></head><body><script>localStorage.getItem(key)</script></body></html>';
  assert.ok(isLabDocument(html));
  assert.ok(!isLabDocument("<script>bad</script>"));
  const doc = buildLabDocument(html, "#lab-4", '</script><script>alert(1)</script>');
  assert.equal(doc.match(/<script>/g)?.length, 2);
  assert.ok(doc.includes("default-src 'none'"));
  assert.ok(doc.includes("window.labStorage.getItem(key)"));
  assert.ok(doc.includes("#lab-4"));
});
