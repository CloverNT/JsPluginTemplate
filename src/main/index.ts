import type { CloverContext, CloverLogger } from "@clovernt/sdk";
import type { Note } from "../shared/channels";
import type { ElectronLike, IpcMainLike, PluginCore } from "./core";
import path from "node:path";
import { PLUGIN_ID } from "../shared/channels";
import { createCore } from "./core";

let current: PluginCore | null = null;

function createNote(logger: CloverLogger | undefined): Note {
    return (level, message) => {
        const target = logger?.[level] as unknown;
        if (typeof target !== "function") {
            return;
        }
        try {
            target.call(logger, message);
        }
        catch {
            // 日志失败不影响插件
        }
    };
}

export function onLoad(ctx: CloverContext): void {
    const note = createNote(ctx.logger);
    // sdk 的 electron 类型依赖未安装的 electron 包，这里转成局部结构类型
    const { electron, ipcMain } = ctx as unknown as { electron: ElectronLike; ipcMain: IpcMainLike };
    // 插件私有数据目录：随插件目录走，卸载不清
    const dataDir = path.join(ctx.pluginsDir, ctx.name, "data");

    current = createCore({
        electron,
        ipcMain,
        dataDir,
        logger: note,
    });
    current.install();
    note("info", `${PLUGIN_ID} 已加载，CloverNT ${ctx.version} / QQ ${ctx.qqVersion}`);
}

export function onUnload(): void {
    current?.uninstall();
    current = null;
}

export { API, EVENTS, PLUGIN_ID } from "../shared/channels";
export type { PluginState } from "../shared/channels";
export { createCore } from "./core";
export type { CoreOptions, PluginCore } from "./core";
