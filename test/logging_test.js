const assert = require("assert");

const { formatLogTimestamp, installTimestampedConsole } = require("../app/utils/logging");

function createConsoleSink() {
  const calls = {
    log: [],
    info: [],
    warn: [],
    error: [],
  };

  return {
    calls,
    console: {
      log: (...args) => calls.log.push(args),
      info: (...args) => calls.info.push(args),
      warn: (...args) => calls.warn.push(args),
      error: (...args) => calls.error.push(args),
    },
  };
}

function testFormatsTimestampWithDateMillisecondsAndTimezone() {
  const timestamp = formatLogTimestamp(new Date("2026-08-09T12:14:33.123Z"));

  assert.match(timestamp, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3} [+-]\d{4}$/);
}

function testPrefixesConsoleMethods() {
  const { calls, console } = createConsoleSink();
  installTimestampedConsole(() => new Date("2026-08-09T12:14:33.123Z"), console);

  console.log("mcs", "begin");
  console.info("info");
  console.warn("warned");
  console.error("failed");

  assert.match(calls.log[0][0], /^\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3} [+-]\d{4}\]$/);
  assert.deepStrictEqual(calls.log[0].slice(1), ["mcs", "begin"]);
  assert.match(calls.info[0][0], /^\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3} [+-]\d{4}\]$/);
  assert.deepStrictEqual(calls.info[0].slice(1), ["info"]);
  assert.match(calls.warn[0][0], /^\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3} [+-]\d{4}\]$/);
  assert.deepStrictEqual(calls.warn[0].slice(1), ["warned"]);
  assert.match(calls.error[0][0], /^\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3} [+-]\d{4}\]$/);
  assert.deepStrictEqual(calls.error[0].slice(1), ["failed"]);
}

function testInstallIsIdempotent() {
  const { calls, console } = createConsoleSink();
  installTimestampedConsole(() => new Date("2026-08-09T12:14:33.123Z"), console);
  installTimestampedConsole(() => new Date("2026-08-09T12:14:33.123Z"), console);

  console.log("once");

  assert.strictEqual(calls.log[0].length, 2);
  assert.strictEqual(calls.log[0][1], "once");
}

function run() {
  testFormatsTimestampWithDateMillisecondsAndTimezone();
  testPrefixesConsoleMethods();
  testInstallIsIdempotent();
}

run();
