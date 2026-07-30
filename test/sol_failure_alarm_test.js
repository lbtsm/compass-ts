const assert = require("assert");

const {
  formatSolanaFailureAlarm,
} = require("../app/chain/sol/failure_alarm");

const message = formatSolanaFailureAlarm({
  chainId: "solana-devnet",
  address: "mosv35NjuYkM8iMdihM96cG2ZziU2RJYZfSaGuV8uF6",
  txHash: "4C5BXrihq8V3yDeJcSccDewphGLjZxgxAhPs5UAnesQkaJnyHe7dp8eJXrZxrcsENei1B6ztiD6sM7qjvcA6icBz",
  stage: "handleTransaction",
  error: new Error("butter api returned 500"),
  retryable: true,
});

assert(message.includes("Solana tx filter failed"));
assert(message.includes("chainId=solana-devnet"));
assert(message.includes("address=mosv35NjuYkM8iMdihM96cG2ZziU2RJYZfSaGuV8uF6"));
assert(message.includes("txHash=4C5BXrihq8V3yDeJcSccDewphGLjZxgxAhPs5UAnesQkaJnyHe7dp8eJXrZxrcsENei1B6ztiD6sM7qjvcA6icBz"));
assert(message.includes("stage=handleTransaction"));
assert(message.includes("retryable=true"));
assert(message.includes("error=Error: butter api returned 500"));
