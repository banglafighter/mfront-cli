import type { Command } from "commander"
import { createAppCommand } from "./create/command.ts"
import { createSetupCommand } from "./setup/command.ts"

export const commands: ReadonlyArray<() => Command> = [
    createAppCommand,
    createSetupCommand
]
