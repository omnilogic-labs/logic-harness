import { resolveIdentity } from "../src/main/identity"
import { resolveChannel } from "./utils"

const arg = process.argv[2]

const channel = arg === "dev" || arg === "beta" || arg === "prod" ? arg : resolveChannel()

const identity = resolveIdentity(channel, true)

const summary = `AI assistant by Logic${channel !== "prod" ? ` (${channel})` : ""}`

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<component type="desktop-application">
  <id>${identity.appID}</id>

  <metadata_license>CC0-1.0</metadata_license>
  <project_license>MIT</project_license>

  <name>${identity.appName}</name>
  <summary>${summary}</summary>

  <developer id="fm.logic">
    <name>Logic</name>
  </developer>

  <description>
    <p>
      Desk by Logic helps you work with files and run tasks using your choice of AI model.
    </p>
  </description>

  <launchable type="desktop-id">${identity.appID}.desktop</launchable>

  <content_rating type="oars-1.1" />

  <url type="homepage">https://logic.fm</url>
  <url type="help">https://logic.fm/contact</url>
</component>
`

await Bun.write(`resources/${identity.appID}.metainfo.xml`, xml)

console.log(`Generated metainfo for ${channel} at resources/${identity.appID}.metainfo.xml`)
