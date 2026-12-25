import { Command } from "commander"
import { commands } from "./commands/index.ts"

export function createCLI(): Command {
    const program = new Command()
        .name("mfcli")
        .description("Command-line tools for MFront development and automation")

    for (const createCommand of commands) {
        program.addCommand(createCommand())
    }
    return program
}
