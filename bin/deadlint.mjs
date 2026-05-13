#!/usr/bin/env node
// Thin shim so `deadlint <path>` works once installed.
// Uses tsx to load TS sources directly — no build step.
//
// We resolve tsx via Node's module resolution rather than guessing a path,
// because npm/pnpm/yarn place tsx in different locations depending on
// hoisting strategy and whether this is a local install (pkg/node_modules/.bin)
// or a top-level install (root/node_modules/.bin).
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const cli = resolve(here, "..", "src", "cli.ts");

// Resolve tsx's `cli.mjs` entry through Node's resolver. This works
// regardless of whether tsx is hoisted to the top-level node_modules or
// nested inside the deadlint package.
const require = createRequire(import.meta.url);
let tsxCli;
try {
  tsxCli = require.resolve("tsx/cli");
} catch {
  console.error(
    "deadlint: failed to locate the `tsx` runtime.\n" +
      "This usually means a broken install — try `npm i -g deadlint` again,\n" +
      "or file an issue at https://github.com/acoyfellow/deadlint/issues",
  );
  process.exit(2);
}

const child = spawn(process.execPath, [tsxCli, cli, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
});
child.on("exit", (code) => process.exit(code ?? 1));
