import assert from "node:assert/strict"
import { execFileSync, spawn, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { once } from "node:events"
import { createReadStream } from "node:fs"
import { mkdtemp, readFile, realpath, rm } from "node:fs/promises"
import { createServer } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"
import { createInterface } from "node:readline"
import timers from "node:timers/promises"

const tag = process.env.LOGIC_TAG
if (!tag || !process.argv[2]) throw new Error("Usage: LOGIC_TAG=v... node script/smoke-desk-release.mjs <archive>")
const archive = path.resolve(process.argv[2])
const windows = process.platform === "win32"
const mac = process.platform === "darwin"
const platform = windows ? "windows" : mac ? "macos" : "linux"
const name =
  mac && path.basename(archive) === "logic-desk-macos.zip"
    ? "logic-desk-macos"
    : `logic-desk-${platform}-${process.arch}`
const file = name + (process.platform === "linux" ? ".tar.gz" : ".zip")
assert.equal(path.basename(archive), file)

const hash = createHash("sha256")
for await (const chunk of createReadStream(archive)) hash.update(chunk)
assert.equal(await readFile(archive + ".sha256", "utf8"), `${hash.digest("hex")}  ${file}\n`, "Invalid checksum")
console.log(`Verified ${file} checksum`)

const root = await realpath(await mkdtemp(path.join(tmpdir(), "Desk release ")))
try {
  if (mac) execFileSync("ditto", ["-x", "-k", archive, root])
  else {
    // Git for Windows also ships a tar that cannot extract ZIPs.
    const tar = windows ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar"
    execFileSync(tar, ["-xf", archive, "-C", root])
  }

  // Keep user settings, provider keys and CI credentials out of the packaged app.
  const env = {
    PATH: process.env.PATH,
    ComSpec: process.env.ComSpec,
    PATHEXT: process.env.PATHEXT,
    SystemRoot: process.env.SystemRoot,
    WINDIR: process.env.WINDIR,
    HOME: root,
    USERPROFILE: root,
    APPDATA: path.join(root, "Roaming"),
    LOCALAPPDATA: path.join(root, "Local"),
    TEMP: root,
    TMP: root,
    TMPDIR: root,
    LOGIC_HOME: path.join(root, "Desk profile"),
    LOGIC_WORKSPACE: path.join(root, "Desk workspace"),
    LOGIC_OPEN_BROWSER: "0",
    OPENCODE_DISABLE_MODELS_FETCH: "1",
  }
  const options = { cwd: path.join(root, name), env, windowsVerbatimArguments: windows }
  for (const flag of ["--version", "--help"]) {
    const result = spawnSync(...command("desk", flag), { ...options, encoding: "utf8", timeout: 30_000 })
    if (result.error) throw result.error
    assert.equal(result.status, 0, `desk ${flag} failed`)
    if (flag === "--version") assert.ok(result.stdout.trim() === `desk ${tag}`, `Expected desk ${tag}`)
    if (flag === "--help") assert.ok(result.stdout.includes("Desk by Logic"), "Expected Desk help")
  }
  console.log(`Verified desk ${tag} and --help`)

  const port = await freePort()
  env.LOGIC_PORT = String(port)
  const launcher = windows ? "Start Desk" : mac ? "Start Desk.command" : "logic-desk"
  const server = spawn(...command(launcher), { ...options, stdio: ["ignore", "pipe", "ignore"] })
  await once(server, "spawn")
  try {
    const origin = `http://127.0.0.1:${port}`
    const password = await waitForServer(server, origin)
    const page = await get(origin)
    const html = await page.text()
    assert.ok(html.includes("Desk by Logic"), "Desk web page missing")
    const script = html.match(/<script[^>]*\bsrc="(\/_assets\/[^"]+\.js)"/)?.[1]
    assert.ok(script, "No embedded app entry script")
    const entry = await get(origin + script)
    assert.ok(entry.headers.get("content-type")?.includes("javascript") && (await entry.text()).length > 0)
    console.log(`Verified ${launcher} serves the embedded web app on loopback`)
    await verifySkills(origin, password, env.LOGIC_WORKSPACE)
  } finally {
    await stop(server)
  }
} finally {
  await rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
}

function command(name, flag = "") {
  if (windows) return [process.env.ComSpec, ["/d", "/s", "/c", `call "${name}.cmd" ${flag}`]]
  return [`./${name}`, flag ? [flag] : []]
}

async function freePort() {
  const socket = createServer().listen(0, "127.0.0.1")
  await once(socket, "listening")
  const port = socket.address().port
  await socket[Symbol.asyncDispose]()
  return port
}

// The launcher prints a fresh password. Consume it privately, even on failure.
async function waitForServer(server, origin) {
  const lines = createInterface({ input: server.stdout, signal: AbortSignal.timeout(60_000) })
  let listening = false
  for await (const line of lines) {
    if (line === `server listening on ${origin}`) listening = true
    if (listening && line.startsWith("server password ")) return line.slice("server password ".length)
  }
  throw new Error(`Desk did not start on ${origin} (exit ${server.exitCode ?? server.signalCode ?? "pending"})`)
}

async function get(url, headers) {
  const response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.timeout(15_000) })
  assert.equal(response.status, 200, `GET ${url} returned ${response.status}`)
  return response
}

async function verifySkills(origin, password, workspace) {
  const headers = { authorization: `Basic ${btoa("opencode:" + password)}` }
  const skills = [
    "hr-interview",
    "design-storefront",
    "market-brief",
    "marketing-proofs",
    "dispatch-handoff",
    "sales-follow-up",
  ]
  // Plugins load asynchronously, so the first response can be empty.
  const deadline = Date.now() + 30_000
  for (;;) {
    const response = await get(origin + "/api/skill", headers)
    const result = await response.json()
    assert.equal(path.relative(workspace, result.location.directory), "", "Unexpected Desk workspace")
    const missing = skills.filter((id) => !result.data.some((skill) => skill.id === id && skill.content.trim()))
    if (missing.length === 0) break
    if (Date.now() >= deadline) throw new Error(`Missing skills: ${missing.join(", ")}`)
    await timers.setTimeout(250)
  }
  console.log("Verified the workspace and all six department skills")
}

async function stop(server) {
  if (server.exitCode !== null || server.signalCode !== null) return
  const exit = once(server, "exit")
  if (windows) execFileSync("taskkill.exe", ["/pid", String(server.pid), "/t", "/f"])
  else server.kill("SIGTERM")
  const timer = setTimeout(() => server.kill("SIGKILL"), 5_000)
  await exit.finally(() => clearTimeout(timer))
}
