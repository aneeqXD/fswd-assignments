// Lab 6 - validation rules for the data that comes back from GitHub
// Aneeq Abdullah - 241803
//
// Each check returns an ARRAY of problems. An empty array means the data is valid.

// GitHub usernames: 1-39 letters, digits or single hyphens, not starting/ending with "-"
const USERNAME_RULE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export function isValidUsername(username) {
  return typeof username === "string" && USERNAME_RULE.test(username);
}

const sameName = (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase();

export function checkUser(user, username) {
  if (user === null || typeof user !== "object" || Array.isArray(user)) {
    return ["the profile is not an object"];
  }
  const problems = [];
  if (!Number.isInteger(user.id) || user.id <= 0) problems.push("id is missing or not a positive number");
  if (!sameName(user.login, username)) problems.push(`login "${user.login}" does not match "${username}"`);
  if (user.type !== "User") problems.push(`account type is "${user.type}", expected "User"`);
  if (!Number.isInteger(user.public_repos) || user.public_repos < 0) problems.push("public_repos is not a valid count");
  if (typeof user.html_url !== "string" || !user.html_url.startsWith("https://github.com/")) {
    problems.push("profile link is missing");
  }
  return problems;
}

export function checkRepos(repos, username) {
  if (!Array.isArray(repos)) return ["the repository list is not an array"];
  const problems = [];
  repos.forEach((repo, i) => {
    if (typeof repo?.name !== "string" || repo.name === "") problems.push(`repo #${i + 1} has no name`);
    else if (!sameName(repo.owner?.login, username)) {
      problems.push(`repo "${repo.name}" belongs to "${repo.owner?.login}", not "${username}"`);
    }
    if (!Number.isInteger(repo?.stargazers_count) || repo.stargazers_count < 0) {
      problems.push(`repo #${i + 1} has an invalid star count`);
    }
  });
  return problems;
}

// Keeps only the fields the lab needs, with friendlier names
export function toUserObject(user) {
  return {
    username: user.login,
    name: user.name ?? "(no display name)",
    id: user.id,
    publicRepos: user.public_repos,
    followers: user.followers ?? 0,
    location: user.location ?? "not shared",
    joined: String(user.created_at ?? "").slice(0, 10) || "unknown",
    profile: user.html_url
  };
}
