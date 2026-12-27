import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const stage = path.resolve(root, ".pages-build");
if (path.dirname(stage) !== root || path.basename(stage) !== ".pages-build") throw new Error("Invalid build directory");
const basePath = process.env.PAGES_BASE_PATH || "";
if (basePath && !/^\/[a-zA-Z0-9_-]+$/.test(basePath)) throw new Error("Invalid Pages base path");
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage);
const publicRoutes = new Set(["about", "astrology", "contact", "gallery", "recent-updates", "services", "vastu", "zodiac"]);
cpSync(path.join(root, "app"), path.join(stage, "app"), { recursive: true, filter(source) {
  const relative = path.relative(path.join(root, "app"), source);
  if (!relative) return true;
  const first = relative.split(path.sep)[0];
  return publicRoutes.has(first) || !relative.includes(path.sep) && /\.(tsx|css|png)$/.test(first);
} });
for (const entry of ["components", "data", "public", "lib", "types", "package.json", "package-lock.json", "tsconfig.json", "next-env.d.ts", "postcss.config.mjs"]) {
  cpSync(path.join(root, entry), path.join(stage, entry), { recursive: true });
}
cpSync(path.join(root, "scripts/pages-recent-updates.tsx.template"), path.join(stage, "app/recent-updates/page.tsx"));
symlinkSync(path.join(root, "node_modules"), path.join(stage, "node_modules"), "junction");
writeFileSync(path.join(stage, "next.config.mjs"), `export default { output: "export", trailingSlash: true, basePath: ${JSON.stringify(basePath)}, images: { unoptimized: true } };\n`);

// Next prefixes links automatically. Public asset URLs also need the project path.
function prefixAssets(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) prefixAssets(file);
    else if (/\.(tsx?|css)$/.test(entry.name) && entry.name !== "published-updates.ts" && basePath) {
      const original = readFileSync(file, "utf8");
      const updated = original.replace(/(["'])(\/[\w./-]+\.(?:webp|png|jpe?g|svg|mp4|webm))\1/g, (_, quote, asset) => `${quote}${basePath}${asset}${quote}`);
      if (updated !== original) writeFileSync(file, updated);
    }
  }
}
for (const directory of ["app", "components", "data"]) prefixAssets(path.join(stage, directory));
const result = spawnSync(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build", "--webpack"], {
  cwd: stage, stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_BASE_PATH: basePath },
});
process.exit(result.status ?? 1);
