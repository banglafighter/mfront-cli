import { Command } from "commander"
import { createApp } from "./execute.ts"

export function createAppCommand(): Command {
    return new Command("create")
        .description("Create an MFront application from the starter template")
        .argument("<name>", "new project folder, for example my-app")
        .option("--skip-install", "create files without installing dependencies")
        .action((name, options) => {
            createApp(name, options)
        })
}
