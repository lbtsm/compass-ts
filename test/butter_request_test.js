const assert = require("assert");

const { requestBridgeData } = require("../app/utils/butter/butter");

async function run() {
  const originalFetch = global.fetch;
  global.fetch = async () => new Response(
    JSON.stringify({ message: "malformed butter response" }),
    { status: 200, headers: { "content-type": "application/json" } },
  );

  try {
    await requestBridgeData("http://butter", "tx-malformed-response", "api-key", {
      fromChainID: "1",
      toChainID: "2",
      amount: "1",
      tokenInAddress: "token-in",
      tokenOutAddress: "token-out",
      minAmountOut: "1",
      receiver: "receiver",
      caller: "caller",
      entranceId: "9",
    });
    assert.fail("expected malformed Butter response to throw");
  } catch (error) {
    assert.strictEqual(error.name, "ExternalRequestError");
    assert.strictEqual(error.code, "INVALID_BUTTER_RESPONSE");
    assert(error.message.includes("missing statusCode/errno"));
  } finally {
    global.fetch = originalFetch;
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
