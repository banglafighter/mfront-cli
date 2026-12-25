import type { Command } from "commander"
import { createSetupCommand } from "./setup/command.ts"

export const commands: ReadonlyArray<() => Command> = [
    createSetupCommand
]
