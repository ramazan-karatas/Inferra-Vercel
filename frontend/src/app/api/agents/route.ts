import { NextResponse } from "next/server";

import { readAgents } from "../../../server/chain";

export const runtime = "nodejs";

export async function GET() {
  try {
    const agents = await readAgents();
    return NextResponse.json({ agents });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error." },
      { status: 500 }
    );
  }
}
