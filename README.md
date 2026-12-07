# CloverNT JavaScript 插件模板

CloverNT 插件骨架，从 `AntiRecall` 抽出通用部分。pnpm + TypeScript + Vite 8 + @antfu/eslint-config 10，只支持 Clover，不兼容 liteloader。

## 复制

```bash
cp -r CloverNT-Javascript-Plugin-Template MyPlugin && cd MyPlugin
rm -rf .git node_modules pnpm-lock.yaml dist
```

改这几处：

- `clover.json` 的 `name`（必须等于插件目录名）和 `description`
- `package.json` 的 `name` / `description`
- `src/shared/channels.ts` 的 `PLUGIN_ID`（必须与 `clover.json` 的 `name` 一致）
- `src/renderer/index.ts` 的防重入标记 `window.__myPluginLoaded` 和设置页 `id`

```bash
export PATH="$HOME/.local/share/pnpm/bin:$PATH"
pnpm install
pnpm build
```

## 命令

| 命令               | 作用                                                                 |
| ------------------ | -------------------------------------------------------------------- |
| `pnpm build`       | 产出 `dist/entries/main.cjs` 和 `dist/entries/renderer.js`           |
| `pnpm typecheck`   | `tsc --noEmit`                                                       |
| `pnpm lint`        | `eslint .`，4 空格 / 双引号 / 分号 / stroustrup                      |
| `pnpm test`        | 先 build，再 `node --test`，require 构建后的 `dist/entries/main.cjs` |
| `pnpm plugin:pack` | build 后生成 `dist/<name>-<version>.zip`                             |

不要用 `pnpm pack`：那是 pnpm 内置的打 npm tarball 命令，会覆盖同名脚本。

## 产物与 zip

```
dist/
  entries/
    main.cjs       主进程入口，CJS
    renderer.js    设置页入口，IIFE
  MyPlugin-0.1.0.zip
```

zip 结构固定：

```
MyPlugin-0.1.0.zip
  clover.json
  entries/
    main.cjs
    renderer.js
```

只打包 `clover.json` 与 manifest 声明的 `entry` / `rendererEntry`，sourcemap 不进包。解压到插件目录即可用。

## 构建配置

`vite.config.main.ts` 和 `vite.config.renderer.ts` 都直接读仓库根的 `clover.json`：

- `entry` 的目录决定 `dist` 下的输出目录，文件名决定产物名
- `rendererEntry` 同理；IIFE 的全局名取 `name`，非法字符会被剥掉
- 改清单即可改产物路径，不用同步改 Vite 配置

主进程产物是 CJS：CloverCore 用 `require` 加载 `entry`。rendererEntry 是注入信任顶层 frame 的 IIFE，不是模块。

`package.json` 可以写 `"type": "module"`：`.cjs` 扩展名始终按 CommonJS 解析，宿主 `require` 不受影响；配置和源码仍按 ESM 写。

## 目录

```
clover.json          插件清单
src/shared/          IPC 名称与类型，主进程 / renderer 共用
src/main/core.ts     核心逻辑，不依赖 electron 包，可单测
src/main/index.ts    onLoad / onUnload 适配层，接收 CloverContext
src/renderer/        设置页
test/                node --test，require 构建产物
scripts/pack.mjs     打 zip
.vscode/settings.json      保存时 eslint --fix，指定 eslint.config.ts
.vscode/extensions.json    推荐扩展
```

## 编辑器

`.vscode/settings.json` 把 ESLint 设为默认格式化器，保存时 `source.fixAll.eslint`，并固定 `overrideConfigFile` 为 `eslint.config.ts`。

推荐扩展写在 `.vscode/extensions.json`（VSCode 只从这个文件读取推荐，settings.json 里没有对应字段）：

- `dbaeumer.vscode-eslint`
- `EditorConfig.EditorConfig`，配合仓库根的 `.editorconfig`

## 数据目录

`onLoad` 里的 `dataDir` 是 `<pluginsDir>/<name>/data`。插件重载不清数据；需要迁移旧目录时在 `onLoad` 里做一次性 rename，参考 AntiRecall 的 `migrateDataDir`。

## 已验证 / 未验证

已验证：`pnpm lint` 0 error / 0 warning、`pnpm typecheck`、`pnpm test` 2/2、`pnpm plugin:pack` 生成的 zip 只含 `clover.json` 与 `entries/`、在 `"type": "module"` 的目录下 `require` 产物正常。

未验证：真实 CloverNT 中加载插件与渲染设置页。入口模块由 `CloverCore/framework` 的 native binding 解析，无宿主环境无法复验；装进插件目录后在设置页重载并打开一次插件设置确认。
