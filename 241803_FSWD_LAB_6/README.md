# Lab 6 – async/await and Promise.all (GitHub API)

**Aneeq Abdullah · 241803** · Full Stack Web Development

Both tasks use the public **GitHub REST API** (`https://api.github.com`). There is nothing to install: just Node.js 18 or newer, which has `fetch` built in.

## Tasks

1. Implement an **async/await** function that returns a **valid user object** when fetching from an API succeeds, and returns an **error** when it fails.
2. Use **Promise.all** to collect the promises returned by **two asynchronous operations**. Then **accept or reject the main promise** depending on whether the details fetched by both operations are valid.

## Files

| File | What it does |
|---|---|
| `task1.js` | `getUser(username)`: Task 1 and its demo |
| `task2.js` | `getProfile()`, `getRepos()` and `loadDeveloper(username)`: Task 2 and its demo |
| `github.js` | `request(path)`: the fetch helper. It gives every failure a `kind` |
| `checks.js` | Validation rules for the username, the profile and the repository list |
| `offline.js` | `offlineFetch()`: saved sample responses with the same shape as `fetch`, used offline and by the tests |
| `lab6.test.js` | Automated tests (run offline) |

## How to run

```bash
npm run task1            # Task 1 with the live GitHub API
npm run task2            # Task 2 with the live GitHub API
npm run task1:offline    # same, using sample data (no internet needed)
npm run task2:offline
npm test                 # 8 tests
```

Without a login, GitHub allows 60 requests per hour. If the limit is reached, the program reports a `RATE_LIMIT` error and the offline versions still work.

---

## Task 1: `getUser(username)` with async/await

```js
export async function getUser(username, fetchFn = fetch) {
  try {
    if (!isValidUsername(username)) throw apiError("BAD_USERNAME", ...);
    const data = await request(`/users/${username}`, fetchFn);
    const problems = checkUser(data, username);
    if (problems.length > 0) throw apiError("INVALID_USER", ...);
    return { ok: true, user: toUserObject(data) };          // valid user object
  } catch (error) {
    return { ok: false, error: { kind: error.kind, message: error.message } };   // the error
  }
}
```

- `await` pauses the function until GitHub answers, without blocking the rest of the program.
- The function **returns** the error instead of throwing it, as the task asks. The caller checks `result.ok`.
- "Successful fetching" means the request worked **and** the data is a valid user: the id, login, account type `User`, repo count and profile link are all checked.
- Every kind of failure is told apart:

| `kind` | When |
|---|---|
| `BAD_USERNAME` | The name breaks GitHub's username rules (checked before any request) |
| `NOT_FOUND` | 404: no such user |
| `RATE_LIMIT` | 403 with the hourly limit used up |
| `HTTP_<status>` | Any other failing status, such as `HTTP_500` |
| `NETWORK` | No internet connection or a DNS error |
| `TIMEOUT` | No answer in 8 seconds (`AbortSignal.timeout`) |
| `BAD_JSON` | The body is not valid JSON |
| `INVALID_USER` | Fetched, but the data is incomplete or not a user account |

**Live GitHub API**

![Task 1 live output](screenshots/task1-live.png)

**Offline sample data** (shows every kind of failure)

![Task 1 offline output](screenshots/task1-offline.png)

## Task 2: `loadDeveloper(username)` with Promise.all

The two independent asynchronous operations are:

- `getProfile(username)`: `GET /users/:username`
- `getRepos(username)`: `GET /users/:username/repos`

```js
export async function loadDeveloper(username, fetchFn = fetch) {
  const [profile, repos] = await Promise.all([getProfile(username, fetchFn), getRepos(username, fetchFn)]);

  const problems = [...checkUser(profile, username), ...checkRepos(repos, username)];
  if (problems.length > 0) throw new InvalidDetailsError(username, problems);   // reject

  return { user: toUserObject(profile), repoCount: repos.length, totalStars, languages, topRepos };   // accept
}
```

- **Both requests start at the same time.** `Promise.all` waits for both. With the sample data this takes about 120 ms, against about 250 ms one after the other.
- **The main promise** is the promise returned by the `async` function. `return` **accepts** (resolves) it, and `throw` **rejects** it.
- **It is rejected when:**
  - either request fails, because `Promise.all` rejects as soon as one promise rejects; or
  - both succeed but the details are invalid. Examples: an incomplete profile, an organisation instead of a user, a repository owned by someone else, or more repositories returned than the profile reports.
- **When it is accepted**, it gives the user object, the repository count, total stars, the top 3 repositories and the languages used.
- **The "foreign repo" demo** wraps `fetch` and slips another user's repository into the list. Both requests succeed, but the main promise is still rejected because the details are not valid.

**Live GitHub API**

![Task 2 live output](screenshots/task2-live.png)

**Offline sample data**

![Task 2 offline output](screenshots/task2-offline.png)

## Tests

![Test results](screenshots/tests.png)
