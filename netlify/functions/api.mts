import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { handle } from "../../shared/game.mjs";

export default async (req: Request, context: Context) => {
  const store = getStore({ name: "genregame", consistency: "strong" });
  try {
    return await handle(req, store, context.params.action);
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
      status: 500,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  }
};

export const config: Config = {
  path: "/api/:action",
};
