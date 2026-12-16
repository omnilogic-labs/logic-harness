import os from "os"
import path from "path"

const home = os.homedir()
const data = process.env.XDG_DATA_HOME || (home ? path.join(home, ".local", "share") : undefined)
const cache = process.env.XDG_CACHE_HOME || (home ? path.join(home, ".cache") : undefined)
const config = process.env.XDG_CONFIG_HOME || (home ? path.join(home, ".config") : undefined)
const state = process.env.XDG_STATE_HOME || (home ? path.join(home, ".local", "state") : undefined)

/** The XDG base directories that root opencode's global paths. */
export function roots(app: string) {
  // Desk runs in its own profile. Keep the desktop's XDG paths intact for browsers and other tools.
  const desk = process.env.LOGIC_DESK_HOME
  if (desk)
    return {
      data: path.join(desk, "data"),
      cache: path.join(desk, "cache"),
      config: path.join(desk, "config"),
      state: path.join(desk, "state"),
      tmp: path.join(desk, "tmp"),
    }

  return {
    data: path.join(data!, app),
    cache: path.join(cache!, app),
    config: path.join(config!, app),
    state: path.join(state!, app),
    tmp: path.join(os.tmpdir(), app),
  }
}
