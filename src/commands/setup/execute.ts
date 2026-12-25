import path from "node:path"
import { readManifest } from "../../services/config-service.ts"
import { directoryExists, inspectCheckout, resolveCheckout, resolveDirectory, syncCheckout, type Checkout } from "../../services/git-service.ts"
import { runScript } from "../../services/script-service.ts"
import type { Manifest } from "../../types/mfsm.ts"

type Target = { directory: string; scripts: string[]; checkout?: Checkout }

function requireModule(root: string, directory: string): void {
    if (!directoryExists(root, directory)) {
        throw new Error("Missing local module: " + directory)
    }
}

export function planSetup(root: string, manifest: Manifest): Target[] {
    const targets: Target[] = []
    const seen = new Set<string>()

    function add(target: Target): void {
        const key = target.directory.toLowerCase()
        if (seen.has(key)) {
            throw new Error("Duplicate destination: " + target.directory)
        }
        seen.add(key)
        if (target.checkout) {
            inspectCheckout(root, target.directory)
        } else {
            requireModule(root, target.directory)
        }
        targets.push(target)
    }

    for (const group of manifest.dependencies) {
        if (group.status === "inactive") {
            continue
        }
        if (group.module) {
            for (const source of group.module.sourceDir) {
                const directory = resolveDirectory(root, group.dir, source.name)
                add({ directory, scripts: group.module.script })
            }
        }
        if (group.clone) {
            for (const repo of group.clone.repo) {
                const checkout = resolveCheckout(root, group.dir, group.clone.branch, repo.url)
                add({ directory: checkout.directory, scripts: group.clone.script, checkout })
            }
        }
    }
    return targets
}

export function executeSetup(root: string, manifest: Manifest, dryRun: boolean, actions = { runScript, syncCheckout }): void {
    const targets = planSetup(root, manifest)
    console.log(dryRun ? "Preview:" : "Setup:", manifest.name)

    function scripts(commands: string[], cwd: string): void {
        for (const command of commands) {
            console.log("Script:", path.relative(root, cwd) || ".", "->", command)
            if (!dryRun) {
                actions.runScript(command, cwd)
            }
        }
    }

    scripts(manifest.startScript, root)
    for (const { directory, scripts: commands, checkout } of targets) {
        const relative = path.relative(root, directory)
        if (checkout) {
            console.log(inspectCheckout(root, directory), checkout.url, checkout.branch, "->", relative)
            if (!dryRun) {
                actions.syncCheckout(root, checkout)
            }
        } else {
            requireModule(root, directory)
            console.log("Module:", relative)
        }
        scripts(commands, directory)
    }
    scripts(manifest.endScript, root)
}

export function setupProject(options: { config: string; dryRun?: boolean }): void {
    const file = path.resolve(options.config)
    executeSetup(path.dirname(file), readManifest(file), options.dryRun === true)
}
