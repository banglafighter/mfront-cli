import { readFileSync } from "node:fs"
import { JSON_SCHEMA, load } from "js-yaml"
import type { DependencyGroup, Manifest } from "../types/mfsm.ts"

function object(value: unknown, key: string): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error(key + " must be a mapping")
    }
    return value as Record<string, unknown>
}

function text(value: unknown, key: string): string {
    if (typeof value !== "string" || !value.trim() || value.includes("\0")) {
        throw new Error(key + " must be a nonempty string")
    }
    return value.trim()
}

function list(value: unknown, key: string): unknown[] {
    if (!Array.isArray(value)) {
        throw new Error(key + " must be a list")
    }
    return value
}

function scripts(value: unknown, key: string): string[] {
    if (value === undefined) {
        return []
    }
    return list(value, key).map((item, i) => text(item, key + "[" + i + "]"))
}

function group(value: unknown, index: number): DependencyGroup {
    const key = "dependencies[" + index + "]"
    const entry = object(value, key)
    const status = entry.status === undefined ? "active" : entry.status
    if (status !== "active" && status !== "inactive") {
        throw new Error(key + ".status must be active or inactive")
    }

    const result: DependencyGroup = {
        name: text(entry.name, key + ".name"),
        dir: text(entry.dir, key + ".dir"),
        status
    }
    if (entry.module !== undefined) {
        const local = object(entry.module, key + ".module")
        const sourceDir = list(local.sourceDir, key + ".module.sourceDir").map((item, i) => {
            const label = key + ".module.sourceDir[" + i + "]"
            return { name: text(object(item, label).name, label + ".name") }
        })
        result.module = { sourceDir, script: scripts(local.script, key + ".module.script") }
    }
    if (entry.clone !== undefined) {
        const clone = object(entry.clone, key + ".clone")
        const repo = list(clone.repo, key + ".clone.repo").map((item, i) => {
            const label = key + ".clone.repo[" + i + "]"
            return { url: text(object(item, label).url, label + ".url") }
        })
        result.clone = {
            branch: text(clone.branch, key + ".clone.branch"),
            script: scripts(clone.script, key + ".clone.script"),
            repo
        }
    }
    if (!result.module && !result.clone) {
        throw new Error(key + " requires module or clone")
    }
    return result
}

export function parseManifest(source: string): Manifest {
    const raw = object(load(source, { schema: JSON_SCHEMA }), "manifest")
    return {
        name: text(raw.name, "name"),
        startScript: scripts(raw.startScript, "startScript"),
        dependencies: list(raw.dependencies, "dependencies").map(group),
        endScript: scripts(raw.endScript, "endScript")
    }
}

export function readManifest(file: string): Manifest {
    return parseManifest(readFileSync(file, "utf8"))
}
