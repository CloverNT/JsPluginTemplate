export const PLUGIN_ID = "MyPlugin";

export const EVENTS = {
    stateChanged: `${PLUGIN_ID}:state-changed`,
} as const;

export const API = {
    getState: `${PLUGIN_ID}:get-state`,
    bump: `${PLUGIN_ID}:bump`,
} as const;

export interface PluginState {
    counter: number;
    updatedAt: number;
}

export type LogLevel = "info" | "warn" | "error";

export type Note = (level: LogLevel, message: string) => void;
