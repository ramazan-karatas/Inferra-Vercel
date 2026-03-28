import { NextResponse } from "next/server";

import { executeAgent } from "../../../server/agents";
import { getServerConfig } from "../../../server/config";
import { verifyExecuteSignature } from "../../../server/signature";
import { finalizeUsageResult } from "../../../server/finalizer";
import { hasValidEntitlement, readAgentCard } from "../../../server/chain";

export const runtime = "nodejs";

type ExecuteRequestBody = {
  tokenId?: number | string;
  entitlementId?: number | string;
  buyerAddress?: string;
  prompt?: string;
  signature?: string;
  timestamp?: number | string;
};

function parseBigIntField(value: number | string | undefined, field: string) {
  if (typeof value !== "number" && typeof value !== "string") {
    throw new Error(`Invalid ${field}.`);
  }

  try {
    return BigInt(value);
  } catch {
    throw new Error(`Invalid ${field}.`);
  }
}

function parsePositiveIntField(value: number | string | undefined, field: string) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${field}.`);
  }

  return parsed;
}

function parseRequestBody(body: ExecuteRequestBody) {
  const tokenId = parseBigIntField(body.tokenId, "tokenId");
  const entitlementId = parseBigIntField(body.entitlementId, "entitlementId");
  const buyerAddress = body.buyerAddress?.trim();
  const prompt = body.prompt?.trim();
  const signature = body.signature?.trim();
  const timestamp = parsePositiveIntField(body.timestamp, "timestamp");

  if (!buyerAddress || !/^0x[a-fA-F0-9]{40}$/.test(buyerAddress)) {
    throw new Error("Invalid buyerAddress.");
  }

  if (!prompt || prompt.length > 4000) {
    throw new Error("Invalid prompt.");
  }

  if (!signature || !/^0x[a-fA-F0-9]+$/.test(signature)) {
    throw new Error("Invalid signature.");
  }

  return {
    tokenId,
    entitlementId,
    buyerAddress,
    prompt,
    signature,
    timestamp
  };
}

export async function POST(request: Request) {
  let payload;

  try {
    payload = parseRequestBody((await request.json()) as ExecuteRequestBody);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid execute request." },
      { status: 400 }
    );
  }

  const config = getServerConfig();

  try {
    if (!config.demoMode) {
      await verifyExecuteSignature({
        buyerAddress: payload.buyerAddress,
        tokenId: payload.tokenId,
        entitlementId: payload.entitlementId,
        prompt: payload.prompt,
        timestamp: payload.timestamp,
        signature: payload.signature,
        chainId: config.chainId,
        maxAgeSeconds: config.executeMessageTtlSeconds
      });
    }

    const [agent, entitlementValid] = await Promise.all([
      readAgentCard(Number(payload.tokenId)),
      hasValidEntitlement({
        entitlementId: payload.entitlementId,
        buyerAddress: payload.buyerAddress,
        tokenId: payload.tokenId
      })
    ]);

    if (!entitlementValid) {
      return NextResponse.json(
        { error: "No valid unused entitlement for this buyer and token." },
        { status: 403 }
      );
    }

    if (!agent.isActive) {
      return NextResponse.json({ error: "Agent is inactive." }, { status: 409 });
    }

    try {
      const execution = await executeAgent({
        agentKey: agent.agentKey,
        prompt: payload.prompt
      });

      const finalized = await finalizeUsageResult(payload.entitlementId, true);
      return NextResponse.json({
        ok: true,
        tokenId: Number(payload.tokenId),
        entitlementId: Number(payload.entitlementId),
        output: execution.output,
        model: execution.model,
        finalized: true,
        finalizeTxHash: finalized.txHash
      });
    } catch (executionError) {
      const finalized = await finalizeUsageResult(payload.entitlementId, false);
      return NextResponse.json(
        {
          ok: false,
          tokenId: Number(payload.tokenId),
          entitlementId: Number(payload.entitlementId),
          error: executionError instanceof Error ? executionError.message : "Agent execution failed.",
          finalized: true,
          finalizeTxHash: finalized.txHash
        },
        { status: 502 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Execution request verification failed." },
      { status: 401 }
    );
  }
}
