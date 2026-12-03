// Lab 6 - offline stand-in for the GitHub API
// Aneeq Abdullah - 241803
//
// Same shape as fetch(): it returns a Promise of a response object with
// ok, status, headers.get() and json(). Used by `npm run task1:offline`,
// `npm run task2:offline` and by the tests, so they work without internet
// and never use up the GitHub rate limit.

const repo = (owner, name, stars, language) => ({ name, owner: { login: owner }, stargazers_count: stars, language, fork: false });

const profile = (login, extra = {}) => ({
  login,
  id: 1000 + login.length,
  type: "User",
  name: login.replace(/-/g, " "),
  public_repos: 3,
  followers: 12,
  location: "Islamabad, Pakistan",
  created_at: "2021-03-14T09:00:00Z",
  html_url: `https://github.com/${login}`,
  ...extra
});

export const OFFLINE_ROUTES = {
  // valid user with valid repos
  "/users/octocat": { body: profile("octocat", { id: 583231, name: "The Octocat", public_repos: 8, followers: 9000, location: "San Francisco", created_at: "2011-01-25T18:44:36Z" }) },
  "/users/octocat/repos": {
    body: [repo("octocat", "Hello-World", 2900, null), repo("octocat", "Spoon-Knife", 13000, "HTML"), repo("octocat", "linguist", 650, "Ruby")]
  },

  // valid user who has no repositories yet (empty list is still valid data)
  "/users/new-dev": { body: profile("new-dev", { public_repos: 0 }) },
  "/users/new-dev/repos": { body: [] },

  // an organisation, not a person
  "/users/some-org": { body: profile("some-org", { type: "Organization" }) },
  "/users/some-org/repos": { body: [repo("some-org", "website", 4, "CSS")] },

  // the profile came back incomplete
  "/users/half-profile": { body: { login: "half-profile", type: "User" } },
  "/users/half-profile/repos": { body: [] },

  // profile is fine, but the repo list contains someone else's repo
  "/users/mixed-repos": { body: profile("mixed-repos") },
  "/users/mixed-repos/repos": { body: [repo("mixed-repos", "notes", 1, "JavaScript"), repo("another-user", "copied-project", 7, "Python")] },

  // failures
  "/users/server-down": { status: 500, body: { message: "Server Error" } },
  "/users/limited": { status: 403, headers: { "x-ratelimit-remaining": "0" }, body: { message: "API rate limit exceeded" } },
  "/users/broken-json": { raw: "<html>Unicorn! GitHub is having a problem</html>" }
};

export function offlineFetch(url, _options = {}) {
  const path = new URL(url).pathname;
  const route = OFFLINE_ROUTES[path] ?? { status: 404, body: { message: "Not Found" } };
  const status = route.status ?? 200;
  const headers = route.headers ?? {};
  const text = route.raw ?? JSON.stringify(route.body);

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ok: status >= 200 && status < 300,
        status,
        headers: { get: (name) => headers[name.toLowerCase()] ?? null },
        json: async () => JSON.parse(text)
      });
    }, 120);
  });
}
