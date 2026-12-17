import assert from "node:assert/strict";
import test from "node:test";
import { sharePrefix } from "../lib/html-preview";
import { matchesShare, shareToken } from "../lib/html-share";

const id = "b".repeat(32);
const key = id + "-" + Buffer.from("示例.html").toString("base64url") + ".bin";
const token = shareToken(key, "marker1", "test-key");

test("a link can be reused only for the exact file and active share", () => {
  assert.equal(sharePrefix(token), id + "-");
  assert.equal(token, shareToken(key, "marker1", "test-key"));
  assert.ok(matchesShare(token, key, "marker1", "test-key"));
  assert.ok(!matchesShare(token, key, null, "test-key"));
  assert.ok(!matchesShare(token, key, "marker2", "test-key"));
  assert.ok(!matchesShare(token, key, "marker1", "different-key"));
  assert.ok(!matchesShare(token, key.replace(".bin", "A.bin"), "marker1", "test-key"));
  assert.ok(!matchesShare(token, key.replace(/^b/, "c"), "marker1", "test-key"));
  assert.ok(!matchesShare(token.replace(".", ".a").slice(0, -1), key, "marker1", "test-key"));
  const renewed = shareToken(key, "marker2", "test-key");
  assert.notEqual(token, renewed);
  assert.ok(matchesShare(renewed, key, "marker2", "test-key"));
});

test("share credentials cannot select arbitrary private files or folders", () => {
  for (const input of ["", key, "../" + token, token + "!", token.replace(".", "/"), token.slice(1)]) {
    assert.equal(sharePrefix(input), null);
    assert.ok(!matchesShare(input, key, "marker1", "test-key"));
  }
  for (const file of ["enarsi.bin", "../" + key, "html-preview/" + key, id + "-../test.bin"]) {
    assert.throws(() => shareToken(file, "marker1", "test-key"));
    assert.ok(!matchesShare(token, file, "marker1", "test-key"));
  }
});
