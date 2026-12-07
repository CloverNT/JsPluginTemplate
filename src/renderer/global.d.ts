interface CloverntRendererUi {
    registerSettingsPage: (page: {
        id: string;
        title: string;
        plugin?: string;
        description?: string;
        render: (container: HTMLElement) => unknown;
    }) => unknown;
}

interface CloverntRenderer {
    ui?: CloverntRendererUi;
    invoke: (channel: string, ...args: unknown[]) => Promise<unknown>;
    send: (channel: string, ...args: unknown[]) => void;
    on: (channel: string, listener: (...args: any[]) => void) => unknown;
}

interface Window {
    clovernt: CloverntRenderer;
    __myPluginLoaded?: boolean;
}
