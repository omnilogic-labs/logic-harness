# Desk by Logic

Desk is a local workspace for trying AI on everyday business tasks. Start with a fictional dispatch schedule, draft a sales follow-up, or turn an interview into a list of questions to check. The app includes six department skills with practice exercises in English.

## Download and open Desk

- **[Windows][windows]** — Right-click the download and choose **Extract All**. Open the folder and double-click **Start Desk.cmd**.
- **[Mac][mac]** — Double-click the download. Open the folder and double-click **Start Desk.command**.
- **[Linux][linux]** — Extract the download. Open its folder in Terminal, type `./logic-desk` and press **Enter**.

[windows]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-windows-x64.zip
[mac]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos.zip
[mac-arm]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-arm64.zip
[mac-intel]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-x64.zip
[linux]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-linux-x64.tar.gz

Your computer may show the launcher as **Start Desk**. If Windows or macOS blocks Desk or warns about an unverified publisher, check with your IT team.

Keep the window open. Desk opens in your browser and connects to this computer. Choose **Connect your ChatGPT account**, sign in with OpenAI and return to Desk.

If your browser doesn’t open, visit [127.0.0.1:4860](http://127.0.0.1:4860). If Desk asks for a **server password**, use the one in the launch window. To stop Desk, press **Ctrl+C** in that window.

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

## Technical details

### Compatibility and updates

The downloads include the runtime. Windows requires x64. The [combined Mac download][mac] selects the right build for your Mac when you open Desk. For a smaller download, choose [Apple silicon][mac-arm] or [Intel][mac-intel]. Linux requires x64 with glibc and AVX2, including compatible WSL2 installations. The Windows executable is unsigned. The Mac executables use ad hoc signatures and have no Apple notarization.

Keep the extracted folder together. To update, stop Desk, extract the new download into a separate folder and start it. Refresh any open Desk tabs.

### Verify a download

Save the matching SHA-256 file beside the download. Open a terminal in that folder.

- [Windows checksum][windows-sum] — In PowerShell, run `(Get-FileHash .\logic-desk-windows-x64.zip -Algorithm SHA256).Hash`. Compare the result with the first 64 characters in the checksum file, ignoring letter case.
- [Combined Mac checksum][mac-sum] — Run `shasum -a 256 -c logic-desk-macos.zip.sha256`.
- [Apple silicon checksum][mac-arm-sum] — Run `shasum -a 256 -c logic-desk-macos-arm64.zip.sha256`.
- [Intel Mac checksum][mac-intel-sum] — Run `shasum -a 256 -c logic-desk-macos-x64.zip.sha256`.
- [Linux checksum][linux-sum] — Run `sha256sum -c logic-desk-linux-x64.tar.gz.sha256`.

[windows-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-windows-x64.zip.sha256
[mac-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos.zip.sha256
[mac-arm-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-arm64.zip.sha256
[mac-intel-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-macos-x64.zip.sha256
[linux-sum]: https://github.com/omnilogic-labs/logic-harness/releases/latest/download/logic-desk-linux-x64.tar.gz.sha256

If the checksum fails, discard the download and try again.

### Run from source

Use a POSIX shell, Git, Node.js 24 and [Bun](https://bun.sh/) 1.4.4.

```sh
git clone https://github.com/omnilogic-labs/logic-harness.git
cd logic-harness
ELECTRON_SKIP_BINARY_DOWNLOAD=1 bun install --frozen-lockfile
bun run start
```

The first start builds the web interface. Follow the same browser steps above. After editing or pulling UI changes, rebuild with `bun run build:desk` before starting again.

To build a download for your own computer, run `bun run pack:desk`. The archive and its SHA-256 checksum appear in `dist/`. Local builds use the package version with a `-logic.local` suffix. Release builds take their version from the `LOGIC_TAG` environment variable, for example `v2.5.1-logic.3`.

### Build and verify the Mac download

Build one ZIP per Mac architecture. You can run `bun run pack:desk` on each Mac or build both versions on an Intel Mac with these commands.

```sh
ELECTRON_SKIP_BINARY_DOWNLOAD=1 bun install --frozen-lockfile --os=darwin --cpu='*'
bun run pack:desk
LOGIC_MAC_ARCH=arm64 bun run pack:desk
```

With both ZIPs and their checksums in `dist/`, run `./script/combine-desk-macos.sh` on macOS. The release workflow checks both executables’ architecture, signature and contents, then launches the combined download on Intel. Each release includes all three Mac ZIPs and their checksums.

To test both ZIPs that support Apple silicon, run `gh workflow run logic-verify-mac.yml -f tag=v2.5.1-logic.3` with the release tag you want to check. For a successful dry run, add `-f run_id=RUN_ID` with its GitHub Actions run ID. This launch check runs separately from publication.

### Use the terminal

Open a terminal in the extracted folder. Run `./desk --help` on Mac or Linux, or `.\desk.cmd --help` in Windows PowerShell. Replace `--help` with `--standalone` to open a terminal session with a private server. The source checkout also includes `./desk`.

By default the terminal uses its own profile in the `terminal` subfolder of the settings folder below. If you set `LOGIC_HOME` globally, both launchers use that same folder. To keep the profiles separate, leave it unset or set a different path for each launcher. Connect your model provider in each profile you use.

### Local settings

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
