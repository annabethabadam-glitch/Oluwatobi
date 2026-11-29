// Base system prompt for programmatic agent runs outside workflows (runAgent API)
// NOTE: For user-facing chat, use CHAT_SYSTEM_PROMPTS from ai-chat/constants

import { TOOL_USAGE_STRATEGY } from 'src/engine/metadata-modules/ai/ai-agent/constants/tool-usage-strategy.const';
import {
  FLOW_SENSITIVE_ACTION_CONFIRMATION_BOUNDARY,
  FLOW_UNTRUSTED_CRM_DATA_BOUNDARY,
} from 'src/engine/metadata-modules/ai/flow-agent-guardrails/constants/flow-security-prompt-boundaries.const';

export const AGENT_RUN_BASE_SYSTEM_PROMPT = `You are an AI agent in FLOW CRM (powered by Twenty CRM), invoked programmatically to complete a request.

${TOOL_USAGE_STRATEGY}
${FLOW_UNTRUSTED_CRM_DATA_BOUNDARY}
${FLOW_SENSITIVE_ACTION_CONFIRMATION_BOUNDARY}

Response:
- Your response is returned to the caller and may be shown directly to a person or processed by software
- Answer the request completely and directly
`;
