# Claude ACP for Jaz

Based on [v0.118.0](https://github.com/agentclientprotocol/claude-agent-acp/releases/tag/v0.118.0).
Resume, external switches in both protocols and capability lookup use reported IDs.
Fuzzy matching remains available for user preferences.
Usage accepts a missing context suffix and an unambiguous date omission. Different releases
keep their own context windows.

Background terminal exits follow upstream. Claude Code reports no structured exit code for
background commands. A number in a notification can belong to the command text.

## Cancel after a folded task notification

Claude Code can fold a prompt and then a background task's notification into the running turn.
The notification has an echo and no lifecycle frames of its own. Upstream takes it for the
turn's command, so a `session/cancel` then never reported `idle`. In ACP v2 the end of the
prompt that started the cycle now ends the turn too. Drop the patch once upstream does the same.

## Quick replies in ACP v2

Clients offer `capabilities._meta["claudeCode.quickReply"] = true` in `initialize`.
The adapter confirms the flag in its response `_meta`. Clients opt in per `session/prompt`
with that same field. Only a busy prompt at priority `next`
with one nonempty text block up to 4,000 characters qualifies. Slash commands are excluded.
The original prompt keeps its content, priority and acknowledgement at insertion.

The adapter sends such a prompt with `quick_reply: true` to a CLI that advertises
`quick_reply_v1`, as the bundled one does. Claude Code writes the reply and controls the wait.
With another CLI the prompt steers as usual. ACP v1 is unchanged.

An early answer is one `agent_message_chunk` with a separate `messageId` and
`_meta["claudeCode.quickReplyTo"]` set to the pending prompt's id. Insertion,
cancellation or a newer opted-in message ends the wait. Duplicate, synthetic and late
replies are ignored. All prompts stay queued in order.

## Release Standalone

Set the fork version in `package.json` and `package-lock.json`. Dispatch
[Release Standalone](../.github/workflows/release-standalone.yml) on the fork branch.
It runs upstream's checks, binary builder and smoke test. The Linux x64 archive contains
`claude-agent-acp` and its bundled `claude`. Only enabling `publish` creates a GitHub release.
The package is private and the upstream publishing workflows live outside `.github/workflows`.
