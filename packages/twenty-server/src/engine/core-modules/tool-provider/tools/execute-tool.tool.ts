import { isNonEmptyString } from '@sniptt/guards';
import { jsonSchema } from 'ai';
import { type JSONSchema7 } from 'json-schema';
import {
  PROPOSE_TOOL_CALL_TOOL_NAME,
  requiresSensitiveActionConfirmation,
  type SensitiveToolDescriptorMeta,
} from 'twenty-shared/ai';
import { isDefined } from 'twenty-shared/utils';
import { z } from 'zod';

import { type ToolRegistryService } from 'src/engine/core-modules/tool-provider/services/tool-registry.service';
import { type ToolContext } from 'src/engine/core-modules/tool-provider/types/tool-context.type';
import { type ToolOutputTransformOptions } from 'src/engine/core-modules/tool-provider/types/tool-output-transform-options.type';
import { type ToolOutput } from 'src/engine/core-modules/tool/types/tool-output.type';

export const EXECUTE_TOOL_TOOL_NAME = 'execute_tool';

const executeToolInputZodSchema = z.object({
  toolName: z.string().describe('Tool name, as confirmed by learn_tools.'),
  arguments: z
    .record(z.string(), z.unknown())
    .describe('Arguments matching the schema returned by learn_tools.'),
});

export type ExecuteToolInput = z.infer<typeof executeToolInputZodSchema>;

export const executeToolInputSchema = jsonSchema<ExecuteToolInput>(
  () => {
    const schema = z.toJSONSchema(executeToolInputZodSchema, {
      target: 'draft-7',
      io: 'input',
    }) as JSONSchema7;

    schema.additionalProperties = false;

    return schema;
  },
  {
    validate: async (value) => {
      const result = await z.safeParseAsync(executeToolInputZodSchema, value);

      return result.success
        ? { success: true, value: result.data }
        : { success: false, error: result.error };
    },
  },
);

// All invocations route through the registry — there is no fast path for
// preloaded or native tools. Native tools are exposed to the model directly
// via the top-level ToolSet passed to streamText, not through this meta-tool.
export const createExecuteToolTool = (
  toolRegistry: Pick<ToolRegistryService, 'resolveAndExecute'>,
  context: ToolContext,
  options?: ToolOutputTransformOptions & {
    isToolAllowed?: (toolName: string) => boolean;
    requireConfirmationForSensitiveTools?: boolean;
    getToolMetadata?: (
      toolName: string,
    ) => SensitiveToolDescriptorMeta | undefined;
    onSensitiveToolBlocked?: (params: {
      toolName: string;
      reason?: string;
      context: ToolContext;
    }) => void;
  },
) => ({
  description:
    'Execute a tool by name with arguments. Call learn_tools first to discover the required input schema.',
  inputSchema: executeToolInputSchema,
  execute: async (parameters: ExecuteToolInput): Promise<ToolOutput> => {
    if (!isNonEmptyString(parameters?.toolName)) {
      return {
        success: false,
        message: 'Tool name is required',
        error:
          'Tool name is required. Pass the tool name confirmed by learn_tools as toolName.',
      };
    }

    const { toolName, arguments: args = {} } = parameters;

    if (toolName !== toolName.trim()) {
      return {
        success: false,
        message: 'Tool name must not contain leading or trailing whitespace',
        error:
          'Invalid tool name format: remove leading or trailing whitespace before calling execute_tool.',
      };
    }

    if (toolName.toLowerCase() === EXECUTE_TOOL_TOOL_NAME) {
      return {
        success: false,
        message: `Tool "${toolName}" cannot be invoked recursively`,
        error: `Tool "${EXECUTE_TOOL_TOOL_NAME}" cannot invoke itself.`,
      };
    }

    const isToolAllowed = options?.isToolAllowed?.(toolName);

    if (isDefined(isToolAllowed) && !isToolAllowed) {
      return {
        success: false,
        message: `Tool "${toolName}" is not available`,
        error: `Tool "${toolName}" is not available in this context and cannot be called here. Do not retry it.`,
      };
    }

    if (options?.requireConfirmationForSensitiveTools) {
      const descriptorMeta = options.getToolMetadata?.(toolName);
      const classification = requiresSensitiveActionConfirmation(
        toolName,
        descriptorMeta,
      );

      if (
        classification.requiresConfirmation &&
        context.approvedToolName !== toolName
      ) {
        options.onSensitiveToolBlocked?.({
          toolName,
          reason: classification.reason,
          context,
        });

        return {
          success: false,
          message: `Tool "${toolName}" requires user confirmation`,
          error: `Tool "${toolName}" (${classification.reason}) requires explicit user confirmation: propose it with ${PROPOSE_TOOL_CALL_TOOL_NAME} and wait for approval.`,
        };
      }
    }

    return toolRegistry.resolveAndExecute(toolName, args, context, {
      shouldAddChatReferences: options?.shouldAddChatReferences,
      compactOutput: options?.compactOutput,
      spillLargeOutput: options?.spillLargeOutput,
    });
  },
});
