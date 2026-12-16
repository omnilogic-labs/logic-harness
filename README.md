# Desk by Logic

Desk is a local workspace for trying AI on everyday business tasks. Start with a fictional dispatch schedule, draft a sales follow-up, or turn an interview into a list of questions to check. The app includes six department skills with practice exercises in English.

## Start on Linux

Use a recent **Linux x64** system with glibc and AVX2, including a compatible WSL2 installation. The download includes the app and its runtime. You need a browser and an eligible ChatGPT account or another supported AI account.

1. Download [Desk for Linux x64](https://github.com/omnilogic-labs/logic-harness/releases/download/v2.5.1-logic.2/logic-desk-linux-x64.tar.gz) and its [checksum](https://github.com/omnilogic-labs/logic-harness/releases/download/v2.5.1-logic.2/logic-desk-linux-x64.tar.gz.sha256) into the same folder.
2. Open a terminal in that folder and run the following commands.

   ```sh
   sha256sum -c logic-desk-linux-x64.tar.gz.sha256 &&
     tar -xzf logic-desk-linux-x64.tar.gz &&
     cd logic-desk-linux-x64 &&
     ./logic-desk
   ```

3. Keep the terminal open. On supported desktops, Desk opens a browser tab and connects to this computer automatically. If no tab opens, go to [127.0.0.1:4860](http://127.0.0.1:4860). If Desk asks for a **server password**, use the one shown in the terminal for this launch.
4. Choose **Connect your ChatGPT account**. Sign in with OpenAI, review the request from **Desk by Logic**, then return to Desk. You can now open an example or start a new session.

Press **Ctrl+C** in the terminal to stop Desk. Next time, open the extracted folder and run `./logic-desk`. Keep the folder together. To update, stop Desk, download the new release into a separate folder and run it. Refresh any open Desk tabs.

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

The first start builds the web interface. Follow the same browser steps above. After editing or pulling UI changes, rebuild with `bun run build:desk` before starting again. To package the Linux download on Linux x64, run `bun run pack:desk`. The archive and checksum appear in `dist/`.

## Use the terminal

Both the download and the source checkout include `./desk`. Run `./desk --help` to see commands or `./desk --standalone` to open a terminal session with a private server. By default the terminal uses its own profile in `~/.local/share/logic-desk/terminal`. If you set `LOGIC_HOME` globally, both launchers use that same folder. To keep the profiles separate, leave it unset or set a different path for each launcher. Connect your model provider in each profile you use.

## Local settings

The launcher serves the browser app on this computer only. It runs a separate foreground server and disables upstream automatic updates. Scripts for upstream development remain in the repository. Use `./logic-desk` or `bun run start` for Desk.

| Setting              | Default                     | Purpose                                             |
| -------------------- | --------------------------- | --------------------------------------------------- |
| `LOGIC_WORKSPACE`    | `~/Logic Desk`              | Starting folder for drafts                          |
| `LOGIC_HOME`         | `~/.local/share/logic-desk` | Server settings, sessions and cache                 |
| `LOGIC_PORT`         | `4860`                      | Choose another port if the first is busy            |
| `LOGIC_OPEN_BROWSER` | `1`                         | Set to `0` to open the browser and connect manually |

Desk uses the manual connection steps when you start it over SSH, without a graphical desktop or with terminal output redirected.

For example, run `LOGIC_PORT=4861 ./logic-desk` and open the address printed in the terminal. The starting folder is a convenience. Tools have the access of the account running Desk.

## Credits

Logic maintains Desk independently as a fork of [OpenCode v2.5.1](https://github.com/anomalyco/opencode/tree/v2.5.1). The OpenCode team has no affiliation with Desk. The underlying engine, developer tools and protocol retain OpenCode names for compatibility.

The original [MIT license](LICENSE) and copyright notice are included. See **Settings → About → Third-party notices** in the app for additional credits.
