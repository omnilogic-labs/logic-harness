import type { ComponentProps } from "solid-js"
import { Wordmark } from "../typography/wordmark/wordmark"

import { markPath } from "./mark"

export const Mark = (props: { class?: string }) => (
  <svg data-component="logo-mark" aria-hidden="true" class={props.class} viewBox="0 0 100 100" fill="currentColor">
    <path d={markPath} />
  </svg>
)

export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => (
  <svg
    ref={props.ref}
    data-component="logo-splash"
    aria-hidden="true"
    class={props.class}
    viewBox="0 0 100 100"
    fill="var(--desk-mark, #eb4a1e)"
  >
    <path d={markPath} />
  </svg>
)

export const Logo = (props: { class?: string }) => <Wordmark class={props.class} fade={false} muted={false} />
