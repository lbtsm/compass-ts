const assert = require("assert");
const fs = require("fs");
const path = require("path");

const handler = fs.readFileSync(
  path.join(__dirname, "../src/chain/sol/handler.ts"),
  "utf8",
);

[
  'data.set("from", normalizeEventValue(event.data.user))',
  'data.set("fromChain", normalizeEventValue(event.data.from_chain))',
  'data.set("fromChainId", normalizeEventValue(event.data.from_chain))',
  'data.set("toChain", normalizeEventValue(event.data.to_chain))',
  'data.set("tokenAmount", normalizeEventValue(event.data.bridge_amount))',
  'data.set("minAmountOut", normalizeEventValue(event.data.min_amount_out))',
  'data.set("swapTokenOutMinAmountOut", normalizeEventValue(event.data.min_amount_out))',
  'data.set("amountOut", normalizeEventValue(event.data.source_amount))',
  'data.set("bridgeAmount", normalizeEventValue(event.data.bridge_amount))',
  'data.set("amount", normalizeEventValue(event.data.amount))',
  'data.set("amountOut", normalizeEventValue(event.data.amount_out))',
  'data.set("signedMinAmountOut", normalizeEventValue(event.data.signed_min_amount_out))',
  'data.set("effectiveMinAmountOut", normalizeEventValue(event.data.effective_min_amount_out))',
].forEach((expected) => {
  assert(handler.includes(expected), `missing saved field shape: ${expected}`);
});

assert(!handler.includes('data.set("sourceAmount"'));
