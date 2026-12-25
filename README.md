# MFront CLI (mfcli)

Command-line tools for MFront development and automation.

Run `mfcli --help` to list available commands. Use `mfcli <command> --help` for command-specific options.

## Project setup

Use `mfcli setup --dry-run` to preview a trusted project's `mfsm.yml`. Use
`mfcli setup --config path/to/mfsm.yml` to apply it. Paths are relative to the
manifest directory. Setup can run shell commands and clone or update repositories.
Review the manifest before applying it.

## Adding commands

Create a command factory in `src/commands/<name>/command.ts` and register it in
`src/commands/index.ts`. Return a fresh Commander command with its own options,
help and subcommands. Load the implementation from the action so unrelated
commands can run without reading setup configuration.

Add tests under `test/` and run `pnpm test` and `pnpm typecheck`.
