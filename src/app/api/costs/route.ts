import fs from "fs/promises";
import path from "path";
import { buildNormalizedResponse } from "@/lib/normalize";
import type { RawCostRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data", "costs.json");
    const contents = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(contents);
    const raw: RawCostRecord[] = Array.isArray(parsed) ? parsed : [];

    const normalized = buildNormalizedResponse(raw);
    return Response.json(normalized, { status: 200 });
  } catch {
    return Response.json(
      { error: "Failed to load cost data" },
      { status: 500 }
    );
  }
}
