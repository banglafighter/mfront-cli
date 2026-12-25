import { Command } from "commander"

export function createSetupCommand(): Command {
    return new Command("setup")
        .description("Set up local modules and Git dependencies from a trusted mfsm.yml manifest")
        .option("-c, --config <file>", "Project manifest", "mfsm.yml")
        .option("--dry-run", "Show the plan without writing files or starting subprocesses")
        .action(async options => {
            const { setupProject } = await import("./execute.ts")
            setupProject(options)
        })
}
