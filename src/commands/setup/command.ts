import { Command, InvalidArgumentError, Option } from "commander"

function environmentName(value: string): string {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value)) {
        throw new InvalidArgumentError("Use letters, numbers, hyphens or underscores, starting with a letter or number.")
    }
    return value
}

export function createSetupCommand(): Command {
    return new Command("setup")
        .description("Set up local modules and Git dependencies from a trusted mfsm.yml manifest")
        .option("-c, --config <file>", "Project manifest", "mfsm.yml")
        .addOption(new Option("-e, --environment <name>", "Use mfsm-<name>.yml in the current directory")
            .argParser(environmentName)
            .conflicts("config"))
        .option("--dry-run", "Show the plan without writing files or starting subprocesses")
        .action(async options => {
            const { setupProject } = await import("./execute.ts")
            const config = options.environment ? "mfsm-" + options.environment + ".yml" : options.config
            setupProject({ config, dryRun: options.dryRun })
        })
}
