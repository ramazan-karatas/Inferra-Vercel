import { NextResponse } from "next/server";

import { readAgentCard } from "../../../../server/chain";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ tokenId: string }>;
};

export async function GET(_request: Request, context: Context) {
  const { tokenId } = await context.params;
  const parsedTokenId = Number(tokenId);

  if (!Number.isInteger(parsedTokenId) || parsedTokenId <= 0) {
    return NextResponse.json({ error: "Invalid tokenId." }, { status: 400 });
  }

  try {
    const agent = await readAgentCard(parsedTokenId);
    return NextResponse.json({ agent });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error." },
      { status: 500 }
    );
  }
}
