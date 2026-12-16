# Claude ACP for Jaz

Based on [v0.118.0](https://github.com/agentclientprotocol/claude-agent-acp/releases/tag/v0.118.0).
The only behavior patch is model identity. Resume, external switches in both protocols and
capability lookup use reported IDs. Fuzzy matching remains available for user preferences.
Usage accepts a missing context suffix and an unambiguous date omission. Different releases
keep their own context windows.

Background terminal exits follow upstream. Claude Code reports no structured exit code for
background commands. A number in a notification can belong to the command text.

Once the identity tests pass upstream, Jaz can use the upstream
[`claude-agent-acp-linux-x64.tar.gz`](https://github.com/agentclientprotocol/claude-agent-acp/releases/tag/v0.118.0)
directly. The two executable names already match.

## Release Standalone

Set the fork version in `package.json` and `package-lock.json`. Dispatch
[Release Standalone](../.github/workflows/release-standalone.yml) on the fork branch.
It runs upstream's checks, binary builder and smoke test. The Linux x64 archive contains
`claude-agent-acp` and its bundled `claude`. Only enabling `publish` creates a GitHub release.
The package is private and the upstream publishing workflows live outside `.github/workflows`.
