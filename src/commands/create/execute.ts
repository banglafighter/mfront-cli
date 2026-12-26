import { execFileSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const starter = fileURLToPath(new URL("../../../templates/starter/", import.meta.url))

function runPnpm(directory: string, args: string[]) {
    const options = { cwd: directory, stdio: "inherit" } as const
    if (process.platform === "win32") {
        execFileSync("cmd.exe", ["/d", "/c", "pnpm", ...args], options)
    } else {
        execFileSync("pnpm", args, options)
    }
}

export function createApp(name: string, options: { skipInstall?: boolean }, cwd = process.cwd()) {
    if (!/^[a-z0-9][a-z0-9_-]{0,213}$/.test(name) || /^(con|prn|aux|nul|com[0-9]|lpt[0-9]|node_modules)$/.test(name)) {
        throw new Error("Use a simple project name such as my-app, without a directory path.")
    }

    const directory = join(cwd, name)
    if (existsSync(directory)) {
        throw new Error("Destination already exists: " + directory)
    }

    mkdirSync(directory)
    cpSync(starter, directory, { recursive: true, force: false, errorOnExist: true })
    renameSync(join(directory, "gitignore"), join(directory, ".gitignore"))

    const file = join(directory, "package.json")
    const manifest = JSON.parse(readFileSync(file, "utf8"))
    manifest.name = name
    writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n")

    if (!options.skipInstall) {
        try {
            // Install the root catalog provider before the workspace hook imports it.
            runPnpm(directory, ["--ignore-workspace", "--ignore-pnpmfile", "install", "--ignore-scripts", "--lockfile=false"])
            runPnpm(directory, ["install"])
        } catch {
            throw new Error("Project files were kept. Fix the install error above, then follow the clean install steps in README.md inside " + name + ".")
        }
    }

    console.log("cd " + name)
    if (options.skipInstall) {
        console.log("pnpm --ignore-workspace --ignore-pnpmfile install --ignore-scripts --lockfile=false")
        console.log("pnpm install")
    }
    console.log("pnpm start")
}
