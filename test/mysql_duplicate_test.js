const assert = require("assert");

const mysqlStorage = require("../app/storages/mysql/mysql");

function createMosLog(txHash) {
  return {
    ChainId: "solana-devnet",
    EventId: "cross-out",
    ProjectId: 0,
    TxHash: txHash,
    ContractAddres: "mosv35NjuYkM8iMdihM96cG2ZziU2RJYZfSaGuV8uF6",
    Topic: "CrossOut",
    BlockNumber: 1,
    BlockHash: "block-hash",
    TxIndex: 0,
    LogIndex: 0,
    LogData: "{}",
    TxTimestamp: 0,
  };
}

async function testDuplicateMosInsertIsIgnored() {
  const duplicateError = new Error("Duplicate entry 'tx-hash' for key 'mos.tx_hash_unique'");
  duplicateError.code = "ER_DUP_ENTRY";
  duplicateError.errno = 1062;

  let released = false;
  mysqlStorage.pool = {
    getConnection(callback) {
      callback(null, {
        query(_sql, _params, callback) {
          callback(duplicateError);
        },
        release() {
          released = true;
        },
      });
    },
  };

  let callbackError = undefined;
  let callbackId = undefined;
  const result = await mysqlStorage.insertMos(createMosLog("tx-hash"), (error, id) => {
    callbackError = error;
    callbackId = id;
  });

  assert.strictEqual(result, 0);
  assert.strictEqual(callbackError, null);
  assert.strictEqual(callbackId, 0);
  assert.strictEqual(released, true);
}

async function run() {
  await testDuplicateMosInsertIsIgnored();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
