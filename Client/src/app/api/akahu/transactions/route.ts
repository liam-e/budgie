import type { NextRequest } from "next/server";
import { forwardToAkahu } from "@/akahuServer";

export const GET = (request: NextRequest) => {
  const { searchParams } = request.nextUrl;
  const account = searchParams.get("account") ?? "";
  const cursor = searchParams.get("cursor");

  // It becomes part of the path, so it can't be just anything.
  if (!/^acc_\w+$/.test(account)) {
    return Response.json({ error: "Unknown account." }, { status: 404 });
  }

  const query = cursor ? `?${new URLSearchParams({ cursor })}` : "";
  return forwardToAkahu(request, `/accounts/${account}/transactions${query}`);
};
