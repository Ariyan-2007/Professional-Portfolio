import assert from "node:assert/strict";
import { isTrustedAdminOrigin, isJsonRequest } from "../lib/admin-origin.mjs";

const canonical = "https://www.ariyan.app";
const apex = "https://ariyan.app";
assert.equal(isTrustedAdminOrigin(canonical, canonical), true);
assert.equal(isTrustedAdminOrigin(apex, canonical), true);
assert.equal(isTrustedAdminOrigin(canonical, apex), true);
assert.equal(isTrustedAdminOrigin(apex, apex), true);
assert.equal(isTrustedAdminOrigin(apex, canonical + "/"), true);
for (const origin of [null, "", "null", "http://ariyan.app", "https://blog.ariyan.app", "https://ariyan.app.evil.test", "https://evil.test", "https://www.ariyan.app:444", "https://www.ariyan.app/"]) {
  assert.equal(isTrustedAdminOrigin(origin, canonical), false, String(origin));
}
assert.equal(isTrustedAdminOrigin("http://127.0.0.1:3105", "http://127.0.0.1:3105"), true);
assert.equal(isTrustedAdminOrigin(apex, "http://127.0.0.1:3105"), false);
assert.equal(isTrustedAdminOrigin(apex, "https://example.com"), false);
assert.equal(isJsonRequest("application/json"), true);
assert.equal(isJsonRequest("application/json; charset=UTF-8"), true);
assert.equal(isJsonRequest("Application/JSON"), true);
for (const contentType of [null, "", "text/plain", "application/jsonp", "application/x-www-form-urlencoded"]) {
  assert.equal(isJsonRequest(contentType), false);
}
console.log("PASS: both production origins accepted; untrusted origins, missing Origin and non-JSON content rejected.");
