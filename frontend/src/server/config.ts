import { cache } from "react";

function readEnv(value: string | undefined, fallback?: string) {
  const trimmed = value?.trim();

  if (!trimmed || trimmed === "undefined" || trimmed === "null") {
    return fallback;
  }

  return trimmed;
}

function requireEnv(name: string) {
  const value = readEnv(process.env[name]);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function parsePositiveInt(value: string, name: string) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${name}: ${value}`);
  }

  return parsed;
}

function parseTokenIds(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((entry) => Number(entry.trim()))
    .filter((entry) => Number.isInteger(entry) && entry > 0);
}

export const getServerConfig = cache(() => {
  const demoMode = readEnv(process.env.DEMO_MODE, readEnv(process.env.NEXT_PUBLIC_DEMO_MODE, "false")) === "true";
  const rpcUrl = requireEnv("NEXT_PUBLIC_RPC_URL");
  const chainId = parsePositiveInt(requireEnv("NEXT_PUBLIC_CHAIN_ID"), "NEXT_PUBLIC_CHAIN_ID");
  const agentNftAddress = requireEnv("NEXT_PUBLIC_AGENT_NFT_ADDRESS");
  const agentMarketplaceAddress = requireEnv("NEXT_PUBLIC_AGENT_MARKETPLACE_ADDRESS");
  const executeMessageTtlSeconds = parsePositiveInt(
    readEnv(process.env.EXECUTE_MESSAGE_TTL_SECONDS, "600")!,
    "EXECUTE_MESSAGE_TTL_SECONDS"
  );

  return {
    demoMode,
    rpcUrl,
    chainId,
    agentNftAddress,
    agentMarketplaceAddress,
    finalizerPrivateKey: readEnv(process.env.FINALIZER_PRIVATE_KEY, ""),
    agentTokenIds: parseTokenIds(process.env.AGENT_TOKEN_IDS),
    executeMessageTtlSeconds,
    openAiBaseUrl: readEnv(process.env.OPENAI_BASE_URL, "https://api.openai.com/v1")!.replace(/\/$/, ""),
    openAiApiKey: readEnv(process.env.OPENAI_API_KEY, ""),
    openAiModel: readEnv(process.env.OPENAI_MODEL, "gpt-4o-mini")!
  } as const;
});
