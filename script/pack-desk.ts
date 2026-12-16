import { $ } from "bun"
import { chmod, copyFile, mkdir, mkdtemp, rename, rm } from "node:fs/promises"
import path from "node:path"
import pkg from "../package.json"

process.chdir(path.resolve(import.meta.dirname, ".."))
const tag = process.env.LOGIC_TAG
if (tag !== undefined && !/^v(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}-logic\.(?:0|[1-9]\d*)$/.test(tag))
  throw new Error("LOGIC_TAG must be a Desk release tag such as v2.5.1-logic.3")
const version = tag?.slice(1) ?? `${pkg.version}-logic.local`

const host = `${process.platform}-${process.arch}`
const targets = new Map([
  ["linux-x64", { name: "linux-x64", target: "linux-x64" }],
  ["darwin-arm64", { name: "macos-arm64", target: "darwin-arm64" }],
  ["darwin-x64", { name: "macos-x64", target: "darwin-x64-baseline" }],
  ["win32-x64", { name: "windows-x64", target: "windows-x64-baseline" }],
])
const macArch = process.env.LOGIC_MAC_ARCH
if (macArch !== undefined && (macArch !== "arm64" || host !== "darwin-x64"))
  throw new Error("LOGIC_MAC_ARCH=arm64 is only supported on an Intel Mac")
// The CLI builder gives OPENCODE_TARGET precedence over --single.
const platform = targets.get(macArch === "arm64" ? "darwin-arm64" : host)
if (!platform) throw new Error(`No native Desk build for ${host}`)
if (process.platform === "linux" && (await $`getconf GNU_LIBC_VERSION`.quiet().nothrow()).exitCode !== 0)
  throw new Error("Build the Desk Linux archive on x86-64 Linux with glibc.")

const name = `logic-desk-${platform.name}`
const archive = name + (process.platform === "linux" ? ".tar.gz" : ".zip")
const dist = path.resolve("dist")
await mkdir(dist, { recursive: true })
const stage = await mkdtemp(path.join(dist, ".desk-"))
try {
  const out = path.join(stage, "build")
  await $`bun run --cwd packages/cli build --single --skip-install --outdir=${out}`.env({
    ...process.env,
    OPENCODE_VERSION: version,
    OPENCODE_CHANNEL: "logic",
    OPENCODE_TARGET: platform.target,
  })

  const folder = path.join(stage, name)
  const ext = process.platform === "win32" ? ".exe" : ""
  const binary = path.join(folder, "libexec", "desk" + ext)
  await mkdir(path.dirname(binary), { recursive: true })
  await rename(path.join(out, `cli-${platform.target}`, "bin", "opencode" + ext), binary)
  for (const file of ["LICENSE", "README.md"]) await copyFile(file, path.join(folder, file))

  if (process.platform === "win32") {
    for (const file of ["Start Desk.cmd", "desk.cmd"]) {
      const text = await Bun.file(path.join("script", "desk-windows", file)).text()
      await Bun.write(path.join(folder, file), text.replace(/\r?\n/g, "\r\n"))
    }
    // Git for Windows also installs tar. Only the Windows copy supports ZIP.
    const tar = path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe")
    await $`${tar} -acf ${archive} ${name}`.cwd(stage)
  } else {
    await chmod(binary, 0o755)
    for (const file of ["desk", "logic-desk"]) {
      await copyFile(file, path.join(folder, file))
      await chmod(path.join(folder, file), 0o755)
    }
    if (process.platform === "darwin") {
      await copyFile(path.join(folder, "logic-desk"), path.join(folder, "Start Desk.command"))
      await chmod(path.join(folder, "Start Desk.command"), 0o755)
      // Ad hoc integrity signature only. No developer identity or notarization.
      await $`codesign --force --sign - ${binary}`
      await $`codesign --verify --strict ${binary}`
      await $`ditto -c -k --keepParent ${name} ${archive}`.cwd(stage)
    } else {
      await $`tar -czf ${archive} ${name}`.cwd(stage)
    }
  }

  const packed = path.join(stage, archive)
  const hash = new Bun.CryptoHasher("sha256")
  for await (const chunk of Bun.file(packed).stream()) hash.update(chunk)
  await Bun.write(packed + ".sha256", `${hash.digest("hex")}  ${archive}\n`)
  await rename(packed, path.join(dist, archive))
  await rename(packed + ".sha256", path.join(dist, archive + ".sha256"))
  console.log(`Created Desk ${version} in dist/${archive} and dist/${archive}.sha256`)
} finally {
  await rm(stage, { recursive: true, force: true })
}
