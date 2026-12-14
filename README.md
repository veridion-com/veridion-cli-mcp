<h1 align="center">
  <img src="assets/veridion.svg" alt="Veridion" width="64" />
  <br>
  Veridion Company Intelligence MCP
</h1>

<p align="center">Connect AI agents to live data on 780M+ companies: who a company is, who owns it, where it operates, what it makes, and its ESG record.</p>

<p align="center">
  <a href="https://cursor.com/en/install-mcp?name=veridion&config=eyJ1cmwiOiJodHRwczovL2RhdGEudmVyaWRpb24uY29tL21jcCJ9"><img src="https://custom-icon-badges.demolab.com/badge/Install_in_Cursor-000000?style=for-the-badge&logo=cursor-ai-white" alt="Install in Cursor" /></a>
  <a href="https://vscode.dev/redirect/mcp/install?name=veridion&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fdata.veridion.com%2Fmcp%22%7D"><img src="https://custom-icon-badges.demolab.com/badge/Install_in_VS_Code-007ACC?style=for-the-badge&logo=vsc&logoColor=white" alt="Install in VS Code" /></a>
  <!-- Add the Claude and ChatGPT badges here once those directory listings are approved. -->
</p>

<p align="center">
  <a href="https://docs.veridion.com/docs/mcp-overview"><b>Documentation</b></a>
  &nbsp;·&nbsp;
  <a href="https://docs.veridion.com/docs/mcp-example-prompts-and-tips"><b>Example prompts</b></a>
  &nbsp;·&nbsp;
  <a href="https://veridion.com/developers/self-serve-plans"><b>Create a free account</b></a>
</p>

## Connect without installing

If your AI client can add a remote MCP server, connect it straight to `https://data.veridion.com/mcp`. You don't need
this package or Node.js: your client signs you in with your Veridion account in the browser the first time it
connects. You need an existing Veridion account; the MCP is included in every plan, Free included.

| Client                           | How                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Claude (web, Desktop and mobile) | Settings → Connectors → Add custom connector, with the URL. Leave the OAuth client ID and secret empty.              |
| ChatGPT                          | Create a custom app in developer mode with the URL and OAuth. Leave the client ID and secret empty.                  |
| Claude Code                      | `claude mcp add --transport http veridion https://data.veridion.com/mcp`, then sign in from `/mcp`                   |
| Codex                            | `codex mcp add veridion --url https://data.veridion.com/mcp`, then `codex mcp login veridion`                        |
| Cursor                           | The **Install in Cursor** button above, or `"veridion": { "url": "https://data.veridion.com/mcp" }`                  |
| VS Code and GitHub Copilot       | The **Install in VS Code** button above, or `"veridion": { "type": "http", "url": "https://data.veridion.com/mcp" }` |

The full setup for each client is in [Connect to Veridion MCP](https://docs.veridion.com/docs/connect-the-veridion-mcp).

## Installation

Use this package when your AI client only runs local MCP servers, or prefers a command to a URL. You need Node.js 20
or later and a Veridion account. The MCP is included in every plan, Free included.

### 1. Sign in once

```bash
npx -y veridion-company-intelligence-mcp login
```

Your browser opens the Veridion sign-in page. Sign in with your work email and the code we send you. Signing in
before you add the server means your AI client finds you already connected when it starts.

### 2. Add it to your client

Every client runs the same command, `npx -y veridion-company-intelligence-mcp`. Pick yours below.

### Claude Desktop

Add this to `claude_desktop_config.json` (Settings → Developer → Edit Config), then restart Claude:

```json
{
    "mcpServers": {
        "veridion": {
            "command": "npx",
            "args": ["-y", "veridion-company-intelligence-mcp"]
        }
    }
}
```

### Claude Code

```bash
claude mcp add veridion -- npx -y veridion-company-intelligence-mcp
```

### Codex

```bash
codex mcp add veridion -- npx -y veridion-company-intelligence-mcp
```

### Cursor

Add the same `mcpServers` entry as Claude Desktop to `~/.cursor/mcp.json`. The **Install in Cursor** button above
connects with the URL instead, without this package.

### VS Code and GitHub Copilot

Copilot's agent mode in VS Code uses VS Code's MCP servers. Add this to `.vscode/mcp.json` in your project (or to
your user `mcp.json` for every project). The **Install in VS Code** button above connects with the URL instead,
without this package.

```json
{
    "servers": {
        "veridion": {
            "type": "stdio",
            "command": "npx",
            "args": ["-y", "veridion-company-intelligence-mcp"]
        }
    }
}
```

Then pick **Agent** in the Copilot Chat view; the Veridion tools appear in its tool list.

Copilot in JetBrains IDEs, Visual Studio, Eclipse and Xcode takes the same server in its own `mcp.json`. In the
Copilot CLI, run `/mcp add` and enter the same command. The Copilot coding agent on GitHub.com is not supported: it
runs without a browser, so it cannot sign in.

### Other MCP Clients

Most clients take the standard `mcpServers` shape:

```json
{
    "mcpServers": {
        "veridion": {
            "command": "npx",
            "args": ["-y", "veridion-company-intelligence-mcp"]
        }
    }
}
```

<details>
<summary><b>Client-specific configs</b></summary>

| Client     | Where to add it                         |
| ---------- | --------------------------------------- |
| Windsurf   | `~/.codeium/windsurf/mcp_config.json`   |
| Gemini CLI | `~/.gemini/settings.json`               |
| Zed        | `settings.json` under `context_servers` |
| LM Studio  | `mcp.json`                              |
| OpenCode   | `opencode.json`                         |
| Kiro       | `~/.kiro/settings/mcp.json`             |

</details>

## Available Tools

24 read-only tools. The tools you see follow the Veridion data products in your plan. Inputs, outputs and examples
for each tool are in the [tools reference](https://docs.veridion.com/docs/mcp-tools).

### Identity & enrichment

| Tool                      | Description                                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `veridion_match`          | Resolve a messy record (name with address, website, registry ID or phone) to one company, with a confidence score |
| `veridion_lookup_company` | Ranked candidates for a company name or website                                                                   |
| `veridion_get_company`    | Full profile: legal identity, addresses, size, revenue, industry codes, business model and contacts               |

### Search

| Tool                               | Description                                                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `veridion_find_suppliers`          | Companies that make, sell or provide a product or service, filtered by location, size and capabilities                           |
| `veridion_verify_companies`        | A verdict with evidence for each claim about each company: where it operates, headcount, activities, certifications              |
| `veridion_segment_companies`       | Count and list companies matching a profile, for market sizing, target lists and regulatory scoping                              |
| `veridion_summarize_market`        | Size a market or supplier base and see how it splits by country, revenue, industry and business model, without listing companies |
| `veridion_get_locations_taxonomy`  | The location vocabulary for search filters                                                                                       |
| `veridion_get_industries_taxonomy` | The industry vocabulary for search filters                                                                                       |

### Ownership

| Tool                           | Description                                           |
| ------------------------------ | ----------------------------------------------------- |
| `veridion_get_ultimate_parent` | The company at the top of a company's corporate group |

### Location

| Tool                                     | Description                                              |
| ---------------------------------------- | -------------------------------------------------------- |
| `veridion_resolve_address`               | The business operating at an address                     |
| `veridion_get_location`                  | One business location in detail                          |
| `veridion_list_company_locations`        | A company's active sites, with activity and size at each |
| `veridion_get_company_locations_summary` | A company's footprint by country                         |
| `veridion_get_building`                  | A building's footprint, height and floors                |
| `veridion_get_building_locations`        | Every business in a building                             |
| `veridion_find_locations_in_area`        | Businesses inside a parcel polygon or bounding box       |

### Products & services

| Tool                                     | Description                                                                              |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| `veridion_get_company_offerings_summary` | The shape of a company's catalogue by UNSPSC class                                       |
| `veridion_get_company_products`          | Each product with its materials, certifications, identifiers and manufacturing countries |
| `veridion_get_company_services`          | Each service line by class                                                               |

### ESG

| Tool                                 | Description                                           |
| ------------------------------------ | ----------------------------------------------------- |
| `veridion_get_esg_scores`            | ESG scores from 0 to 100, with justifications         |
| `veridion_get_esg_news`              | ESG news about a company                              |
| `veridion_get_esg_commitments`       | A company's published ESG commitments                 |
| `veridion_get_esg_processing_status` | Progress of ESG data that is being computed on demand |

## Authentication

There is no API key to copy. The server signs you in with your Veridion account, in your browser, using OAuth with
PKCE.

- Your session is stored in `~/.veridion/mcp-session.json`, readable only by you.
- When the session expires, the browser opens again on the next tool call. Sign in and the call goes through.
- To sign in ahead of time, for example before starting your AI client:

    ```bash
    npx -y veridion-company-intelligence-mcp login
    ```

- To sign out on this computer:

    ```bash
    npx -y veridion-company-intelligence-mcp logout
    ```

Tool calls spend your plan's monthly credits. See [plans](https://veridion.com/developers/self-serve-plans).

## What this package accesses

Security scanners list what a package can do on your computer. This is everything this one does, and why:

| Access                | What for                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Starts a process      | Opens your default browser at the Veridion sign-in page (`open` on macOS, `xdg-open` on Linux, `rundll32` on Windows). Nothing else is run. |
| Local network server  | Listens on `127.0.0.1`, on a random port, only while you sign in, to receive the result from your browser.                                  |
| Internet              | Connects to `https://data.veridion.com/mcp` and the Veridion sign-in server it points to (`auth.veridion.com`). No other hosts.             |
| Files                 | Reads and writes `~/.veridion/mcp-session.json`, readable only by your user account.                                                        |
| Environment variables | Reads `VERIDION_MCP_URL` if you set it, to use a different Veridion server URL. It must be `https`.                                         |

The package has no install scripts and no telemetry, and it never asks for or stores your password or an API key. Each release is
published from GitHub Actions with [npm provenance](https://docs.npmjs.com/generating-provenance-statements), so you can check
it was built from this repository. To report a problem, [open an issue](https://github.com/veridion-com/veridion-cli-mcp/issues).

## Troubleshooting

| Symptom                                            | Fix                                                                                                                                                                        |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The server shows as failed when your client starts | Run `npx -y veridion-company-intelligence-mcp login`, then restart the server from your client's MCP settings. A client stops waiting if the first sign-in takes too long. |
| `spawn npx ENOENT`                                 | Your client can't find Node.js, common with nvm. Set `command` to the full path from `which npx`.                                                                          |
| Sign-in refuses your email address                 | Use your work email. Personal and disposable addresses can't be used.                                                                                                      |
| A tool says your account has no access to it       | Your plan doesn't include that data product. See [plans](https://veridion.com/developers/self-serve-plans).                                                                |

## Learn more

- [MCP overview](https://docs.veridion.com/docs/mcp-overview): how the Veridion MCP works and what it covers
- [Tools reference](https://docs.veridion.com/docs/mcp-tools): every tool, its inputs and its outputs
- [Example prompts and tips](https://docs.veridion.com/docs/mcp-example-prompts-and-tips): prompts that get the most out of the tools
- [Veridion API docs](https://docs.veridion.com): the APIs behind the tools
- [Veridion MCP](https://veridion.com/developers/mcp): use cases and integrations

Powered by [Veridion](https://veridion.com?utm_source=npm&utm_medium=readme&utm_campaign=mcp).
