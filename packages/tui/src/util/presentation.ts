import { brand, mark } from "../logo"

const reset = "\x1b[0m"
const bold = "\x1b[1m"
const dim = "\x1b[90m"

export type SessionEpilogue = { readonly title: string; readonly sessionID?: string }

// Printed after the TUI closes.
export function epilogue(input: { readonly session?: SessionEpilogue; readonly updatedVersion?: string }) {
  if (!input.session?.sessionID && !input.updatedVersion) return
  const row = (label: string, value: string) => `  ${dim}${label.padEnd(10, " ")}${reset}${bold}${value}${reset}`
  return [
    ...mark.map((line, index) => `  ${line}${index === 1 ? `  ${bold}${brand}${reset}` : ""}`),
    "",
    ...(input.updatedVersion
      ? [`  ${dim}Run ${reset}${bold}desk${reset}${dim} to use ${reset}${bold}${input.updatedVersion}${reset}`, ""]
      : []),
    ...(input.session?.sessionID
      ? [row("Session", input.session.title), row("Continue", `desk -s ${input.session.sessionID}`), ""]
      : []),
  ].join("\n")
}
