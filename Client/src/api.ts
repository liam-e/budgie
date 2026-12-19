const send = (path: string, init: RequestInit = {}) =>
  fetch(`/api${path}`, {
    headers:
      typeof init.body === "string"
        ? { "Content-Type": "application/json" }
        : undefined,
    ...init,
  });

const refreshSession = () => send("/Auth/refresh", { method: "POST" });

/**
 * Calls the Budgie API. A string body is sent as JSON. The access token lasts an hour and the refresh
 * token four weeks, so an expired session is refreshed, and the call made again.
 */
export const apiFetch = async (path: string, init?: RequestInit) => {
  const response = await send(path, init);
  if (response.status !== 401) return response;
  return (await refreshSession()).ok ? send(path, init) : response;
};

/** The API's own explanation of a failed request, or the fallback if it gave none. */
export const getErrorMessage = async (response: Response, fallback: string) => {
  try {
    const body = (await response.json()) as { error?: string } | null;
    return body?.error ?? fallback;
  } catch {
    return fallback;
  }
};

/** Like apiFetch, but a response that isn't a success becomes an Error. */
export const apiRequest = async (path: string, init?: RequestInit) => {
  const response = await apiFetch(path, init);
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `The request failed (${response.status}).`,
      ),
    );
  }
  return response;
};
