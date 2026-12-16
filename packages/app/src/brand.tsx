import { Mark } from "@opencode/ui/logo"
import { product } from "@/product"
import { useLanguage } from "@/runtime/i18n/language"
import "./brand.css"

export { Mark }

export function Brand() {
  const language = useLanguage()

  return (
    <div data-component="desk-brand" dir="ltr">
      <Mark />
      {language.rich("desk.brand", { name: <strong>{product}</strong> })}
    </div>
  )
}
