const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  getLocalCursorPath,
  readLocalCursor,
  writeLocalCursor,
} = require("../app/chain/sol/local_cursor");

async function run() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sol-local-cursor-"));
  const addr = "mosv35NjuYkM8iMdihM96cG2ZziU2RJYZfSaGuV8uF6";
  const fallback = "config-start-signature";
  const localCursor = "local-signature";

  assert.strictEqual(
    getLocalCursorPath(addr, tmpDir),
    path.join(tmpDir, `${addr}.local`),
  );

  assert.strictEqual(await readLocalCursor(addr, fallback, tmpDir), fallback);

  fs.writeFileSync(path.join(tmpDir, `${addr}.local`), `${localCursor}\n`);
  assert.strictEqual(await readLocalCursor(addr, fallback, tmpDir), localCursor);

  await writeLocalCursor(addr, "next-signature", tmpDir);
  assert.strictEqual(
    fs.readFileSync(path.join(tmpDir, `${addr}.local`), "utf8"),
    "next-signature\n",
  );
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
