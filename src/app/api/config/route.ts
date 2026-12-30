import { connection } from "next/server";
import { getPublicConfig } from "@/lib/config";
import { sessionSnapshot } from "@/lib/session";

/** Current PAR sheet. Math lives on the server; the client only displays it. */
export async function GET() {
  await connection();
  const config = getPublicConfig();
  return Response.json({
    ...config,
    session: sessionSnapshot(),
  });
}
