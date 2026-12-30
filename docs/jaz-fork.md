# Claude ACP for Jaz

Based on upstream `main` at [79e1bc3](https://github.com/agentclientprotocol/claude-agent-acp/commit/79e1bc3),
[v0.120.1](https://github.com/agentclientprotocol/claude-agent-acp/releases/tag/v0.120.1) and the nine fixes after it.
Agent SDK 0.3.358 bundles Claude Code 2.1.358.

## Context window of the model that answered

Upstream takes the window from the `modelUsage` key with the longest common prefix, which can be
another release. Here the id has to match exactly, or once the context suffix is left out, or by
an unambiguous date omission. Without a match the last known window stays.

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
