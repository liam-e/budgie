import type { NextConfig } from "next";

export default {
  output: "standalone",
  typedRoutes: true,
  // The browser only ever talks to this server, so the API needs no CORS and its cookies are first-party.
  rewrites: () =>
    Promise.resolve([
      {
        source: "/api/:path*",
        destination: `${process.env.API_URL ?? "http://localhost:5000"}/api/:path*`,
      },
    ]),
} satisfies NextConfig;
