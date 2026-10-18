// Lab 6 tests - run with: npm test
// They use the offline sample data, so no internet connection is needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { getUser } from "./task1.js";
import { loadDeveloper, InvalidDetailsError } from "./task2.js";
import { offlineFetch } from "./offline.js";
import { isValidUsername } from "./checks.js";

test("username format", () => {
  for (const ok of ["octocat", "a", "new-dev", "A1-b2"]) assert.equal(isValidUsername(ok), true, ok);
  for (const bad of ["", "-dash", "dash-", "two--hyphens", "has space", "x".repeat(40), 42, null]) {
    assert.equal(isValidUsername(bad), false, String(bad));
  }
});

test("task 1 returns a valid user object on success", async () => {
  const result = await getUser("octocat", offlineFetch);
  assert.equal(result.ok, true);
  assert.equal(result.user.username, "octocat");
  assert.equal(result.user.publicRepos, 8);
});

test("task 1 returns (does not throw) an error for every failure", async () => {
  const cases = {
    "ghost-user-404": "NOT_FOUND",
    "server-down": "HTTP_500",
    limited: "RATE_LIMIT",
    "broken-json": "BAD_JSON",
    "half-profile": "INVALID_USER",
    "some-org": "INVALID_USER",
    "bad--name": "BAD_USERNAME"
  };
  for (const [username, kind] of Object.entries(cases)) {
    const result = await getUser(username, offlineFetch);
    assert.equal(result.ok, false, username);
    assert.equal(result.error.kind, kind, username);
  }
});

test("task 1 reports network failures", async () => {
  const noInternet = () => Promise.reject(new TypeError("fetch failed"));
  const result = await getUser("octocat", noInternet);
  assert.equal(result.error.kind, "NETWORK");
});

test("task 2 accepts when both details are valid", async () => {
  const dev = await loadDeveloper("octocat", offlineFetch);
  assert.equal(dev.repoCount, 3);
  assert.equal(dev.totalStars, 16550);
  assert.equal(dev.topRepos[0], "Spoon-Knife (13000 stars)");
});

test("task 2 rejects when the details are invalid", async () => {
  await assert.rejects(loadDeveloper("mixed-repos", offlineFetch), InvalidDetailsError);
  await assert.rejects(loadDeveloper("half-profile", offlineFetch), InvalidDetailsError);
  await assert.rejects(loadDeveloper("some-org", offlineFetch), { kind: "INVALID_DETAILS" });
});

test("task 2 rejects when a request fails", async () => {
  await assert.rejects(loadDeveloper("ghost-user-404", offlineFetch), { kind: "NOT_FOUND" });
  await assert.rejects(loadDeveloper("server-down", offlineFetch), { kind: "HTTP_500" });
});

test("task 2 runs both requests at the same time", async () => {
  const started = Date.now();
  await loadDeveloper("octocat", offlineFetch);
  assert.ok(Date.now() - started < 200, "two 120 ms requests should finish in about 120 ms, not 240 ms");
});
