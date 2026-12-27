import { readFileSync } from "node:fs"
import { Command } from "commander"
import { commands } from "./commands/index.ts"

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))

export function createCLI(): Command {
    const program = new Command()
        .name("mfcli")
        .version(version)
        .description("Command-line tools for MFront development and automation")

    for (const createCommand of commands) {
        program.addCommand(createCommand())
    }
    return program
}
