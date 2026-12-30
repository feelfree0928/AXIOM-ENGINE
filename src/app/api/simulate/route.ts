import { getConfig } from "@/lib/config";
import { simulateSchema } from "@/lib/schemas";
import { simulate } from "@/lib/simulate";
import { sseEncode, sseResponse } from "@/lib/sse";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = simulateSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json({ error: "Invalid simulate payload", issues: parsed.error.issues }, { status: 400 });
  }

  const n = parsed.data.n;
  const config = getConfig();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const stats = simulate(config, n, (done, elapsedMs) => {
        controller.enqueue(
          sseEncode("progress", {
            done,
            elapsedMs: Math.round(elapsedMs),
            label: `${done.toLocaleString("en-US")} spins • ${(elapsedMs / 1000).toFixed(2)}s`,
          }),
        );
      });
      controller.enqueue(sseEncode("result", stats));
      controller.close();
    },
  });

  return sseResponse(stream);
}
