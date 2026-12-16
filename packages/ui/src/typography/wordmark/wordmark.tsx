import { markPath } from "../../components/mark"
import { createUniqueId, type ComponentProps } from "solid-js"

export function Wordmark(
  props: Pick<ComponentProps<"svg">, "class"> & { fade?: boolean; muted?: boolean; outline?: boolean },
) {
  const mask = createUniqueId()
  const maskGradient = createUniqueId()

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 430 110"
      fill="none"
      classList={{
        [props.class ?? ""]: !!props.class,
        "overflow-visible [&_path]:[vector-effect:non-scaling-stroke]": props.outline,
      }}
    >
      <g opacity={props.muted === false ? 1 : 0.6} class="[[data-color-scheme=dark]_&]:opacity-100">
        <g mask={props.fade === false ? undefined : `url(#${mask})`}>
          <g
            opacity={props.muted === false ? 1 : 0.16 * 0.7}
            fill={props.outline ? "none" : "currentColor"}
            stroke={props.outline ? "currentColor" : undefined}
            stroke-width={props.outline ? 1 : undefined}
          >
            <path
              pathLength={props.outline ? 1 : undefined}
              transform="translate(0 5)"
              d={markPath}
              fill={props.outline ? "none" : "var(--desk-mark, #eb4a1e)"}
            />
            <path
              pathLength={props.outline ? 1 : undefined}
              fill-rule="evenodd"
              d="M122 6H158C190 6 208 24 208 55S190 104 158 104H122ZM143 24V86H157C176 86 186 76 186 55S176 24 157 24Z"
            />
            <path
              pathLength={props.outline ? 1 : undefined}
              fill-rule="evenodd"
              d="M284 72H234C235 84 241 91 252 91C259 91 264 88 266 83H284C281 97 269 106 251 106C228 106 214 91 214 67C214 44 229 28 250 28C273 28 284 44 284 65ZM234 59H265C264 49 259 43 250 43C241 43 235 49 234 59Z"
            />
            <path
              pathLength={props.outline ? 1 : undefined}
              d="M353 52H334C333 45 328 42 321 42C313 42 309 45 309 50C309 63 354 53 354 82C354 97 341 106 321 106C302 106 289 97 288 81H307C308 88 314 92 322 92C330 92 335 89 335 84C335 70 290 80 290 51C290 37 302 28 321 28C339 28 352 37 353 52Z"
            />
            <path
              pathLength={props.outline ? 1 : undefined}
              d="M362 6H382V60L405 30H428L400 62L430 104H406L386 76L382 81V104H362Z"
            />
          </g>
        </g>
      </g>
      <defs>
        <mask id={mask} style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="430" height="110">
          <rect width="430" height="110" fill={`url(#${maskGradient})`} />
        </mask>
        <linearGradient id={maskGradient} x1="215" y1="55" x2="215" y2="110" gradientUnits="userSpaceOnUse">
          <stop stop-color="white" stop-opacity="0.7" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}
