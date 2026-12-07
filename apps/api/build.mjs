import { build } from "esbuild";

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  outfile: "dist/index.js",
  plugins: [
    {
      name: "external-runtime",
      setup(bundle) {
        bundle.onResolve({ filter: /^(firebase-admin|express|cors|dotenv)(\/.*)?$/ }, (args) => ({
          path: args.path,
          external: true,
        }));
      },
    },
  ],
});
