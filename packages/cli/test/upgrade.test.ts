import { expect, test } from "bun:test"
import { Console, Effect } from "effect"
import upgrade from "../src/commands/handlers/upgrade"
import uninstall from "../src/commands/handlers/uninstall"
import { renderHelp } from "./fixture/help"

test("Desk help uses the shipped command and points to manual bundle management", async () => {
  const root = await renderHelp(["--help"])
  expect(root.stdout).toContain("Desk by Logic")
  expect(root.stdout).toContain("desk <subcommand>")
  expect(root.stdout).toContain("Show where to download Desk releases")
  expect(root.stdout).toContain("Show how to remove the Desk bundle")
  expect(root.stdout).not.toMatch(/opencode/i)
  const help = await renderHelp(["upgrade", "--help"])
  expect(help.stdout).not.toContain("--method")
})

test("upgrade and uninstall print local instructions without running an installer", async () => {
  const messages: string[] = []
  await Effect.runPromise(
    Effect.all([upgrade({}), uninstall({})]).pipe(
      Effect.provideService(
        Console.Console,
        Object.assign(Object.create(console), { log: (line: string) => messages.push(line) }),
      ),
    ),
  )
  expect(messages).toHaveLength(2)
  expect(messages[0]).toContain("https://github.com/omnilogic-labs/logic-harness/releases")
  expect(messages[1]).toContain("remove the extracted Desk bundle")
})
