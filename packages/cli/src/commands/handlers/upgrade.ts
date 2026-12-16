import { Console } from "effect"
import { Commands } from "../commands"
import { Runtime } from "../../framework/runtime"

export default Runtime.handler(Commands.commands.upgrade, () =>
  Console.log(
    "Download Desk by Logic from https://github.com/omnilogic-labs/logic-harness/releases and extract it into a new folder.",
  ),
)
