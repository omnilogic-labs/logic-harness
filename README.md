# Desk by Logic

Desk is a local workspace for trying AI on everyday business tasks. Start with a fictional dispatch schedule, draft a sales follow-up, or turn an interview into a list of questions to check. The app includes six department skills with practice exercises in English.

## Download Desk

Choose your computer below. Each download includes the app and its runtime. You need a browser and an eligible ChatGPT account or another supported AI account.

| Computer               | Download                         | Checksum               |
| ---------------------- | -------------------------------- | ---------------------- |
| Windows x64            | [Windows ZIP][windows]           | [SHA-256][windows-sum] |
| Mac with Apple silicon | [Mac ZIP for Apple silicon][arm] | [SHA-256][arm-sum]     |
| Mac with Intel         | [Mac ZIP for Intel][intel]       | [SHA-256][intel-sum]   |
| Linux x64              | [Linux archive][linux]           | [SHA-256][linux-sum]   |

[windows]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-windows-x64.zip
[windows-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-windows-x64.zip.sha256
[arm]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-arm64.zip
[arm-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-arm64.zip.sha256
[intel]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-x64.zip
[intel-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-x64.zip.sha256
[linux]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-linux-x64.tar.gz
[linux-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-linux-x64.tar.gz.sha256

Windows and macOS may warn about an unverified publisher or block these downloads. The Windows app has no publisher signature and the Mac builds have no Apple notarization. If your computer blocks Desk, check with your IT team.

<details>
<summary>Check a Windows or Mac download</summary>

Save the matching SHA-256 file in the same folder as the ZIP. Open a terminal in that folder.

- **Windows** — In PowerShell, run `(Get-FileHash .\logic-desk-windows-x64.zip -Algorithm SHA256).Hash`. Compare the result with the first 64 characters in the SHA-256 file. Uppercase and lowercase letters are equivalent.
- **Mac** — Run `shasum -a 256 -c logic-desk-macos-arm64.zip.sha256`. On Intel, replace `arm64` with `x64`. Look for `OK`.

If the checksum fails, discard the ZIP and download it again.

</details>

### Windows

Right-click the ZIP file and choose **Extract All**. Open the extracted folder and double-click **Start Desk.cmd**. Windows may hide the `.cmd` extension.

### Mac

Choose **Apple menu → About This Mac**. If you see an Apple chip, choose the Apple silicon download. If you see an Intel processor, choose Intel. Double-click the ZIP file to extract it, then open the folder and double-click **Start Desk.command**.

### Linux

Use recent Linux x64 with glibc and AVX2, including a compatible WSL2 installation. Download the archive and its checksum to the same folder, open a terminal there and run these commands.

```sh
sha256sum -c logic-desk-linux-x64.tar.gz.sha256 &&
  tar -xzf logic-desk-linux-x64.tar.gz &&
  cd logic-desk-linux-x64 &&
  ./logic-desk
```

## Connect and start

1. Keep the launch window open. Desk opens a browser tab and connects to this computer automatically. If no tab opens, visit [127.0.0.1:4860](http://127.0.0.1:4860). If Desk asks for a **server password**, use the one shown in the launch window for this session.
2. Choose **Connect your ChatGPT account**. Sign in with OpenAI, review the request from **Desk by Logic**, then return to Desk. You can now open an example or start a new session.

To stop Desk, press **Ctrl+C** in the launch window. Keep the extracted folder together and use the same launcher next time. To update, stop Desk, extract the new download into a separate folder and start it. Refresh any open Desk tabs.

## Use ChatGPT

If the sign-in tab doesn’t open, choose **Open browser** in Desk. If you already use another account, you can add ChatGPT in **Settings → Providers → OpenAI**. Other AI services are available in **Settings → Providers**. Providers may charge for use and receive the text, files and tool results you send.

Eligible accounts can use this connection without an API key. Plan limits and workspace permissions apply. [OpenAI explains eligibility and usage controls](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites).

## Try a draft

In a new session, choose **Operations → Plan a delivery handoff** under **Try an example**. Review the draft and choose **Send**. Ask “What changes if the last leg takes ten minutes longer?” Compare the arrival time with the delivery window.

You can also type `@` in chat, select a skill from the menu and send **Try the example.**

| Department | Select in chat       | Work with                                     |
| ---------- | -------------------- | --------------------------------------------- |
| HR         | `@hr-interview`      | Interview evidence and open questions         |
| Design     | `@design-storefront` | A storefront prototype                        |
| C-Suite    | `@market-brief`      | A market decision and its supporting evidence |
| Marketing  | `@marketing-proofs`  | Campaign layouts and copy                     |
| Operations | `@dispatch-handoff`  | Delivery options and timing                   |
| Sales      | `@sales-follow-up`   | A customer follow-up draft                    |

[See all six examples and what to check](https://github.com/omnilogic-labs/logic-harness/blob/logic/DEPARTMENTS.md). Use only material you're authorized to share with your model provider. Desk can use tools that read or change files and run commands. Review requests and verify drafts before you act.

## Run from source

Use a POSIX shell, Git, Node.js 24 and [Bun](https://bun.sh/) 1.4.4.

```sh
git clone https://github.com/omnilogic-labs/logic-harness.git
cd logic-harness
ELECTRON_SKIP_BINARY_DOWNLOAD=1 bun install --frozen-lockfile
bun run start
```

The first start builds the web interface. Follow the same browser steps above. After editing or pulling UI changes, rebuild with `bun run build:desk` before starting again.

To build a download for your own computer, run `bun run pack:desk` on one of the four target platforms. The archive and its SHA-256 checksum appear in `dist/`. Local builds use the package version with a `-logic.local` suffix. Release builds take their version from the `LOGIC_TAG` environment variable, for example `v2.5.1-logic.3`.

## Use the terminal

Open a terminal in the extracted folder. Run `./desk --help` on Mac or Linux, or `.\desk.cmd --help` in Windows PowerShell. Replace `--help` with `--standalone` to open a terminal session with a private server. The source checkout also includes `./desk`.

By default the terminal uses its own profile in the `terminal` subfolder of the settings folder below. If you set `LOGIC_HOME` globally, both launchers use that same folder. To keep the profiles separate, leave it unset or set a different path for each launcher. Connect your model provider in each profile you use.

## Local settings

The launcher serves the browser app on this computer only. It runs a separate foreground server and disables upstream automatic updates. Scripts for upstream development remain in the repository. Use the included Desk launchers or run `bun run start` from source.

| Setting              | Default                     | Purpose                                             |
| -------------------- | --------------------------- | --------------------------------------------------- |
| `LOGIC_WORKSPACE`    | `~/Logic Desk`              | Starting folder for drafts                          |
| `LOGIC_HOME`         | `~/.local/share/logic-desk` | Server settings, sessions and cache                 |
| `LOGIC_PORT`         | `4860`                      | Choose another port if the first is busy            |
| `LOGIC_OPEN_BROWSER` | `1`                         | Set to `0` to open the browser and connect manually |

On Windows, the default workspace is `%USERPROFILE%\Logic Desk` and the settings folder is `%LOCALAPPDATA%\logic-desk`.

Desk uses the manual connection steps when you start it over SSH, without a graphical desktop or with terminal output redirected.

For example, run `LOGIC_PORT=4861 ./logic-desk` and open the address printed in the terminal. The starting folder is a convenience. Tools have the access of the account running Desk.

## Credits

Logic maintains Desk independently as a fork of [OpenCode v2.5.1](https://github.com/anomalyco/opencode/tree/v2.5.1). The OpenCode team has no affiliation with Desk. The underlying engine, developer tools and protocol retain OpenCode names for compatibility.

The original [MIT license](LICENSE) and copyright notice are included. See **Settings → About → Third-party notices** in the app for additional credits.
