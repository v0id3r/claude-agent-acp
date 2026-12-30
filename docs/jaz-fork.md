# Claude ACP for Jaz

Based on [v0.119.0](https://github.com/agentclientprotocol/claude-agent-acp/releases/tag/v0.119.0).
Agent SDK 0.3.354 bundles Claude Code 2.1.354 for Opus and Sonnet 5.6.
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

A CLI advertising `quick_reply_v1` handles `quick_reply: true` itself. Otherwise a CLI
advertising `side_question_hooks_v1` can answer a separate `side_question` before the
main turn takes the message. This can incur an extra model call. The adapter uses the
SDK's untyped control request because `askSideQuestion` omits the prompt's `message_uuid`.
The shared id lets Claude Code include the answer when it delivers the queued message.
Claude Code controls the wait. In a local test with CLI 2.1.347, a slow side request
held up the next model call for up to about four seconds after a shell command finished.

An early answer is one `agent_message_chunk` with a separate `messageId` and
`_meta["claudeCode.quickReplyTo"]` set to the pending prompt's id. Insertion or
cancellation ends the wait. Duplicate, synthetic and late replies are ignored.
When a newer opted-in message arrives, it supersedes the pending quick reply.
Both original messages stay queued in order.
Unsupported CLIs and failed side requests leave normal steering in place. ACP v1 is unchanged.

## Release Standalone

Set the fork version in `package.json` and `package-lock.json`. Dispatch
[Release Standalone](../.github/workflows/release-standalone.yml) on the fork branch.
It runs upstream's checks, binary builder and smoke test. The Linux x64 archive contains
`claude-agent-acp` and its bundled `claude`. Only enabling `publish` creates a GitHub release.
The package is private and the upstream publishing workflows live outside `.github/workflows`.
