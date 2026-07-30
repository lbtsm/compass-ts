import { alarm } from '../../utils/alarm/slack'

interface SolanaFailureAlarm {
  chainId: string;
  address: string;
  txHash: string;
  stage: string;
  error: Error;
  retryable: boolean;
}

export function formatSolanaFailureAlarm(input: SolanaFailureAlarm): string {
  const errorName = input.error.name || "Error"
  const errorMessage = input.error.message || String(input.error)

  return [
    "Solana tx filter failed",
    `chainId=${input.chainId}`,
    `address=${input.address}`,
    `txHash=${input.txHash}`,
    `stage=${input.stage}`,
    `retryable=${input.retryable}`,
    `error=${errorName}: ${errorMessage}`,
  ].join(" ")
}

export async function alertSolanaFailure(input: SolanaFailureAlarm): Promise<void> {
  await alarm(formatSolanaFailureAlarm(input))
}
