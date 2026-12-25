import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { syncCheckout } from "../src/services/git-service.ts"

function git(cwd, ...args) {
    return execFileSync("git", args, { cwd, encoding: "utf8" }).trim()
}

function fixture(t) {
    const prefix = path.join(tmpdir(), "mfcli-rebase-")
    const root = mkdtempSync(prefix)
    t.after(() => {
        if (path.dirname(root) === path.dirname(prefix) && root.startsWith(prefix)) {
            rmSync(root, { recursive: true, force: true, maxRetries: 3 })
        }
    })
    const upstream = path.join(root, "upstream")
    const directory = path.join(root, "project")
    const branch = "dev"
    mkdirSync(upstream)
    git(upstream, "init", "--quiet", "-b", branch)
    function configure(repo) {
        git(repo, "config", "user.name", "Test")
        git(repo, "config", "user.email", "test@example.invalid")
        git(repo, "config", "commit.gpgSign", "false")
        git(repo, "config", "core.autocrlf", "false")
    }
    configure(upstream)
    function commit(repo, file, value) {
        writeFileSync(path.join(repo, file), value)
        git(repo, "add", file)
        git(repo, "commit", "-qm", value)
    }
    commit(upstream, "tracked", "original")
    git(root, "clone", "--quiet", "--no-local", upstream, directory)
    configure(directory)
    const url = git(directory, "remote", "get-url", "origin")
    return { root, upstream, directory, commit, sync: () => syncCheckout(root, { directory, branch, url }) }
}

test("rebase local commits and restore edits when pulling a dirty checkout", t => {
    const { upstream, directory, commit, sync } = fixture(t)
    commit(directory, "local", "local commit")
    commit(upstream, "remote", "remote commit")
    writeFileSync(path.join(directory, "tracked"), "in progress")
    writeFileSync(path.join(directory, "untracked"), "new file")
    sync()
    assert.equal(git(directory, "rev-parse", "HEAD^"), git(upstream, "rev-parse", "HEAD"))
    assert.equal(readFileSync(path.join(directory, "tracked"), "utf8"), "in progress")
    assert.equal(readFileSync(path.join(directory, "untracked"), "utf8"), "new file")
    assert.equal(git(directory, "stash", "list"), "")
})

test("stop setup when restoring local changes causes conflicts", t => {
    const { upstream, directory, commit, sync } = fixture(t)
    commit(upstream, "tracked", "remote change")
    writeFileSync(path.join(directory, "tracked"), "local edit")
    assert.throws(sync, /conflict|Command failed/i)
    assert.ok(git(directory, "ls-files", "--unmerged"))
    assert.ok(git(directory, "stash", "list"))
})
