import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "artifacts", "engine-sdk");
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
const npm = process.env.npm_execpath;
if (!npm) throw Error("Use npm run pack:sdk");
await mkdir(output, { recursive: true });
const staging = await mkdtemp(join(output, ".stage-"));
try {
  for (const name of ["engine-web", "render-gaussian"]) {
    const source = join(root, "packages", name);
    const target = join(staging, name);
    const manifest = JSON.parse(await readFile(join(source, "package.json"), "utf8"));
    const entries = Object.entries(manifest.exports);
    await mkdir(target);
    execFileSync(process.execPath, [tsc, "--target", "ES2022", "--module", "NodeNext",
      "--strict", "--skipLibCheck", "--declaration", "--rewriteRelativeImportExtensions",
      "--outDir", join(target, "dist"), ...entries.map(([, entry]) => join(source, entry.types)),
    ], { cwd: root, stdio: "inherit" });
    delete manifest.scripts;
    delete manifest.private;
    manifest.types = "./dist/index.d.ts";
    manifest.exports = Object.fromEntries(entries.map(([key, entry]) => {
      const base = "./dist/" + basename(entry.types, ".ts");
      return [key, { types: base + ".d.ts", import: base + ".js" }];
    }));
    manifest.exports["./package.json"] = "./package.json";
    if (name === "engine-web") {
      await cp(join(root, "target/wasm32-unknown-unknown/release/engine_flight_web.wasm"),
        join(target, "engine-flight.wasm"));
      manifest.exports["./flight.wasm"] = "./engine-flight.wasm";
    }
    await writeFile(join(target, "package.json"), JSON.stringify(manifest, null, 2) + "\n");
    for (const file of ["LICENSE", "NOTICE", "licenses"])
      await cp(join(root, file), join(target, file), { recursive: true });
    await cp(join(source, "README.md"), join(target, "README.md"));
    execFileSync(process.execPath, [npm, "pack", "--pack-destination", output, "--ignore-scripts"],
      { cwd: target, stdio: "inherit" });
  }
} finally {
  await rm(staging, { recursive: true, force: true });
}
