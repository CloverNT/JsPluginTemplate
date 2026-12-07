/**
 * 把 dist 里 manifest 声明的入口打成插件 zip。
 *
 * 结构固定：
 *   <name>-<version>.zip
 *     clover.json
 *     entries/...
 *
 * 只打包 clover.json 和 entry / rendererEntry，sourcemap 等一律不进包。
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "clover.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const distDir = path.join(root, "dist");

const entries = [manifest.entry, manifest.rendererEntry].filter(Boolean);
const missing = entries.filter(entry => !fs.existsSync(path.join(distDir, entry)));
if (missing.length > 0) {
    console.error(`缺少构建产物：${missing.join(", ")}`);
    process.exit(1);
}

const stage = fs.mkdtempSync(path.join(os.tmpdir(), "clover-pack-"));
try {
    fs.copyFileSync(manifestPath, path.join(stage, "clover.json"));

    for (const entry of entries) {
        const target = path.join(stage, entry);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(path.join(distDir, entry), target);
    }

    const zipPath = path.join(distDir, `${manifest.name}-${manifest.version}.zip`);
    fs.rmSync(zipPath, { force: true });
    execFileSync("zip", ["-r", "-q", zipPath, "."], { cwd: stage });
    console.log(`已生成 ${zipPath}`);
}
finally {
    fs.rmSync(stage, { recursive: true, force: true });
}
