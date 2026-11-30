// Checks the files copied from the Fishjam design system (github.com/fishjam-cloud/design-system) into this repository: every file listed in
// fishjam-design-system.json exists, is unchanged since `pnpm sync` wrote it, and is of the version fishjam-design-system.json names.
//
//   node scripts/fishjam-design-system-check.mjs          (run it in CI)
//
// A failure means a copied file was edited by hand. Change the design system in github.com/fishjam-cloud/design-system
// instead and run `pnpm sync <path to this repository>` there. This script is copied by that command too: no
// dependencies, Node 18 or newer.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const CONFIG = "fishjam-design-system.json";

export const sha256 = (text) =>
  crypto.createHash("sha256").update(text).digest("hex");

/** Every file fishjam-design-system.json asks for, as { path (from the repo root), kind, ... }. */
export function listFiles(config) {
  const files = [];
  for (const app of config.apps ?? []) {
    for (const css of app.css ?? []) {
      files.push({
        kind: "css",
        path: path.join(app.dir, css.path),
        parts: css.parts,
        app,
      });
      // The fonts part loads DM Sans from a file next to the CSS; its licence goes with it.
      if (css.parts.some((part) => part.split("@")[0] === "fonts"))
        for (const asset of ["dm-sans.woff2", "OFL.txt"])
          files.push({
            kind: "asset",
            path: path.join(app.dir, path.dirname(css.path), "fonts", asset),
            app,
          });
    }
    const components = app.components;
    for (const item of components?.items ?? []) {
      const name = typeof item === "string" ? item : item.name;
      const file = (typeof item === "object" && item.file) || `${name}.tsx`;
      files.push({
        kind: "component",
        path: path.join(app.dir, components.dir, file),
        name,
        app,
      });
    }
  }
  return files;
}

/** Splits a copied file into its header fields and the body the hash covers. */
export function parse(text) {
  const match = text.match(
    /^[\s\S]*?fishjam-design-system (\S+)[\s\S]*?sha256:([0-9a-f]{64})[^\n]*\n/,
  );
  if (!match) return null;
  return {
    version: match[1],
    hash: match[2],
    body: text.slice(match[0].length),
  };
}

function main(root) {
  const configPath = path.join(root, CONFIG);
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const problems = [];
  const files = listFiles(config);
  for (const file of files) {
    const full = path.join(root, file.path);
    if (!fs.existsSync(full)) {
      problems.push(`${file.path}: missing`);
      continue;
    }
    if (file.kind === "asset") continue;
    const copied = parse(fs.readFileSync(full, "utf8"));
    if (!copied)
      problems.push(`${file.path}: has no fishjam-design-system header`);
    else if (copied.version !== config.version)
      problems.push(
        `${file.path}: version ${copied.version}, ${CONFIG} says ${config.version}`,
      );
    else if (sha256(copied.body) !== copied.hash)
      problems.push(`${file.path}: edited by hand`);
  }
  if (problems.length) {
    console.error(
      `fishjam-design-system: ${problems.length} problem(s) with the files copied from the design system:\n` +
        problems.map((line) => `  ${line}`).join("\n") +
        "\nChange the design system in github.com/fishjam-cloud/design-system and run `pnpm sync <this repository>` there.",
    );
    process.exitCode = 1;
  } else
    console.log(
      `fishjam-design-system ${config.version}: ${files.length} files as synced.`,
    );
}

// Run when called as a script (sync.mjs imports it instead). Real paths: through a symlinked folder (macOS /var,
// a linked checkout) the two spellings differ, and a check that silently skips itself would pass everything.
const calledAsScript =
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fs.realpathSync(import.meta.filename);
if (calledAsScript) main(path.resolve(import.meta.dirname, ".."));
