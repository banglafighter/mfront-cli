# mfront-cli

Keep reviews read-only unless the user explicitly asks for edits. Do not run real setup scripts, install packages, publish, or change Git repositories without authorization.

Use Node 24 ESM and TypeScript. Keep function parameters and conditions on one line and use braces for control statements. Preserve the mfcli command and mfsm.yml default. Tests must use inert fixtures and avoid network requests. Keep dry-run free of writes and subprocesses.

## Using mfcli

Read [README.md](README.md) for installation, examples and troubleshooting.
The npm package is `mfront-cli`. The installed command is `mfcli`. Use
`mfcli --help` and `mfcli <command> --help` to discover available commands.

- For local development, work from `mfront-dependency/mfront-cli`. Use
  `node src/index.ts --help` and `node src/index.ts setup --help`.
  The workspace root's start script belongs to Bismillah.
- If dependencies are missing, explain that the workspace needs the sibling
  `mfront-config` checkout and its catalog. With installation authorization,
  run `pnpm install` from the workspace root. A global installation is optional
  and requires explicit authorization. Follow the README's tarball steps.
- For a read-only smoke test from the CLI directory, run
  `node src/index.ts setup --config examples/mfsm.yml --dry-run`.
- For a target project, confirm its directory and inspect the selected trusted
  manifest first. From that project, preview with `mfcli setup --dry-run` or
  `mfcli setup --config <file> --dry-run`. The manifest's directory determines
  all working directories. Never assume the example is the user's target.
- For an environment, preview with `mfcli setup -e srv --dry-run` to select
  `mfsm-srv.yml` in the current directory. Use the requested environment
  consistently. Do not combine `-e` with `--config` or silently fall back
  to the default manifest if the environment file is missing.
- Describe planned scripts, working directories and Git operations before
  applying changes. A preview request authorizes no real setup. Run
  `mfcli setup` without the preview flag only when the user authorizes the
  actual operations for that target. Report failures and any partial changes.
- For verification without build output, run `pnpm typecheck`, `pnpm test`
  and `pnpm exec tsc -p tsconfig.build.json --noEmit` in the CLI directory.
  Packaging runs a build and writes files. Do not publish for a local test.
