// Lab 6 - Task 2
// Aneeq Abdullah - 241803
//
// "Use Promise.all to catch multiple promises returned by two asynchronous
//  operations, then reject or accept the main promise based on whether the
//  details fetched by both async functions are valid."
//
// Two independent async operations:
//   getProfile(username)  -> GET /users/:username
//   getRepos(username)    -> GET /users/:username/repos
// They start at the same time and Promise.all waits for both.
//
// loadDeveloper() is an async function, so it returns the MAIN promise:
//   - every `return` inside it RESOLVES (accepts) that promise
//   - every `throw`  inside it REJECTS that promise
// It is rejected when either request fails, OR when both succeed but the
// details are not valid.

import { request, apiError } from "./github.js";
import { isValidUsername, checkUser, checkRepos, toUserObject } from "./checks.js";
import { offlineFetch } from "./offline.js";
import { pathToFileURL } from "node:url";

export function getProfile(username, fetchFn = fetch) {
  return request(`/users/${username}`, fetchFn);
}

export function getRepos(username, fetchFn = fetch) {
  return request(`/users/${username}/repos?per_page=100&sort=updated`, fetchFn);
}

export class InvalidDetailsError extends Error {
  constructor(username, problems) {
    super(`details for "${username}" are not valid`);
    this.name = "InvalidDetailsError";
    this.kind = "INVALID_DETAILS";
    this.problems = problems;
  }
}

export async function loadDeveloper(username, fetchFn = fetch) {
  if (!isValidUsername(username)) throw apiError("BAD_USERNAME", `"${username}" is not a valid GitHub username`);

  // both requests are started here, before anything is awaited
  const [profile, repos] = await Promise.all([getProfile(username, fetchFn), getRepos(username, fetchFn)]);

  const problems = [...checkUser(profile, username), ...checkRepos(repos, username)];
  if (Array.isArray(repos) && Number.isInteger(profile?.public_repos) && repos.length > profile.public_repos) {
    problems.push(`profile says ${profile.public_repos} repos but ${repos.length} were returned`);
  }
  if (problems.length > 0) throw new InvalidDetailsError(username, problems);   // reject

  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const languages = [...new Set(repos.map((r) => r.language).filter(Boolean))];
  const topRepos = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 3)
    .map((r) => `${r.name} (${r.stargazers_count} stars)`);

  return {                                                                       // accept
    user: toUserObject(profile),
    repoCount: repos.length,
    totalStars,
    languages,
    topRepos
  };
}

// ---------------- demo: node task2.js  (add --offline to use sample data) ----------------

// Wraps a fetch function and swaps the repo list of one user for a list that
// contains someone else's repo. Used to show a rejection caused by invalid
// details even though both requests succeed.
function withForeignRepo(fetchFn) {
  return async (url, options) => {
    const response = await fetchFn(url, options);
    if (!url.includes("/repos")) return response;
    const repos = await response.json();
    // ok/status/headers are getters on a real Response, so they are copied by name (spread would lose them)
    return {
      ok: response.ok,
      status: response.status,
      headers: response.headers,
      json: async () => [...repos.slice(0, 2), { name: "not-mine", owner: { login: "someone-else" }, stargazers_count: 3 }]
    };
  };
}

async function show(label, username, fetchFn) {
  const started = Date.now();
  try {
    const dev = await loadDeveloper(username, fetchFn);
    console.log(`ACCEPTED  ${label}  (${Date.now() - started} ms)`);
    console.log(`          ${dev.user.name} (@${dev.user.username}) - ${dev.repoCount} repos fetched, ${dev.totalStars} stars in total`);
    console.log(`          top: ${dev.topRepos.join(", ") || "none"}`);
    console.log(`          languages: ${dev.languages.join(", ") || "none"}`);
  } catch (error) {
    console.log(`REJECTED  ${label}  (${Date.now() - started} ms)`);
    console.log(`          ${error.kind ?? error.name}: ${error.message}`);
    (error.problems ?? []).forEach((p) => console.log(`            - ${p}`));
  }
}

async function demo() {
  const offline = process.argv.includes("--offline");
  const fetchFn = offline ? offlineFetch : fetch;
  console.log(`Task 2 - Promise.all over two async operations  [${offline ? "offline sample data" : "live GitHub API"}]\n`);

  if (offline) {
    await show("octocat: both valid", "octocat", fetchFn);
    await show("new-dev: valid profile, zero repos", "new-dev", fetchFn);
    await show("mixed-repos: one repo belongs to another user", "mixed-repos", fetchFn);
    await show("half-profile: profile is incomplete", "half-profile", fetchFn);
    await show("some-org: organisation, not a user", "some-org", fetchFn);
    await show("missing user: 404", "ghost-user-404", fetchFn);
    await show("server-down: 500 error", "server-down", fetchFn);
  } else {
    await show("torvalds: both valid", "torvalds", fetchFn);
    await show("octocat: both valid", "octocat", fetchFn);
    await show("user does not exist (404)", "no-such-user-241803-xyz", fetchFn);
    await show("octocat with a foreign repo slipped in", "octocat", withForeignRepo(fetchFn));
  }

  // Promise.all starts both at once: compare with awaiting one after the other
  const started = Date.now();
  await Promise.all([getProfile("octocat", offlineFetch), getRepos("octocat", offlineFetch)]);
  const together = Date.now() - started;
  const s2 = Date.now();
  await getProfile("octocat", offlineFetch);
  await getRepos("octocat", offlineFetch);
  console.log(`\nWith Promise.all both requests take ${together} ms; one after another they take ${Date.now() - s2} ms (sample data, 120 ms each).`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) demo();
