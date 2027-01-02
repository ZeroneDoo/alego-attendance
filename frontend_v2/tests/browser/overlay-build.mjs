// Bundle the isolated fixture with the project's installed Next.js and Tailwind tools.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Scanner } from "@tailwindcss/oxide";
import { compile } from "@tailwindcss/node";

const require = createRequire(import.meta.url);
const { webpack } = require("next/dist/compiled/webpack/webpack");

export async function buildFixture(out) {
  const root = process.cwd();
  const loader = join(out, "loader.cjs");
  writeFileSync(loader, `
    const ts = require(${JSON.stringify(require.resolve("typescript"))});
    module.exports = source => ts.transpile(source, {
      jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext
    });
  `);
  await new Promise((resolve, reject) => webpack({
    mode: "production", devtool: false,
    entry: join(import.meta.dirname, "overlay-fixture.tsx"),
    output: { path: out, filename: "qa.js" },
    optimization: { minimize: false },
    resolve: { extensions: [".tsx", ".ts", ".js", ".mjs"], alias: { "@": root } },
    module: { rules: [{ test: /\.tsx?$/, loader }] },
  }, (err, stats) => {
    if (err) return reject(err);
    if (stats.hasErrors()) return reject(new Error(stats.toString({ all:false, errors:true })));
    if (stats.hasWarnings()) console.warn(stats.toString({ all:false, warnings:true }));
    resolve();
  }));
  const sources = ["components", "features", "app"].map(dir => ({
    base: join(root, dir), pattern: "**/*.{ts,tsx}", negated: false
  }));
  const compiler = await compile(readFileSync("app/globals.css", "utf8"), { base: root, onDependency() {} });
  writeFileSync(join(out, "qa.css"), compiler.build(new Scanner({ sources }).scan()));
  writeFileSync(join(out, "index.html"), `<!doctype html><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="qa.css"><div id="root"></div><script>window.process={env:{NODE_ENV:"production"}}</script><script src="qa.js"></script>`);
}
