import { applyRebalance, getConfig } from "@/lib/config";
import { countPayUpdates } from "@/lib/rebalance";
import { rebalanceSchema } from "@/lib/schemas";
import { sleep, sseEncode, sseResponse } from "@/lib/sse";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = rebalanceSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid rebalance payload", issues: parsed.error.issues }, { status: 400 });
  }

  const before = getConfig();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(sseEncode("phase", { phase: "enumerating paytable…" }));
      await sleep(180);
      controller.enqueue(sseEncode("phase", { phase: "rescaling pays…" }));
      await sleep(220);
      const config = applyRebalance(parsed.data.rtpTarget, parsed.data.volatility);
      const paysUpdated = Math.max(1, countPayUpdates(before.paytable, config.paytable));
      controller.enqueue(sseEncode("phase", { phase: "done" }));
      controller.enqueue(sseEncode("result", { config, paysUpdated }));
      controller.close();
    },
  });

  return sseResponse(stream);
}
