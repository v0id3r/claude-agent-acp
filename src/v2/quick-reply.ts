import * as v2 from "@agentclientprotocol/sdk/experimental/v2/unstable";
import type { SDKControlInitializeResponse } from "@anthropic-ai/claude-agent-sdk";

export const quickReplyMeta = "claudeCode.quickReply";

export type QuickReplyFrame = {
  type: "system";
  subtype: "quick_reply";
  message_uuid: string;
  text: string;
  synthetic?: boolean;
};

export function supportsQuickReplies({
  capabilities,
}: SDKControlInitializeResponse & { capabilities?: string[] }): boolean {
  return capabilities?.includes("quick_reply_v1") === true;
}

/** Whether the prompt is one short text and no slash command. */
export function qualifiesForQuickReply(prompt: v2.ContentBlock[]): boolean {
  if (prompt.length !== 1 || !v2.ContentBlock.isText(prompt[0])) return false;
  const { text } = prompt[0];
  return text.length <= 4000 && /^\s*[^\s/]/.test(text);
}
