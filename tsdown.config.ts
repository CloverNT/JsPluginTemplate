import { defineConfig } from "@clovernt/tsdown";
import packageJson from "./package.json" with { type: "json" };

const { version } = packageJson;

export default defineConfig({
    name: "MyPlugin",
    version,
    author: "Nix24",
    outDir: "/path/to/CloverNT/plugins",
    description: "CloverNT JavaScript plugin template",
    remoteDebug: {
        token: "1145141919810crazythursdayvme50",
    },
});
