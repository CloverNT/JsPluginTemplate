import antfu from "@antfu/eslint-config";

export default antfu({
    formatters: {
        markdown: "prettier",
    },

    stylistic: {
        // 4 空格、双引号、保留分号、else/catch 独立换行
        indent: 4,
        quotes: "double",
        semi: true,
        braceStyle: "stroustrup",
    },

    typescript: {
        tsconfigPath: "tsconfig.json",
    },

    ignores: [
        "dist/",
        "node_modules/",
        "pnpm-lock.yaml",
    ],
}, {
    files: ["test/**/*.cjs"],
    rules: {
        // 测试是 CommonJS，require 是唯一加载方式
        "ts/no-require-imports": "off",
        "ts/no-var-requires": "off",
    },
});
