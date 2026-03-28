import { finalizeUsage } from "./chain";

export async function finalizeUsageResult(entitlementId: bigint, success: boolean) {
  const txHash = await finalizeUsage(entitlementId, success);
  return { txHash };
}
