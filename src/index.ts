#!/usr/bin/env node
import { createCLI } from "./cli.ts"

const program = createCLI()
try {
    await program.parseAsync()
} catch (error) {
    program.error(error instanceof Error ? error.message : String(error))
}
