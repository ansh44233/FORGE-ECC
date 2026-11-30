# GitHub App listing

This is the copy and artwork for the public FORGE App page on GitHub
(https://github.com/apps/forge-workbench). GitHub does not read it from the
repository, so a maintainer pastes it into the App settings:

1. Open the App settings: Organization settings → Developer settings → GitHub Apps → FORGE Workbench → General.
2. Display information → upload `docs/github-app-logo.png` and set the badge background color to `#08090c`.
3. Paste the description below into **Description** (GitHub renders Markdown there).
4. Set **Homepage URL** to `https://forge-ecc.vercel.app/`.
5. Save changes. Don't change the App name: the URL slug and the `GITHUB_APP_SLUG` setting depend on it.

## Description (paste everything below the line)

---

## What FORGE Is

FORGE is the verified layer for AI coding agents. It gives Claude Code, Codex, Cursor, Gemini CLI and six more harnesses the same guard hooks, specialist agents, skills, rules and security checks, and it runs its own checks so "done" means done. The open-source CLI is MIT-licensed and runs on your machine.

## What the FORGE App Does

The App brings FORGE into your repositories without anyone installing anything locally.

- **Checks every pull request.** Each opened or updated pull request gets a FORGE check run with an explainable change-risk score and a FORGE Shield scan of agent settings, hooks, MCP servers, instruction files and workflows.
- **Sets a repository up for agents.** Comment `/forge analyze` and FORGE learns the repository, then opens a pull request with agents, skills, commands, rules and a repo-specific skill for the harnesses you choose.
- **Keeps that setup healthy.** `/forge doctor` reports missing or outdated files, and `/forge repair` refreshes them from the latest catalog without overwriting your edits.
- **Audits agent security on demand.** `/forge audit` posts a Shield review with every finding and its fix.
- **Scores risk where you review.** `/forge risk` on a pull request explains what makes the change risky and who should review it.

Nothing is merged for you. Every change arrives as a pull request you review.

## Control Center

Sign in at [forge-ecc.vercel.app/app](https://forge-ecc.vercel.app/app/) to see readiness scores, Shield findings, pull request risk, team memory and verified loop receipts for every repository where the App is installed.

## Open source

FORGE is MIT-licensed: [github.com/ansh44233/FORGE-ECC](https://github.com/ansh44233/FORGE-ECC). The Guard is scored in public on every commit: 73 of 73 dangerous commands caught, 1 of 49 safe commands wrongly stopped.
