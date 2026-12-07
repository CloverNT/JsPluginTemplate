import type { PluginState } from "../shared/channels";
import { API, PLUGIN_ID } from "../shared/channels";

// 同一页面可能重复注入 rendererEntry，用全局标记防重入
if (!window.__myPluginLoaded) {
    window.__myPluginLoaded = true;
    main(window.clovernt);
}

function main(api: CloverntRenderer): void {
    async function bump(): Promise<PluginState> {
        const state = await api.invoke(API.bump) as PluginState;
        return state;
    }

    async function renderSettings(container: HTMLElement): Promise<void> {
        const root = document.createElement("div");
        root.innerHTML = `
<style>
.my-settings{display:flex;flex-direction:column;gap:12px;padding:4px 2px;font-size:14px;color:var(--text_primary,#1f1f1f);}
.my-value{font-variant-numeric:tabular-nums;font-weight:600;}
.my-btn{padding:6px 12px;border-radius:6px;border:1px solid var(--border_standard,#c5c5c5);background:transparent;color:inherit;cursor:pointer;align-self:flex-start;}
.my-btn:hover{background:rgba(127,127,127,.12);}
</style>
<div class="my-settings">
    <div>计数：<span class="my-value">0</span></div>
    <button type="button" class="my-btn" id="my-bump">加一</button>
</div>`;
        container.appendChild(root);

        const value = root.querySelector<HTMLElement>(".my-value");
        const button = root.querySelector<HTMLButtonElement>("#my-bump");

        const show = (state: PluginState): void => {
            if (value) {
                value.textContent = String(state.counter);
            }
        };

        const load = async (): Promise<void> => {
            const state = await api.invoke(API.getState) as PluginState;
            show(state);
        };

        load().catch((error: unknown) => console.error(`[${PLUGIN_ID}] 读取状态失败`, error));

        button?.addEventListener("click", () => {
            bump().then(show).catch((error: unknown) => console.error(`[${PLUGIN_ID}] 操作失败`, error));
        });
    }

    if (api.ui && typeof api.ui.registerSettingsPage === "function") {
        api.ui.registerSettingsPage({
            id: "my-plugin",
            title: "我的插件",
            plugin: PLUGIN_ID,
            description: "模板设置页",
            render: renderSettings,
        });
    }
}
