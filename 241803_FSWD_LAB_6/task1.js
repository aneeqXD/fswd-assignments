// Lab 6 - Task 1
// Aneeq Abdullah - 241803
//
// "Implement an async await function that returns a valid user object on
//  successful fetching from an API, and returns an error on unsuccessful fetching."
//
// getUser() never throws. It always RETURNS one of two shapes:
//   { ok: true,  user  }   -> fetched and the data is valid
//   { ok: false, error }   -> anything went wrong (bad input, network, 404, invalid data ...)
// so the caller just checks result.ok instead of writing try/catch.

import { request, apiError } from "./github.js";
import { isValidUsername, checkUser, toUserObject } from "./checks.js";
import { offlineFetch } from "./offline.js";
import { pathToFileURL } from "node:url";

export async function getUser(username, fetchFn = fetch) {
  try {
    if (!isValidUsername(username)) {
      throw apiError("BAD_USERNAME", `"${username}" is not a valid GitHub username`);
    }

    const data = await request(`/users/${username}`, fetchFn);   // waits for the API

    const problems = checkUser(data, username);
    if (problems.length > 0) {
      throw apiError("INVALID_USER", `fetched, but the user data is not valid: ${problems.join("; ")}`);
    }

    return { ok: true, user: toUserObject(data) };
  } catch (error) {
    // every failure ends up here and is returned, not thrown
    return { ok: false, error: { kind: error.kind ?? "UNKNOWN", message: error.message } };
  }
}

// ---------------- demo: node task1.js  (add --offline to use sample data) ----------------
async function demo() {
  const offline = process.argv.includes("--offline");
  const fetchFn = offline ? offlineFetch : fetch;
  const usernames = offline
    ? ["octocat", "new-dev", "half-profile", "some-org", "ghost-user-404", "server-down", "limited", "broken-json", "bad--name"]
    : ["octocat", "torvalds", "gaearon", "no-such-user-241803-xyz", "bad--name", "-starts-with-dash"];

  console.log(`Task 1 - async/await getUser()  [${offline ? "offline sample data" : "live GitHub API"}]\n`);

  for (const username of usernames) {
    const result = await getUser(username, fetchFn);
    if (result.ok) {
      const u = result.user;
      console.log(`OK    ${username}`);
      console.log(`      ${u.name} | id ${u.id} | ${u.publicRepos} public repos | ${u.followers} followers | joined ${u.joined}`);
    } else {
      console.log(`ERROR ${username}`);
      console.log(`      ${result.error.kind}: ${result.error.message}`);
    }
  }

  console.log("\nFull object returned for one successful call:");
  console.log(await getUser("octocat", fetchFn));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) demo();
