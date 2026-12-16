import type { IntegrationInfo } from "@opencode/client/promise"
import type { Platform } from "@/runtime/platform/platform"

export const chatGPTMethod = "chatgpt-token-sharing"

// The built-in integration can list only an API key while its sign-in plugin is starting.
// Retry this read, never the request that creates an authorization attempt.
export async function chatGPTCatalog(load: (signal: AbortSignal) => Promise<IntegrationInfo>, signal: AbortSignal) {
  const limit = AbortSignal.any([signal, AbortSignal.timeout(8_000)])

  for (const delay of [0, 150, 300, 600, 1_000, 1_500, 2_000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay))

    if (limit.aborted) return

    const integration = await load(limit).catch(() => undefined)

    if (!integration || integration.id !== "openai") continue

    const method = integration.methods.find((method) => method.type === "oauth" && method.id === chatGPTMethod)

    if (method && method.type === "oauth") return { integration, methods: [method] }
  }
}

// Opening a tab after a cold catalog read loses the browser's click permission. Reserve it
// during the click and drop the opener before handing navigation to the sign-in page.
export function chatGPTBrowser(platform: Platform, message: string) {
  const prepare = () => {
    if (platform.platform !== "web") return

    const tab = window.open("about:blank", "_blank")

    if (!tab) return

    tab.opener = null
    tab.document.title = message
    tab.document.body.textContent = message

    return tab
  }

  let pending = prepare()

  const close = () => {
    pending?.close()
    pending = undefined
  }

  return {
    close,
    prepare() {
      close()
      pending = prepare()
    },
    open(url: string) {
      if (!URL.canParse(url) || new URL(url).protocol !== "https:") {
        close()

        return false
      }

      if (platform.openBrowser) return platform.openBrowser(url)

      if (platform.platform !== "web") {
        platform.openExternal(url)

        return true
      }

      const tab = pending

      pending = undefined

      if (!tab || tab.closed) return false

      tab.location.replace(url)

      return true
    },
  }
}
