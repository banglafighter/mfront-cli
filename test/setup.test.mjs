import path from "node:path"
import assert from "node:assert/strict"
import { test } from "node:test"
import { parseManifest } from "../src/services/config-service.ts"
import { executeSetup, planSetup, setupProject } from "../src/commands/setup/execute.ts"
import { fileURLToPath } from "node:url"

const root = import.meta.dirname
const sample = `
name: Sample
startScript: [echo start]
dependencies:
  - name: Libraries
    dir: dependencies
    status: active
    clone:
      branch: dev
      repo:
        - url: https://example.org/team/sample.git
endScript: [echo end]
`

test("read scripts and resolve the default group branch", () => {
    const manifest = parseManifest(sample)
    assert.deepEqual(manifest.startScript, ["echo start"])
    assert.deepEqual(manifest.endScript, ["echo end"])
    const [repo] = planSetup(root, manifest)
    assert.equal(repo.checkout.branch, "dev")
    assert.ok(repo.directory.endsWith("sample"))
})

test("skip inactive groups", () => {
    assert.deepEqual(planSetup(root, parseManifest(sample.replace("active", "inactive"))), [])
})

test("reject invalid status, unsafe directories and duplicate destinations", () => {
    assert.throws(() => parseManifest(sample.replace("active", "unknown")), /status/)
    assert.throws(() => planSetup(root, parseManifest(sample.replace("dir: dependencies", "dir: ../bad"))), /directory/)
    const manifest = parseManifest(sample)
    manifest.dependencies.push(manifest.dependencies[0])
    assert.throws(() => planSetup(root, manifest), /Duplicate/)
})

test("preview the example without running Git or scripts", t => {
    const log = t.mock.method(console, "log", () => {})
    setupProject({ config: fileURLToPath(new URL("../examples/mfsm.yml", import.meta.url)), dryRun: true })
    assert.equal(log.mock.calls[0].arguments[0], "Preview:")
    assert.equal(log.mock.calls.length, 3)
})

const project = path.dirname(root)
const mixed = sample.replace("dir: dependencies\n    status: active", [
    "dir: src",
    "    module:",
    "      sourceDir: [{name: services}, {name: commands}]",
    "      script: [local-one, local-two]"
].join("\n")).replace("branch: dev", "branch: dev\n      script: [after-sync]")

test("default active groups run scripts per module and after each Git sync", t => {
    t.mock.method(console, "log", () => {})
    const events = []
    const actions = {
        runScript: (cmd, cwd) => events.push([cmd, path.relative(project, cwd)]),
        syncCheckout: (_, repo) => events.push(["sync", path.relative(project, repo.directory)])
    }
    const manifest = parseManifest(mixed)
    executeSetup(project, manifest, true, actions)
    assert.deepEqual(events, [])
    executeSetup(project, manifest, false, actions)
    const local = path.join("src", "services")
    const other = path.join("src", "commands")
    const repo = path.join("src", "sample")
    assert.deepEqual(events, [
        ["echo start", ""], ["local-one", local], ["local-two", local],
        ["local-one", other], ["local-two", other],
        ["sync", repo], ["after-sync", repo], ["echo end", ""]
    ])
})

test("support module-only groups and skip inactive modules", () => {
    const manifest = parseManifest(mixed.split("    clone:")[0])
    assert.equal(planSetup(project, manifest).length, 2)
    manifest.dependencies[0].status = "inactive"
    assert.deepEqual(planSetup(project, manifest), [])
})

test("reject missing modules, traversal and malformed scripts", () => {
    assert.throws(() => planSetup(project, parseManifest(mixed.replace("services", "missing-module"))), /Missing local module/)
    assert.throws(() => planSetup(project, parseManifest(mixed.replace("services", "../test"))), /Invalid module/)
    assert.throws(() => parseManifest(mixed.replace("[local-one, local-two]", "bad")), /module.script/)
    assert.throws(() => parseManifest(mixed.replace("[after-sync]", "bad")), /clone.script/)
})

test("a failed sync stops the repository script and end scripts", t => {
    t.mock.method(console, "log", () => {})
    const scripts = []
    const actions = {
        runScript: cmd => scripts.push(cmd),
        syncCheckout: () => { throw new Error("sync failed") }
    }
    assert.throws(() => executeSetup(project, parseManifest(mixed), false, actions), /sync failed/)
    assert.ok(!scripts.includes("after-sync"))
    assert.ok(!scripts.includes("echo end"))
})
