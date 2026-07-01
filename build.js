import { build } from "esbuild";
import esbuildPluginTsconfigPaths from "esbuild-plugin-tsconfig-paths";

await build({
  entryPoints: ["api/boot.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  outdir: "dist",
  banner: {
    js: "import { createRequire } from 'module';const require = createRequire(import.meta.url);",
  },
  plugins: [
    esbuildPluginTsconfigPaths(),
  ],
  logLevel: "info",
});
