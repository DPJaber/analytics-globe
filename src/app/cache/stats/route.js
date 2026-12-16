import { NextResponse } from "next/server";
import { reportCache } from "@/lib/analytics/cache";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  return NextResponse.json({ success: true, stats: reportCache.stats() }, { headers });
}

export async function DELETE() {
  const cleanedCount = reportCache.cleanup();
  return NextResponse.json({ success: true, cleanedCount }, { headers });
}
