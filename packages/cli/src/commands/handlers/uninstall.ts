import { Console } from "effect"
import { Commands } from "../commands"
import { Runtime } from "../../framework/runtime"

export default Runtime.handler(Commands.commands.uninstall, () =>
  Console.log(
    "Close Desk, run `./desk service stop` if the background service is running, then remove the extracted Desk bundle. Your sessions and settings are stored separately.",
  ),
)
