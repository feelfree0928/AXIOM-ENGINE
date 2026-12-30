import { executeSpin } from "@/lib/spinEngine";
import { spinSchema } from "@/lib/schemas";

/**
 * Server-authoritative spin. The browser sends bet/turbo only and renders
 * the returned grid, pays, and hash. It must never recompute wins.
 */
export async function POST(request: Request) {
  const t0 = performance.now();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = spinSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid spin payload", issues: parsed.error.issues }, { status: 400 });
  }

  const result = executeSpin(parsed.data.bet, Boolean(parsed.data.forceBonus));
  const latencyMs = Math.round((performance.now() - t0) * 100) / 100;
  return Response.json({ ...result, latencyMs, turbo: parsed.data.turbo });
}
