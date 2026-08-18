const assert = require("assert");

const { SolChain } = require("../app/chain/sol/sync");

const mcsAddress = "11111111111111111111111111111111";

function createChain() {
  const chain = new SolChain(
    {
      name: "solana",
      type: "sol",
      id: "solana-devnet",
      endpoint: "http://localhost",
      opts: {
        startBlock: "",
        mcs: mcsAddress,
        blockConfirmations: "0",
        butterEntrance: "test",
      },
    },
    "http://butter",
    "api-key",
  );
  chain.sleep = async () => {};
  return chain;
}

async function testRetriesRpcGetTransactionErrors() {
  const chain = createChain();
  let attempts = 0;
  const tx = { meta: { err: null } };
  const connection = {
    getTransaction: async () => {
      attempts += 1;
      if (attempts < 3) {
        throw new Error("RPC 503");
      }
      return tx;
    },
  };

  const result = await chain.getTransactionWithRetry(connection, "tx-rpc-retry");

  assert.strictEqual(result, tx);
  assert.strictEqual(attempts, 3);
}

async function testUsesLongerRetryDelaySequence() {
  const chain = createChain();
  chain.getTransactionRetryDelaysMs = [10000, 30000, 60000];
  const delays = [];
  chain.sleep = async (ms) => {
    delays.push(ms);
  };

  let attempts = 0;
  const tx = { meta: { err: null } };
  const connection = {
    getTransaction: async () => {
      attempts += 1;
      if (attempts <= 3) {
        throw new Error("solana getTransaction returned null");
      }
      return tx;
    },
  };

  const result = await chain.getTransactionWithRetry(connection, "tx-long-retry-delay");

  assert.strictEqual(result, tx);
  assert.strictEqual(attempts, 4);
  assert.deepStrictEqual(delays, [10000, 30000, 60000]);
}

async function testFailedChainTransactionAdvancesCursor() {
  const chain = createChain();
  chain.getSignaturesSince = async () => [{ signature: "failed-chain-tx" }];
  chain.getTransactionWithRetry = async () => ({
    meta: { err: { InstructionError: [10, "ComputationalBudgetExceeded"] } },
  });
  chain.alertFailure = async () => {
    throw new Error("failed chain tx should not alert as handler failure");
  };

  const nextBegin = await chain.syncAddressOnce({}, mcsAddress, "begin", new Set());

  assert.strictEqual(nextBegin, "failed-chain-tx");
}

async function testHandleErrorsDoNotAdvanceCursorAfterRetries() {
  const chain = createChain();
  chain.getSignaturesSince = async () => [{ signature: "successful-chain-tx" }];
  chain.getTransactionWithRetry = async () => ({ meta: { err: null } });

  let attempts = 0;
  let alerted = false;
  chain.handleTransaction = async () => {
    attempts += 1;
    throw new Error("ExternalRequestError: <html> 503");
  };
  chain.alertFailure = async () => {
    alerted = true;
  };

  const nextBegin = await chain.syncAddressOnce({}, mcsAddress, "begin", new Set());

  assert.strictEqual(nextBegin, "begin");
  assert.strictEqual(attempts, 3);
  assert.strictEqual(alerted, true);
}

async function testMalformedButterResponseErrorsAreRetried() {
  const chain = createChain();
  chain.getSignaturesSince = async () => [{ signature: "malformed-butter-response-tx" }];
  chain.getTransactionWithRetry = async () => ({ meta: { err: null } });

  let attempts = 0;
  let alerted = false;
  chain.handleTransaction = async () => {
    attempts += 1;
    throw new Error("ExternalRequestError: Cannot read properties of undefined (reading 'toString')");
  };
  chain.alertFailure = async () => {
    alerted = true;
  };

  const nextBegin = await chain.syncAddressOnce({}, mcsAddress, "begin", new Set());

  assert.strictEqual(nextBegin, "begin");
  assert.strictEqual(attempts, 3);
  assert.strictEqual(alerted, true);
}

async function testSignaturePageLimitIs100() {
  const chain = createChain();
  const calls = [];
  const connection = {
    getSignaturesForAddress: async (_contract, options, commitment) => {
      calls.push({ options, commitment });
      return [];
    },
  };

  const signs = await chain.getSignaturesSince(connection, {}, "begin-signature");

  assert.deepStrictEqual(signs, []);
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].options.limit, 100);
  assert.strictEqual(calls[0].options.until, "begin-signature");
}

async function run() {
  await testRetriesRpcGetTransactionErrors();
  await testUsesLongerRetryDelaySequence();
  await testFailedChainTransactionAdvancesCursor();
  await testHandleErrorsDoNotAdvanceCursorAfterRetries();
  await testMalformedButterResponseErrorsAreRetried();
  await testSignaturePageLimitIs100();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
