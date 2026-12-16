import { describe, expect } from "bun:test"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { Environment } from "@opencode/core/environment/index"
import { Workspace } from "@opencode/core/workspace"
import { Effect, Layer } from "effect"
import { SkillPlugin } from "@opencode/core/plugin/skill"
import { Skill } from "@opencode/core/skill"
import { Flag } from "@opencode/core/flag"
import { testEffect } from "../lib/effect"
import { host } from "./host"

const it = testEffect(AppNodeBuilder.build(Skill.node))
/** The tool and skill plugins read the environment to decide what only the server's host may offer. */
const localEnvironment = Layer.succeed(
  Environment.Service,
  Environment.make(Environment.localID, Environment.makeMemoryDriver(), { local: true }),
)
const sandboxEnvironment = Layer.succeed(
  Environment.Service,
  Environment.workspace(Workspace.ID.make("wrk_skill"), Environment.makeMemoryDriver()),
)

describe("SkillPlugin.Plugin", () => {
  it.effect("registers built-in skills", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(host()).pipe(Effect.provide(Flag.testLayer()), Effect.provide(localEnvironment))
      const skills = yield* skill.list()
      const report = skills.find((item) => item.id === "report")

      expect(skills).toContainEqual(
        expect.objectContaining({
          id: "desk",
          name: "Desk help",
          path: "skill://desk/SKILL.md",
          description: expect.stringContaining("Desk by Logic"),
        }),
      )
      expect(skills).toContainEqual(
        expect.objectContaining({
          id: "report",
          name: "Report a Desk problem",
          path: "skill://report/SKILL.md",
          description: expect.stringContaining("Draft feedback"),
        }),
      )
      expect(skills.find((item) => item.id === "desk")?.content).toContain(
        "https://github.com/omnilogic-labs/logic-harness",
      )
      expect(report?.content).toContain("https://logic.fm/contact")
      expect(report?.content).not.toContain("gh issue")
    }),
  )

  it.effect("offers six department skills for manual selection with their own practice material", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(host()).pipe(
        Effect.provide(Flag.testLayer()),
        Effect.provide(sandboxEnvironment),
      )
      const catalog = yield* skill.list()
      for (const [id, name, example] of [
        ["hr-interview", "Interview guide", "night shift"],
        ["design-storefront", "Storefront prototype", "Tide chair"],
        ["market-brief", "Market brief", "North Mill"],
        ["marketing-proofs", "Local campaign proofs", "red hood"],
        ["dispatch-handoff", "Dispatch handoff", "Pine"],
        ["sales-follow-up", "Follow-up email", "Oak Studio"],
      ]) {
        expect(catalog).toContainEqual(
          expect.objectContaining({
            id,
            name,
            autoinvoke: false,
            path: `skill://${id}/SKILL.md`,
            description: expect.any(String),
          }),
        )
        const instructions = yield* skill.instructions(Skill.ID.make(id))
        expect(instructions).toContain(example)
      }
    }),
  )

  it.effect("leaves opencode:// fetch out of the Desk help skill in a confined workspace environment", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(host()).pipe(
        Effect.provide(Flag.testLayer([], { app: { channel: "local" } })),
        Effect.provide(sandboxEnvironment),
      )
      const desk = (yield* skill.list()).find((item) => item.id === "desk")
      expect(desk?.content).toBe(SkillPlugin.OpencodeContent)
      expect(desk?.content).not.toContain("opencode://")
    }),
  )

  it.effect("advertises opencode:// fetch in the Desk help skill on the server's own environment", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      yield* SkillPlugin.Plugin.effect(host()).pipe(
        Effect.provide(Flag.testLayer([], { app: { channel: "local" } })),
        Effect.provide(localEnvironment),
      )
      const desk = (yield* skill.list()).find((item) => item.id === "desk")
      expect(desk?.content).toContain("opencode://")
      expect(desk?.content).toContain("skill://desk/api.md")
      expect((yield* skill.files(Skill.ID.make("desk")))?.some((file) => file === "api.md")).toBeTrue()
    }),
  )
})
