/**
 * Passes a request on to Akahu, and its answer back. Runs on the Next.js server. The privacy page
 * promises that nothing here is stored or logged.
 */
export const forwardToAkahu = async (request: Request, path: string) => {
  // Only for people who are signed in, so that this can't be used to hide who is calling Akahu.
  const status = await fetch(
    `${process.env.API_URL ?? "http://localhost:5000"}/api/Auth/status`,
    { headers: { Cookie: request.headers.get("Cookie") ?? "" } },
  );
  if (!status.ok) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

  // Only these two headers: Budgie's own cookies must not go to Akahu.
  const response = await fetch(`https://api.akahu.io/v1${path}`, {
    headers: {
      Authorization: request.headers.get("Authorization") ?? "",
      "X-Akahu-Id": request.headers.get("X-Akahu-Id") ?? "",
    },
    cache: "no-store",
  });

  if (response.status === 401 || response.status === 403) {
    return Response.json(
      { error: "Akahu didn't accept the tokens." },
      { status: 400 },
    );
  }
  if (!response.ok) {
    return Response.json(
      { error: `Akahu couldn't answer (${response.status}).` },
      { status: 502 },
    );
  }
  return new Response(response.body, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
};
