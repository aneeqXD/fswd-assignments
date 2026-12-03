// Lab 6 - shared request helper for the GitHub REST API
// Aneeq Abdullah - 241803
//
// request(path) resolves with parsed JSON, or rejects with an Error that has a
// `kind` property, so the caller can tell WHY it failed:
//   NETWORK     no connection / DNS failure (fetch itself rejected)
//   TIMEOUT     no answer within the time limit
//   NOT_FOUND   404 - the user does not exist
//   RATE_LIMIT  GitHub allows 60 requests per hour without a login
//   HTTP_<n>    any other unsuccessful status (500, 502 ...)
//   BAD_JSON    the body could not be parsed as JSON

export const GITHUB_API = "https://api.github.com";
const TIME_LIMIT_MS = 8000;

export function apiError(kind, message) {
  const error = new Error(message);
  error.kind = kind;
  return error;
}

export async function request(path, fetchFn = fetch) {
  let response;
  try {
    response = await fetchFn(GITHUB_API + path, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "fswd-lab6-241803" },
      signal: AbortSignal.timeout(TIME_LIMIT_MS)
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw apiError("TIMEOUT", `GitHub did not answer within ${TIME_LIMIT_MS / 1000} s`);
    }
    throw apiError("NETWORK", `could not reach GitHub (${err.cause?.code ?? err.message})`);
  }

  if (!response.ok) {
    if (response.status === 404) throw apiError("NOT_FOUND", `${path} was not found (404)`);
    if ((response.status === 403 || response.status === 429) && response.headers.get("x-ratelimit-remaining") === "0") {
      throw apiError("RATE_LIMIT", "GitHub rate limit reached (60 requests/hour). Wait, or run the offline version");
    }
    throw apiError(`HTTP_${response.status}`, `GitHub answered ${response.status} for ${path}`);
  }

  try {
    return await response.json();
  } catch {
    throw apiError("BAD_JSON", `the response for ${path} was not valid JSON`);
  }
}
