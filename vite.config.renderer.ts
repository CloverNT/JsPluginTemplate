import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

interface Manifest {
    name: string;
    rendererEntry?: string;
}

/*
 * rendererEntry 作为 IIFE 注入信任的顶层 frame，不是模块。
 * 产物名同样读 clover.json。
 */
const root = fileURLToPath(new URL(".", import.meta.url));
const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "clover.json"), "utf8"),
) as Manifest;

const entry = manifest.rendererEntry ?? "entries/renderer.js";
const globalName = manifest.name.replace(/[^\w$]/gu, "") || "CloverPlugin";

export default defineConfig({
    define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
    },
    build: {
        lib: {
            entry: fileURLToPath(new URL("./src/renderer/index.ts", import.meta.url)),
            formats: ["iife"],
            name: globalName,
            fileName: () => path.basename(entry),
        },
        outDir: path.join("dist", path.dirname(entry)),
        emptyOutDir: false,
        target: "es2021",
        minify: false,
        sourcemap: true,
    },
});
