import { useDialog } from "@opencode/ui/context/dialog"
import { Icon } from "@opencode/ui/icon"
import { ProviderIcon } from "@opencode/ui/provider-icon"
import { Show } from "solid-js"
import { useProviders } from "@/providers/catalog/providers"
import type { ModelSelection } from "@/providers/models/selection"
import { useLanguage } from "@/runtime/i18n/language"
import { usePlatform } from "@/runtime/platform/platform"
import { showToast } from "@/shell/notifications/toast"
import { chatGPTBrowser } from "./chatgpt"

export function ConnectChatGPT(props: { directory?: string; selection?: ModelSelection; onDone?: () => void }) {
  const providers = useProviders(() => props.directory)
  const language = useLanguage()
  const platform = usePlatform()
  const dialog = useDialog()

  const open = () => {
    if (providers.anyConnection() !== false) return

    const directory = props.directory

    const chatgpt = chatGPTBrowser(platform, language.t("desk.chatgpt.opening"))

    void import("./dialog")
      .then(({ DialogConnectProvider }) =>
        dialog.show(
          () => (
            <DialogConnectProvider
              chatgpt={chatgpt}
              standalone
              directory={directory}
              defaultLocation={directory === undefined}
              selection={props.selection}
              onDone={props.onDone}
            />
          ),
          chatgpt.close,
        ),
      )
      .catch(() => {
        chatgpt.close()
        showToast({ variant: "error", title: language.t("desk.chatgpt.unavailable") })
      })
  }

  return (
    <Show when={providers.anyConnection() === false}>
      <button
        type="button"
        data-action="connect-chatgpt"
        class="inline-flex min-h-11 max-w-full items-center gap-2.5 rounded-lg bg-v2-text-text-base px-4 py-2 text-start text-[15px] font-[530] leading-5 tracking-[-0.02em] text-v2-background-bg-base transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--desk-orange)]"
        onClick={open}
      >
        <ProviderIcon id="openai" class="!size-5 shrink-0" aria-hidden="true" />
        {language.t("desk.chatgpt.connect")}
        <Icon name="outline-arrow-up-right" size="large" />
      </button>
    </Show>
  )
}
