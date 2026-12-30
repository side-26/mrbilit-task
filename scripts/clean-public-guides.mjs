import { realpath, readdir, unlink } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
const output = fileURLToPath(new URL("../dist", import.meta.url));
if ((await realpath(output)) !== resolve("dist"))
  throw Error("Unexpected build path");
for (const entry of await readdir(output, {
  recursive: true,
  withFileTypes: true,
})) {
  if (entry.isFile() && entry.name === "AGENTS.md")
    await unlink(join(entry.parentPath, entry.name));
}
