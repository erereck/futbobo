import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

function run(command, args, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env: { ...process.env, ...extraEnv },
    shell: process.platform === "win32",
    stdio: "inherit",
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run("npm", ["run", "build"], { CAPACITOR_BUILD: "true" });
// O teste do FUTBOBO 90 só existe no site: no APK seria peso sem nenhuma porta de entrada.
rmSync("out/futbobo90", { recursive: true, force: true });
run("npx", ["cap", "sync", "android"]);
