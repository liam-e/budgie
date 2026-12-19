import { forwardToAkahu } from "@/akahuServer";

export const GET = (request: Request) => forwardToAkahu(request, "/accounts");
