import * as fs from "fs/promises";
import * as path from "path";

export function getLocalCursorPath(address: string, baseDir: string = process.cwd()): string {
  return path.join(baseDir, `${address}.local`);
}

export async function readLocalCursor(address: string, fallback: string, baseDir?: string): Promise<string> {
  try {
    const cursor = await fs.readFile(getLocalCursorPath(address, baseDir), "utf8");
    return cursor.trim() || fallback;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return fallback;
    }
    throw error;
  }
}

export async function writeLocalCursor(address: string, cursor: string, baseDir?: string): Promise<void> {
  if (!cursor) {
    return;
  }
  const cursorPath = getLocalCursorPath(address, baseDir);
  await fs.mkdir(path.dirname(cursorPath), { recursive: true });
  await fs.writeFile(cursorPath, `${cursor}\n`, "utf8");
}
