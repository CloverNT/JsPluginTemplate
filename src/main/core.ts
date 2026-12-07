import type { Note, PluginState } from "../shared/channels";
import fs from "node:fs";
import path from "node:path";
import { API, EVENTS } from "../shared/channels";

// SDK 的 electron 类型依赖未安装的 electron 包，这里只声明用到的结构
export interface WebContentsLike {
    send: (channel: string, ...args: unknown[]) => unknown;
    [key: string]: any;
}

export interface ElectronLike {
    webContents: {
        getAllWebContents: () => WebContentsLike[];
    };
}

export interface IpcMainLike {
    handle: (channel: string, listener: (...args: any[]) => unknown) => unknown;
}

export interface CoreOptions {
    electron: ElectronLike;
    ipcMain: IpcMainLike;
    dataDir: string;
    logger?: Note;
}

export interface PluginCore {
    install: () => void;
    uninstall: () => void;
    getState: () => PluginState;
    bump: () => PluginState;
}

interface Persisted {
    counter: number;
}

export function createCore(options: CoreOptions): PluginCore {
    const { electron, ipcMain, dataDir } = options;
    const note: Note = options.logger ?? (() => {});
    const stateFile = path.join(dataDir, "state.json");

    let state: PluginState = { counter: 0, updatedAt: 0 };
    let installed = false;

    function persist(): void {
        fs.mkdirSync(dataDir, { recursive: true });
        const data: Persisted = { counter: state.counter };
        fs.writeFileSync(stateFile, JSON.stringify(data, null, 2), "utf8");
    }

    function broadcast(): void {
        for (const contents of electron.webContents.getAllWebContents()) {
            try {
                contents.send(EVENTS.stateChanged, state);
            }
            catch {
                // 窗口已销毁
            }
        }
    }

    function bump(): PluginState {
        state = {
            counter: state.counter + 1,
            updatedAt: Date.now(),
        };
        try {
            persist();
        }
        catch (error) {
            note("warn", `写入状态失败：${error instanceof Error
                ? error.message
                : String(error)}`);
        }
        broadcast();
        return state;
    }

    function load(): void {
        try {
            const raw = JSON.parse(fs.readFileSync(stateFile, "utf8")) as unknown;
            if (typeof raw === "object" && raw !== null && typeof (raw as Persisted).counter === "number") {
                state = { counter: (raw as Persisted).counter, updatedAt: 0 };
            }
        }
        catch {
            // 首次加载没有状态文件
        }
    }

    function install(): void {
        if (installed) {
            return;
        }
        installed = true;
        load();
        ipcMain.handle(API.getState, async () => {
            return state;
        });
        ipcMain.handle(API.bump, async () => {
            return bump();
        });
        note("info", "核心已安装");
    }

    function uninstall(): void {
        installed = false;
        note("info", "核心已卸载");
    }

    return {
        install,
        uninstall,
        getState: () => state,
        bump,
    };
}
