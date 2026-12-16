import { expect, test } from "bun:test"
import { createAppFixture } from "./fixture/app"

test.each([20, 44, 100])("home renders the Logic mark at %i columns", async (width) => {
  await using app = await createAppFixture({ width, height: 28 })
  await app.ready
  const frame = await app.waitForFrame((frame) => frame.includes("▟█▌ ▟▙"))
  expect(frame).toContain("◤▟███▛")
  if (width >= 25) expect(frame).toContain("Desk by Logic")
  expect(frame).not.toContain("OpenCode")
})
