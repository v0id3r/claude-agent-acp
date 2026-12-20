import * as v2 from "@agentclientprotocol/sdk/experimental/v2/unstable";
import type {
  Query,
  SDKControlInitializeResponse,
  SDKUserMessage,
} from "@anthropic-ai/claude-agent-sdk";
import type { Logger } from "../logger.js";

export const quickReplyMeta = "claudeCode.quickReply";

export type QuickReplyFrame = {
  type: "system";
  subtype: "quick_reply";
  message_uuid: string;
  text: string;
  synthetic?: boolean;
};

// The SDK's askSideQuestion omits message_uuid. Claude Code uses that id to
// give the main turn the reply when it picks up the queued message.
type SideQuestion = {
  request?(
    request: { subtype: "side_question"; question: string; message_uuid: string },
    options: { signal: AbortSignal },
  ): Promise<{ response: { response: string | null; synthetic?: boolean } }>;
};

export function quickReplies(
  query: Query & SideQuestion,
  { capabilities }: SDKControlInitializeResponse & { capabilities?: string[] },
  logger: Logger,
) {
  const native = capabilities?.includes("quick_reply_v1");
  const ask =
    !native && capabilities?.includes("side_question_hooks_v1") && query.request?.bind(query);
  if (!native && !ask) return;
  return (
    prompt: v2.ContentBlock[],
    message: SDKUserMessage & { uuid: string; quick_reply?: true },
    reply: (text: string) => void,
  ) => {
    if (prompt.length !== 1 || !v2.ContentBlock.isText(prompt[0]) || prompt[0].text.length > 4000)
      return;
    const text = prompt[0].text.trim();
    if (!text || text.startsWith("/")) return;
    const controller = new AbortController();
    if (ask) {
      const question =
        "Work continues in the main conversation. Reply briefly in the user's language. " +
        "Answer questions and report progress from the current context. For a request or correction, " +
        "acknowledge the next step. Do not use tools, take action or claim work is complete.\n\n" +
        text;
      const { signal } = controller;
      const requestReply = async () => {
        try {
          const { response } = await ask(
            { subtype: "side_question", question, message_uuid: message.uuid },
            { signal },
          );
          if (!signal.aborted && !response.synthetic && response.response) reply(response.response);
        } catch {
          if (!signal.aborted) logger.error(`Quick reply unavailable for prompt ${message.uuid}`);
        }
      };
      void requestReply();
    } else message.quick_reply = true;
    return controller;
  };
}
