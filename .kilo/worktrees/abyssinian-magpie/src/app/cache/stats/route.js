// src/app/api/cache/stats/route.js
import { NextResponse } from "next/server";
import { sqliteCache } from "@/lib/api/sqliteCache";

export async function GET() {
  try {
    const stats = sqliteCache.getStats();

    return NextResponse.json({
      success: true,
      stats,
      message: "Cache statistics retrieved successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const cleanedUp = sqliteCache.cleanup();

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${cleanedUp} expired entries`,
      cleanedCount: cleanedUp,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
