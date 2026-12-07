"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

const { createCore, API, EVENTS } = require("../dist/entries/main.cjs");

function makeCore() {
    const sent = [];
    const handled = new Map();
    const electron = {
        webContents: {
            getAllWebContents: () => [
                {
                    send: (...args) => sent.push(args),
                },
            ],
        },
    };
    const ipcMain = {
        handle(channel, listener) {
            handled.set(channel, listener);
        },
    };
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "clover-template-"));
    return {
        core: createCore({ electron, ipcMain, dataDir }),
        sent,
        handled,
        dataDir,
    };
}

test("install 注册 IPC", () => {
    const { core, handled } = makeCore();
    core.install();
    assert.ok(handled.has(API.getState));
    assert.ok(handled.has(API.bump));
    core.uninstall();
});

test("bump 递增、落盘并广播", () => {
    const { core, sent, dataDir } = makeCore();
    core.install();
    core.bump();
    const state = core.bump();
    assert.equal(state.counter, 2);
    assert.equal(sent.filter(([channel]) => channel === EVENTS.stateChanged).length, 2);
    const saved = JSON.parse(fs.readFileSync(path.join(dataDir, "state.json"), "utf8"));
    assert.equal(saved.counter, 2);
    core.uninstall();
});
