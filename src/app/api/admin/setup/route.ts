import { handle, requireAdmin } from "@/lib/server/api";
import { runSetup } from "@/lib/server/setup";

export const maxDuration = 60;

export const POST = handle(async (req) => {
  await requireAdmin(req);
  return runSetup();
});
