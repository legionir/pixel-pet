// Copies the engine bundle + docs into dist/ so GitHub Pages serves them next to the demo.
import { cpSync, mkdirSync } from "node:fs";
mkdirSync("dist/lib", { recursive: true });
cpSync("lib", "dist/lib", { recursive: true });
cpSync("docs", "dist/docs", { recursive: true });
cpSync("examples", "dist/examples", { recursive: true });
