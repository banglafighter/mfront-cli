# MFront CLI (mfcli)

Command-line tools for MFront development and automation.

Run `mfcli --help` to list available commands. Use `mfcli <command> --help` for command-specific options.

## Create an application

For now, use `mfcli create my-app --skip-install` to review the starter. The full installation below requires compatible `next` releases of `mfront` and `mfront-ui`.

```sh
mfcli create my-app
cd my-app
pnpm start
```

Use Node 24+ and pnpm 12.4.2. Add `--skip-install` to review files before installation.

### Edit the starter

The folder `templates/starter/` is copied directly. Edit the files there to change future projects. The CLI sets the root package name and renames `gitignore` to `.gitignore`. Keep the template free of secrets, build output and installed dependencies. Test changes with `node src/index.ts create demo --skip-install`.

The template imports `mfront-config/catalog.mjs` from the installed root dependency. See [clean install steps](templates/starter/README.md) for fresh clones.

## Run from the source checkout

Use PowerShell with Node.js 24 or later and pnpm 12.4.2. Git is required for
repository operations. The package name is `mfront-cli` and its executable is
`mfcli`. Use `create` for new applications and `setup` for existing manifests.

### Install workspace dependencies

From the workspace root, check that `mfront-dependency/mfront-config` is
present alongside `mfront-dependency/mfront-cli`. The root `.pnpmfile.mjs`
loads its `catalog.mjs` before installation. A fresh checkout of the CLI alone
cannot resolve `workspace:*` and `catalog:` dependencies.

```powershell
Set-Location D:\v2-dev\mfront-dev
node --version
pnpm --version
pnpm install
```

### Preview the bundled example

If dependencies are already installed, start here. No build or global install
is needed. Use the CLI package directory because the workspace root's
`pnpm start` targets Bismillah.

```powershell
Set-Location D:\v2-dev\mfront-dev\mfront-dependency\mfront-cli
node src/index.ts --help
node src/index.ts setup --help
node src/index.ts setup --config examples/mfsm.yml --dry-run
```

Expect a preview of two Git checkouts for `mfront-config` and `mfront-cli`.
The local Application group is inactive in the example. The preview reads
the manifest and inspects directories without running scripts or Git. It
does not verify remote access, branch availability or a clean working tree.

## Install the mfcli command for use across projects

To run `mfcli` from any project, package the local checkout and install its
tarball globally. This works without publishing to a registry. Run these
commands in the CLI package directory after installing workspace dependencies.

```powershell
pnpm pack
npm install --global .\mfront-cli-0.0.1.tgz
Get-Command mfcli
mfcli --help
```

The `prepack` script builds `dist/index.js`. Use the filename printed by
`pnpm pack` if the version changes. A global install is a snapshot. Repeat
both steps after updates, or run from source during development. If PowerShell
cannot find `mfcli`, check that the directory printed by `npm prefix -g` is
on your Windows PATH and reopen the terminal. Remove the global installation
with `npm uninstall --global mfront-cli`.

## Set up a project

Start in the target project's root. Review [examples/mfsm.yml](examples/mfsm.yml)
and adapt a copy as `mfsm.yml` there. Replace the example URLs, branches,
directories and scripts with the ones for that project. Running the bundled
example directly without `--dry-run` would target the examples directory.

```powershell
mfcli setup --dry-run
```

### Select an environment

| Command | Manifest in the current directory |
| --- | --- |
| `mfcli setup --dry-run` | `mfsm.yml` |
| `mfcli setup -e srv --dry-run` | `mfsm-srv.yml` |
| `mfcli setup --environment staging --dry-run` | `mfsm-staging.yml` |

Each environment file is a complete manifest. A missing file stops setup.
Use either `-e` or `-c`. For a server, put SSH URLs such as
`git@github.com:banglafighter/mfront-config.git` in `mfsm-srv.yml`.
After reviewing the server preview, run `mfcli setup -e srv` on the server.
Existing checkouts must already use the matching origin URL. Selecting
an environment does not rewrite Git remotes or configure SSH credentials.

For a different manifest, pass `--config` or `-c` with its path. Without
a global installation, the following command also works from the target root.

```powershell
node D:\v2-dev\mfront-dev\mfront-dependency\mfront-cli\src\index.ts setup -c .\mfsm.yml --dry-run
```

**Apply only a trusted manifest.** Setup executes shell commands with your
user permissions. After reviewing the preview, use the same command without
`--dry-run` to apply it.

```powershell
mfcli setup
```

The default file is `mfsm.yml` in the current working directory. All setup
paths are relative to the selected manifest's directory.

1. Validate active targets. Local modules must already exist. Omitted group
   status defaults to `active`. Set `status: inactive` to skip a group.
2. Run `startScript` commands in the manifest directory.
3. In each active group, run `module.script` in each `dir/sourceDir.name`.
   Then clone or update each repository under `dir` and run `clone.script`
   inside that checkout. Existing checkouts must have the expected origin
   and branch. Clean checkouts use a fast-forward-only pull. With local
   changes, setup runs `git pull --rebase --autostash origin <branch>`.
   Git temporarily shelves tracked changes and reapplies them after the pull.
   Staged edits can return unstaged. Untracked files remain in place and may
   block a pull. On conflicts, setup stops before running repository scripts.
   Inspect `git status` and `git stash list` before resolving and retrying.
4. Run `endScript` in the manifest directory after all groups succeed.

A failure stops later operations. Earlier changes remain in place.

## Development checks

Run from the CLI package directory.

```powershell
pnpm typecheck
pnpm test
pnpm build
node dist/index.js --help
```

The build writes `dist/`. For a read-only build configuration check, use
`pnpm exec tsc -p tsconfig.build.json --noEmit` instead.

## Adding commands

Create a command factory in `src/commands/<name>/command.ts` and register it in
`src/commands/index.ts`. Return a fresh Commander command with its own options,
help and subcommands. Load the implementation from the action so unrelated
commands can run without reading setup configuration.

Add tests under `test/` and run `pnpm test` and `pnpm typecheck`.
