import assert from "node:assert/strict"
import { test } from "node:test"
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, existsSync, mkdirSync, symlinkSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { createApp } from "../src/commands/create/execute.ts"

test("create writes a standalone starter without overwriting an existing project", async t => {
    const cwd = mkdtempSync(join(tmpdir(), "mfcli-"))
    t.after(() => rmSync(cwd, { recursive: true, force: true }))
    const cli = fileURLToPath(new URL("../src/index.ts", import.meta.url))
    execFileSync(process.execPath, [cli, "create", "test-app", "--skip-install"], { cwd })
    const app = join(cwd, "test-app")
    assert.equal(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).name, "test-app")
    assert.ok(existsSync(join(app, "application/starter/ui/src/main.tsx")))
    assert.ok(existsSync(join(app, ".gitignore")))
    assert.equal(existsSync(join(app, "node_modules")), false)
    assert.equal(existsSync(join(app, "packages")), false)
    assert.doesNotMatch(readFileSync(join(app, "pnpm-workspace.yaml"), "utf8"), /catalog:|overrides:|file:/)
    assert.equal(existsSync(join(app, "catalog.mjs")), false)
    assert.equal(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).devDependencies["mfront-config"], "0.0.1")
    mkdirSync(join(app, "node_modules"))
    const provider = fileURLToPath(new URL("../node_modules/mfront-config", import.meta.url))
    symlinkSync(provider, join(app, "node_modules/mfront-config"), "junction")
    const { hooks } = await import(pathToFileURL(join(app, ".pnpmfile.mjs")).href)
    const defaults = hooks.updateConfig({}).catalogs.default
    assert.ok(defaults.react)
    const config = hooks.updateConfig({ catalogs: { default: { react: "19.2.4", dayjs: "1.11.13" } } })
    assert.equal(config.catalogs.default.react, "19.2.4")
    assert.equal(config.catalogs.default.dayjs, "1.11.13")
    assert.equal(config.catalogs.default.vite, defaults.vite)
    assert.throws(() => createApp("test-app", { skipInstall: true }, cwd), /already exists/)
    for (const name of ["../escape", "a/b", "a\\b", "con", "a & b"]) {
        assert.throws(() => createApp(name, { skipInstall: true }, cwd), /simple project name/)
    }
})
