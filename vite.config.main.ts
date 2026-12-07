import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

interface Manifest {
    name: string;
    entry: string;
}

/*
 * 入口路径与产物名统一读 clover.json，改清单即改构建。
 * CloverCore 用 require 加载主进程入口，所以格式固定为 CJS。
 */
const root = fileURLToPath(new URL(".", import.meta.url));
const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "clover.json"), "utf8"),
) as Manifest;

export default defineConfig({
    build: {
        lib: {
            entry: fileURLToPath(new URL("./src/main/index.ts", import.meta.url)),
            formats: ["cjs"],
            fileName: () => path.basename(manifest.entry),
        },
        outDir: path.join("dist", path.dirname(manifest.entry)),
        emptyOutDir: true,
        target: "node20",
        minify: false,
        sourcemap: true,
        rollupOptions: {
            external: [
                "electron",
                /^node:/,
            ],
        },
    },
});
