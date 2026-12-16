/// <reference path="../markdown.d.ts" />

export * as SkillPlugin from "./skill.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Effect } from "effect"
import { AbsolutePath } from "../schema.js"
import { Skill } from "../skill.js"
import { Environment } from "../environment/index.js"
import { Flag } from "../flag.js"
import opencodeContent from "./skill/opencode.md" with { type: "text" }
import reportContent from "./skill/report.md" with { type: "text" }
import apiContent from "./skill/opencode-api.md" with { type: "text" }
import { files } from "./skill/opencode/api.js"
import interview from "./skill/hr-interview.md" with { type: "text" }
import storefront from "./skill/design-storefront.md" with { type: "text" }
import brief from "./skill/market-brief.md" with { type: "text" }
import proofs from "./skill/marketing-proofs.md" with { type: "text" }
import dispatch from "./skill/dispatch-handoff.md" with { type: "text" }
import followup from "./skill/sales-follow-up.md" with { type: "text" }

export const OpencodeContent = opencodeContent
export const ReportContent = reportContent

export const OpencodeDescription =
  "Get help using Desk by Logic, choosing a department skill, connecting a provider, configuring the app or troubleshooting a problem."
const REPORT_DESCRIPTION = "Draft feedback about a Desk problem for the user to review and send to Logic."

const departments = [
  {
    id: "hr-interview",
    name: "Interview guide",
    description: "HR · Turn an anonymized application into questions you can trace to exact quotes.",
    content: interview,
  },
  {
    id: "design-storefront",
    name: "Storefront prototype",
    description: "Design · Build a one-product page and try a simulated checkout.",
    content: storefront,
  },
  {
    id: "market-brief",
    name: "Market brief",
    description: "C-Suite · Compare two explanations for a market change against dated sources.",
    content: brief,
  },
  {
    id: "marketing-proofs",
    name: "Local campaign proofs",
    description: "Marketing · Compare crops and headlines for each local placement.",
    content: proofs,
  },
  {
    id: "dispatch-handoff",
    name: "Dispatch handoff",
    description: "Operations · Check two routes against delivery windows and draft a shift handoff.",
    content: dispatch,
  },
  {
    id: "sales-follow-up",
    name: "Follow-up email",
    description: "Sales · Draft a buyer email with one next step and check every commitment.",
    content: followup,
  },
]

export const Plugin = define({
  id: "opencode.skill",
  effect: Effect.fn(function* () {
    const environment = yield* Environment.Service
    // The API section and its files describe `opencode://` fetch, which only a local environment has.
    const api = environment.id === Environment.localID && (yield* Flag.enabled("opencode_api"))
    const skills = yield* Skill.Service
    // Skill.Service rather than ctx.skill, whose editor can't add a skill's files.
    yield* skills.transform((editor) => {
      editor.add(
        Skill.Info.make({
          id: Skill.ID.make("desk"),
          name: Skill.Name.make("Desk help"),
          description: OpencodeDescription,
          path: AbsolutePath.make("skill://desk/SKILL.md"),
          content: api ? `${OpencodeContent}\n${apiContent}` : OpencodeContent,
        }),
        api ? files : undefined,
      )
      editor.add(
        Skill.Info.make({
          id: Skill.ID.make("report"),
          name: Skill.Name.make("Report a Desk problem"),
          description: REPORT_DESCRIPTION,
          path: AbsolutePath.make("skill://report/SKILL.md"),
          content: ReportContent,
        }),
      )
      for (const item of departments) {
        editor.add(
          Skill.Info.make({
            id: Skill.ID.make(item.id),
            name: Skill.Name.make(item.name),
            description: item.description,
            autoinvoke: false,
            path: AbsolutePath.make(Skill.uri(item.id, Skill.manifest)),
            content: item.content,
          }),
        )
      }
    })
  }),
})
