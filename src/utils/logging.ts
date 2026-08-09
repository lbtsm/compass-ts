type ConsoleMethodName = "log" | "info" | "warn" | "error";
type TimestampedConsole = Pick<Console, ConsoleMethodName> & {
  __compassTimestampedConsoleInstalled?: boolean;
};

export function formatLogTimestamp(date: Date = new Date()): string {
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absoluteOffsetMinutes = Math.abs(offsetMinutes);
  const offsetHours = Math.floor(absoluteOffsetMinutes / 60);
  const offsetRemainderMinutes = absoluteOffsetMinutes % 60;

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`,
    `${sign}${pad(offsetHours)}${pad(offsetRemainderMinutes)}`,
  ].join(" ");
}

export function installTimestampedConsole(
  now: () => Date = () => new Date(),
  target: TimestampedConsole = console,
): void {
  if (target.__compassTimestampedConsoleInstalled) {
    return;
  }

  wrapConsoleMethod(target, "log", now);
  wrapConsoleMethod(target, "info", now);
  wrapConsoleMethod(target, "warn", now);
  wrapConsoleMethod(target, "error", now);
  target.__compassTimestampedConsoleInstalled = true;
}

function wrapConsoleMethod(
  target: TimestampedConsole,
  method: ConsoleMethodName,
  now: () => Date,
): void {
  const original = target[method].bind(target);
  target[method] = (...args: unknown[]) => {
    original(`[${formatLogTimestamp(now())}]`, ...args);
  };
}

function pad(value: number, length: number = 2): string {
  return value.toString().padStart(length, "0");
}
