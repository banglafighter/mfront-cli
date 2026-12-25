import assert from "node:assert/strict"
import { test } from "node:test"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { createCLI } from "../src/cli.ts"

test("CLI description matches the package and setup options stay local", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
    const cli = createCLI()
    assert.equal(cli.name(), "mfcli")
    assert.equal(cli.description(), pkg.description)
    assert.doesNotMatch(cli.description(), /mfsm|setup/i)
    assert.doesNotMatch(cli.helpInformation(), /--config|--dry-run/)
    const setup = cli.commands.find(command => command.name() === "setup")
    assert.equal(setup.opts().config, "mfsm.yml")
    assert.match(setup.helpInformation(), /--dry-run/)
})

test("dispatch a setup preview without sharing state across CLI instances", async t => {
    const log = t.mock.method(console, "log", () => {})
    const file = fileURLToPath(new URL("../examples/mfsm.yml", import.meta.url))
    await createCLI().parseAsync(["setup", "--config", file, "--dry-run"], { from: "user" })
    assert.equal(log.mock.calls[0].arguments[0], "Preview:")
    assert.equal(createCLI().commands.find(command => command.name() === "setup").opts().dryRun, undefined)
})

test("both version flags print the package version and exit successfully", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
    for (const flag of ["--version", "-V"]) {
        let output = ""
        const cli = createCLI().exitOverride().configureOutput({
            writeOut: text => { output += text }
        })
        assert.throws(() => cli.parse([flag], { from: "user" }), { code: "commander.version", exitCode: 0 })
        assert.equal(output.trim(), pkg.version)
    }
})

test("environment flags select the named manifest without falling back", async () => {
    for (const flag of ["-e", "--environment"]) {
        const args = ["setup", flag, "missing-test_env", "--dry-run"]
        await assert.rejects(createCLI().parseAsync(args, { from: "user" }), error => {
            assert.equal(error.code, "ENOENT")
            assert.ok(error.path.endsWith("mfsm-missing-test_env.yml"))
            return true
        })
    }
})

test("reject path traversal and ambiguous manifest selection", async () => {
    for (const args of [["-e", "../srv"], ["-e", "srv", "-c", "custom.yml"], ["--config", "custom.yml", "--environment", "srv"]]) {
        const cli = createCLI()
        const setup = cli.commands.find(command => command.name() === "setup")
        setup.exitOverride().configureOutput({ writeErr: () => {} })
        await assert.rejects(cli.parseAsync(["setup", ...args, "--dry-run"], { from: "user" }), /invalid|cannot be used/i)
    }
})
