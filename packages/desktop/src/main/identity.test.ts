import { expect, test } from "bun:test"
import { isCollidingDevShortcut, resolveIdentity } from "./identity"

test.each([
  {
    channel: "dev",
    packaged: true,
    appName: "Desk Dev",
    appID: "fm.logic.desk.dev",
    appUserModelID: "fm.logic.desk.dev",
  },
  {
    channel: "beta",
    packaged: true,
    appName: "Desk Beta",
    appID: "fm.logic.desk.beta",
    appUserModelID: "fm.logic.desk.beta",
  },
  {
    channel: "prod",
    packaged: true,
    appName: "Desk",
    appID: "fm.logic.desk",
    appUserModelID: "fm.logic.desk",
  },
  {
    channel: "local",
    packaged: false,
    appName: "Desk Dev",
    appID: "fm.logic.desk.dev",
    appUserModelID: "fm.logic.desk.local",
  },
  {
    channel: "dev",
    packaged: false,
    appName: "Desk Dev",
    appID: "fm.logic.desk.dev",
    appUserModelID: "fm.logic.desk.local",
  },
] as const)(
  "identity for $channel (packaged=$packaged) isolates unpackaged AUMID from installed channels",
  ({ channel, packaged, appName, appID, appUserModelID }) => {
    expect(resolveIdentity(channel, packaged)).toEqual({ appName, appID, appUserModelID })
  },
)

const installedExe = "C:\\Users\\user\\AppData\\Local\\Programs\\fm.logic.desk.dev\\Desk Dev.exe"

const devElectron = "D:\\repo\\node_modules\\electron\\dist\\electron.exe"

test.each([
  {
    name: "unpackaged Electron.lnk claiming the installed dev AUMID",
    shortcut: { appUserModelId: "fm.logic.desk.dev", target: devElectron },
    expected: true,
  },
  {
    name: "case-insensitive AUMID match",
    shortcut: { appUserModelId: "FM.Logic.Desk.Dev", target: devElectron },
    expected: true,
  },
  {
    name: "unpackaged Electron.lnk with the isolated local AUMID",
    shortcut: { appUserModelId: "fm.logic.desk.local", target: devElectron },
    expected: false,
  },
  {
    name: "unrelated app shortcut",
    shortcut: { appUserModelId: "com.example.other", target: devElectron },
    expected: false,
  },
  {
    name: "shortcut without an AUMID",
    shortcut: { target: devElectron },
    expected: false,
  },
  {
    name: "shortcut targeting the installed executable itself",
    shortcut: { appUserModelId: "fm.logic.desk.dev", target: installedExe.toLowerCase() },
    expected: false,
  },
])("isCollidingDevShortcut returns $expected for $name", ({ shortcut, expected }) => {
  expect(isCollidingDevShortcut(shortcut, "fm.logic.desk.dev", installedExe)).toBe(expected)
})
