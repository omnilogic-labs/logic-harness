import { TextAttributes } from "@opentui/core"
import { useTerminalDimensions } from "@opentui/solid"
import { Show } from "solid-js"
import { useTheme } from "../context/theme"
import { brand, mark } from "../logo"

export function Logo() {
  const theme = useTheme()
  const dimensions = useTerminalDimensions()
  return (
    <Show when={dimensions().height >= 12}>
      <box flexDirection="row" alignItems="center" gap={2}>
        <text fg={theme.text.base} selectable={false}>
          {mark.join("\n")}
        </text>
        <Show when={dimensions().width >= 25}>
          <text fg={theme.text.base} attributes={TextAttributes.BOLD} selectable={false}>
            {brand}
          </text>
        </Show>
      </box>
    </Show>
  )
}
