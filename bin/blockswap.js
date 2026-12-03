#!/usr/bin/env node
// blockswap CLI: wires the AI guide into a project. No dependencies.
import { existsSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const MARKER = "## Versions with blockswap";
const SNIPPET = `${MARKER}
When you change an existing UI block, keep the old one and add yours as a new version with \`<Variants>\` from "blockswap".
v1 = the code that existed before; add v2, v3… in order; never edit or renumber existing versions; one-line \`description\` per version.
Don't change \`initial\` on blocks you weren't asked to touch. Details: run \`npx blockswap guide\` or read node_modules/blockswap/AI-GUIDE.md
`;

const HELP = `blockswap ${pkg.version}: flip between versions of your React UI, live.

Usage
  blockswap init [--dry-run]   add the "Versions with blockswap" rules to CLAUDE.md or AGENTS.md in this folder
  blockswap guide              print AI-GUIDE.md (the rules an AI coding agent should follow)
  blockswap --version
  blockswap --help

The library itself is a React package: npm i blockswap, then wrap blocks in <Variants> and mount <Blockswap /> once.
https://github.com/Frataque/blockswap`;

const [cmd, ...flags] = process.argv.slice(2);

function init(dry) {
  const target = ["CLAUDE.md", "AGENTS.md"].map((f) => join(process.cwd(), f)).find(existsSync);
  const file = target ?? join(process.cwd(), "AGENTS.md");
  const name = file.split("/").pop();
  if (target && readFileSync(file, "utf8").includes(MARKER)) {
    console.log(`${name} already has the blockswap rules. Nothing to do.`);
    return;
  }
  if (dry) {
    console.log(`Would ${target ? "append to" : "create"} ${name}:\n\n${SNIPPET}`);
  } else if (target) {
    appendFileSync(file, `\n${SNIPPET}`);
    console.log(`Added the blockswap rules to ${name}.`);
  } else {
    writeFileSync(file, `${SNIPPET}`);
    console.log(`Created ${name} with the blockswap rules.`);
  }
  console.log(`\nNext, in your app:\n  import { Variants, Blockswap } from "blockswap";\n  // wrap blocks in <Variants>, and mount <Blockswap /> once in your root layout`);
}

switch (cmd) {
  case "init":
    init(flags.includes("--dry-run"));
    break;
  case "guide":
    process.stdout.write(readFileSync(join(root, "AI-GUIDE.md"), "utf8"));
    break;
  case "--version":
  case "-v":
    console.log(pkg.version);
    break;
  case undefined:
  case "--help":
  case "-h":
    console.log(HELP);
    break;
  default:
    console.error(`Unknown command: ${cmd}\n\n${HELP}`);
    process.exitCode = 1;
}
