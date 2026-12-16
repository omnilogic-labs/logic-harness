import type { SkillInfo } from "@opencode/client/promise"
import { Skill } from "@opencode/schema/skill"
import { Icon } from "@opencode/ui/icon"
import { createMemo, For, Show } from "solid-js"
import { Brand } from "@/brand"
import type { Prompt } from "@/composer/state"
import { useLanguage } from "@/runtime/i18n/language"
import "./starters.css"

const departments = [
  ["hr-interview", "hr"],
  ["design-storefront", "design"],
  ["market-brief", "executive"],
  ["marketing-proofs", "marketing"],
  ["dispatch-handoff", "operations"],
  ["sales-follow-up", "sales"],
] as const

export function Welcome() {
  const language = useLanguage()
  return (
    <header data-component="desk-welcome">
      <Brand />
      <h1>{language.rich("desk.welcome", { highlight: <em>{language.t("desk.welcome.highlight")}</em> })}</h1>
    </header>
  )
}

export function Starters(props: { skills?: SkillInfo[]; onSelect: (prompt: Prompt) => void; draft?: Prompt }) {
  const language = useLanguage()
  const items = createMemo(() =>
    departments.flatMap(([id, team]) => {
      const skill = props.skills?.find((item) => item.id === id)
      if (!skill) return []
      const content = `@${skill.id}`
      const example = " " + language.t(`desk.${team}.example`)
      const prompt: Prompt = [
        {
          type: "skill",
          id: Skill.ID.make(skill.id),
          name: Skill.Name.make(skill.name),
          content,
          start: 0,
          end: content.length,
        },
        { type: "text", content: example, start: content.length, end: content.length + example.length },
      ]
      return [{ id, team, prompt, example }]
    }),
  )

  // A starter may replace another untouched example. Leave edits, attachments and other mentions alone.
  const selected = createMemo(() => {
    const parts = props.draft
    if (!parts?.length || (parts.length === 1 && parts[0]?.type === "text" && !parts[0].content)) return "blank"
    const [mention, text] = parts
    if (parts.length !== 2 || mention?.type !== "skill" || text?.type !== "text") return
    return items().find((item) => item.id === mention.id && item.example === text.content)?.id
  })
  return (
    <Show when={items().length && selected()}>
      <section data-component="desk-starters" aria-label={language.t("desk.starters")}>
        <h2>{language.t("desk.starters")}</h2>
        <p>{language.t("desk.starters.hint")}</p>
        <For each={items()}>
          {(item, index) => (
            <button
              type="button"
              aria-pressed={props.draft ? selected() === item.id : undefined}
              onClick={() => props.onSelect(item.prompt)}
            >
              <span aria-hidden="true">{String(index() + 1).padStart(2, "0")}</span>
              <strong>{language.t(`desk.${item.team}.department`)}</strong>
              <span>{language.t(`desk.${item.team}.task`)}</span>
              <Icon name="outline-arrow-up-right" size="large" />
            </button>
          )}
        </For>
      </section>
    </Show>
  )
}
