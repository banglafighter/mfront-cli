import {execSync} from "node:child_process"

export function runScript(command: string, cwd: string): void {
    // Scripts are explicit shell commands from a trusted local manifest.
    execSync(command, {cwd, stdio: "inherit"})
}
