import antfu from "@antfu/eslint-config";

export default antfu(
    {
        formatters: {
            markdown: "prettier",
        },

        stylistic: {
            indent: 4,
            quotes: "double",
            semi: true,
            braceStyle: "stroustrup",
        },

        typescript: {
            tsconfigPath: "tsconfig.json",
        },

        yaml: {
            overrides: {
                "yaml/indent": 2,
            },
        },
    },
    {
        files: ["test/**/*.ts"],
        rules: {
        // Tests use node:test directly, so no test-runner dependency is needed.
            "test/no-import-node-test": "off",
            // node:test registers cases through the returned promise; awaiting is not required.
            "ts/no-floating-promises": "off",
        },
    },
);
