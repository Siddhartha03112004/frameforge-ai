import { spawn } from "node:child_process";
const children = [
  ["server", "node_modules/tsx/dist/cli.mjs", "watch", "src/server.ts"],
  ["client", "node_modules/vite/bin/vite.js", "--strictPort"],
].map(([cwd, ...args]) =>
  spawn(process.execPath, args, { cwd, stdio: "inherit" }),
);
for (const child of children)
  child.on("exit", (code) => {
    for (const other of children) if (other !== child) other.kill();
    process.exitCode = code ?? 1;
  });
