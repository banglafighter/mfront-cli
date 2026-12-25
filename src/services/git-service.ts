import {execFileSync} from "node:child_process"
import {lstatSync, mkdirSync} from "node:fs"
import path from "node:path"

export interface Checkout {
    url: string
    branch: string
    directory: string
}

export function resolveDirectory(root: string, dir: string, name: string): string {
    const parts = dir.split(/[\\/]/)
    if (parts.some(part => !/^[a-z0-9_-][a-z0-9_.-]*$/i.test(part) || part.endsWith("."))) {
        throw new Error("Invalid dependency directory: " + dir)
    }
    if (!/^[a-z0-9_-][a-z0-9_.-]*$/i.test(name) || name.endsWith(".")) {
        throw new Error("Invalid module or repository name: " + name)
    }
    return path.join(root, ...parts, name)
}

export function resolveCheckout(root: string, dir: string, branch: string, url: string): Checkout {
    if (!/^(https:\/\/[\w.-]+(?::\d+)?\/|git@[\w.-]+:)[\w./-]+$/.test(url)) {
        throw new Error("Expected an HTTPS or git@host:path repository URL")
    }
    const name = path.posix.basename(url).replace(/\.git$/, "")
    if (!/^[\w][\w./-]*$/.test(branch) || branch.includes("..") || branch.endsWith("/")) {
        throw new Error("Invalid branch: " + branch)
    }
    return {url, branch, directory: resolveDirectory(root, dir, name)}
}

export function directoryExists(root: string, directory: string): boolean {
    let current = root
    for (const part of path.relative(root, directory).split(path.sep)) {
        current = path.join(current, part)
        const info = lstatSync(current, {throwIfNoEntry: false})
        if (!info) {
            return false
        }
        if (info.isSymbolicLink() || !info.isDirectory()) {
            throw new Error("Expected a regular directory: " + current)
        }
    }
    return true
}

export function inspectCheckout(root: string, directory: string): "clone" | "update" {
    if (!directoryExists(root, directory)) {
        return "clone"
    }
    if (!lstatSync(path.join(directory, ".git"), {throwIfNoEntry: false})?.isDirectory()) {
        throw new Error("Expected an existing Git checkout: " + directory)
    }
    return "update"
}

export function syncCheckout(root: string, checkout: Checkout): void {
    const {directory, branch, url} = checkout
    const action = inspectCheckout(root, directory)
    execFileSync("git", ["check-ref-format", "--branch", branch], {cwd: root})
    if (action === "clone") {
        mkdirSync(path.dirname(directory), {recursive: true})
        execFileSync("git", ["clone", "--branch", branch, "--", url, directory], {cwd: root, stdio: "inherit"})
        return
    }

    function git(...args: string[]): string {
        return execFileSync("git", args, {cwd: directory, encoding: "utf8"}).trim()
    }

    if (git("remote", "get-url", "origin") !== url || git("branch", "--show-current") !== branch) {
        throw new Error("Unexpected origin or branch in " + directory)
    }
    function checkConflicts(): void {
        if (git("ls-files", "--unmerged")) {
            throw new Error("Unresolved conflicts in " + directory + ". Check git status and git stash list before retrying.")
        }
    }

    checkConflicts()
    const options = git("status", "--porcelain") ? ["--rebase", "--autostash"] : ["--ff-only"]
    execFileSync("git", ["pull", ...options, "origin", branch], {cwd: directory, stdio: "inherit"})
    // Git can exit successfully even when reapplying its autostash conflicts.
    checkConflicts()
}
