import {
  type AiDataPolicy,
  PROPOSE_TOOL_CALL_TOOL_NAME,
  ToolCategory,
} from 'twenty-shared/ai';

import { type ToolRegistryService } from 'src/engine/core-modules/tool-provider/services/tool-registry.service';
import { EXECUTE_TOOL_TOOL_NAME } from 'src/engine/core-modules/tool-provider/tools';
import { type ToolContext } from 'src/engine/core-modules/tool-provider/types/tool-context.type';
import { AgentToolsetService } from 'src/engine/metadata-modules/ai/ai-agent-execution/services/agent-toolset.service';
import { type AiModelConfigService } from 'src/engine/metadata-modules/ai/ai-models/services/ai-model-config.service';
import { type RegisteredAiModel } from 'src/engine/metadata-modules/ai/ai-models/services/ai-model-registry.service';
import { type SkillService } from 'src/engine/metadata-modules/skill/skill.service';

const DEFAULT_AI_DATA_POLICY: AiDataPolicy = {
  requiredDataResidencyRegion: null,
  isZeroDataRetentionRequired: false,
  isProductImprovementDataSharingEnabled: false,
};

describe('AgentToolsetService', () => {
  const toolContext = {
    workspaceId: 'ws-1',
    userId: 'user-1',
    userWorkspaceId: 'u-ws-1',
    locale: 'en',
  } as ToolContext;

  const registeredModel = {
    modelId: 'openai/gpt-4o',
  } as RegisteredAiModel;

  const buildHarness = () => {
    const toolRegistry = {
      buildToolIndex: jest.fn().mockResolvedValue([
        {
          name: 'generate_sales_summary',
          description: 'Read-only pipeline summary',
          category: ToolCategory.DATABASE_CRUD,
        },
        {
          name: 'delete_one_opportunity',
          description: 'Delete one opportunity',
          category: ToolCategory.DATABASE_CRUD,
        },
        {
          name: 'http_request',
          description: 'Make external HTTP request',
          category: ToolCategory.ACTION,
        },
        {
          name: 'custom_flagged_action',
          description: 'Descriptor-flagged destructive tool',
          category: ToolCategory.ACTION,
          isDestructive: true,
        },
      ]),
      getToolsByName: jest.fn().mockResolvedValue({}),
      getToolsByCategories: jest.fn().mockResolvedValue({}),
      findCatalogEntry: jest.fn(),
      resolveAndExecute: jest
        .fn()
        .mockResolvedValue({ success: true, result: { ok: true } }),
    } as unknown as ToolRegistryService;

    const aiModelConfigService = {
      getNativeModelTools: jest.fn().mockReturnValue({}),
    } as unknown as AiModelConfigService;

    const skillService = {
      findFlatSkillsByNames: jest.fn().mockResolvedValue([]),
      findAllFlatSkills: jest.fn().mockResolvedValue([]),
    } as unknown as SkillService;

    return {
      service: new AgentToolsetService(
        toolRegistry,
        aiModelConfigService,
        skillService,
      ),
      toolRegistry,
    };
  };

  it('enforces confirmation on sensitive tools via execute_tool and exposes propose_tool_call when canAskHumans is true', async () => {
    const { service, toolRegistry } = buildHarness();

    const toolset = await service.build({
      registryAccess: {
        type: 'assistant',
        toolContext,
        excludedToolNames: new Set(),
        preloadedToolNames: [],
      },
      registeredModel,
      aiDataPolicy: DEFAULT_AI_DATA_POLICY,
      nativeToolOptions: {},
      canAskHumans: true,
    });

    expect(toolset.offeredPausingToolNames).toContain(
      PROPOSE_TOOL_CALL_TOOL_NAME,
    );

    const executeTool = toolset.tools[EXECUTE_TOOL_TOOL_NAME] as unknown as {
      execute: (input: {
        toolName: string;
        arguments: Record<string, unknown>;
      }) => Promise<{ success: boolean; error?: string }>;
    };

    const blocked = await executeTool.execute({
      toolName: 'delete_one_opportunity',
      arguments: { id: 'opp-1' },
    });

    expect(blocked.success).toBe(false);
    expect(blocked.error).toContain(PROPOSE_TOOL_CALL_TOOL_NAME);
    expect(toolRegistry.resolveAndExecute).not.toHaveBeenCalled();

    const readOnlyAllowed = await executeTool.execute({
      toolName: 'generate_sales_summary',
      arguments: { daysAhead: 30, limit: 25 },
    });

    expect(readOnlyAllowed.success).toBe(true);
    expect(toolRegistry.resolveAndExecute).toHaveBeenCalledTimes(1);

    const blockedHttp = await executeTool.execute({
      toolName: 'http_request',
      arguments: { url: 'https://example.com' },
    });

    expect(blockedHttp.success).toBe(false);

    const blockedDescriptorFlagged = await executeTool.execute({
      toolName: 'custom_flagged_action',
      arguments: {},
    });

    expect(blockedDescriptorFlagged.success).toBe(false);
    expect(blockedDescriptorFlagged.error).toContain('destructive_action');
  });

  it('strips sensitive tools from preloadedToolNames when canAskHumans is true', async () => {
    const { service, toolRegistry } = buildHarness();

    await service.build({
      registryAccess: {
        type: 'assistant',
        toolContext,
        excludedToolNames: new Set(),
        preloadedToolNames: [
          'generate_sales_summary',
          'delete_one_opportunity',
          'http_request',
          'custom_flagged_action',
        ],
      },
      registeredModel,
      aiDataPolicy: DEFAULT_AI_DATA_POLICY,
      nativeToolOptions: {},
      canAskHumans: true,
    });

    expect(toolRegistry.getToolsByName).toHaveBeenCalledWith(
      ['generate_sales_summary'],
      toolContext,
      expect.any(Object),
    );
  });

  it('also enforces confirmation for sensitive catalog tools when canAskHumans is true and omits propose_tool_call when false', async () => {
    const { service, toolRegistry } = buildHarness();

    const interactiveCatalogToolset = await service.build({
      registryAccess: {
        type: 'catalog',
        toolContext,
        categories: [ToolCategory.DATABASE_CRUD],
        excludedToolNames: [],
      },
      registeredModel,
      aiDataPolicy: DEFAULT_AI_DATA_POLICY,
      nativeToolOptions: {},
      canAskHumans: true,
    });

    const executeToolInteractive = interactiveCatalogToolset.tools[
      EXECUTE_TOOL_TOOL_NAME
    ] as unknown as {
      execute: (input: {
        toolName: string;
        arguments: Record<string, unknown>;
      }) => Promise<{ success: boolean; error?: string }>;
    };

    const blockedCatalogCall = await executeToolInteractive.execute({
      toolName: 'delete_one_opportunity',
      arguments: { id: 'opp-1' },
    });

    expect(blockedCatalogCall.success).toBe(false);
    expect(toolRegistry.resolveAndExecute).not.toHaveBeenCalled();

    const headlessToolset = await service.build({
      registryAccess: {
        type: 'catalog',
        toolContext,
        categories: [ToolCategory.DATABASE_CRUD],
        excludedToolNames: [],
      },
      registeredModel,
      aiDataPolicy: DEFAULT_AI_DATA_POLICY,
      nativeToolOptions: {},
      canAskHumans: false,
    });

    expect(headlessToolset.offeredPausingToolNames).not.toContain(
      PROPOSE_TOOL_CALL_TOOL_NAME,
    );

    const executeToolHeadless = headlessToolset.tools[
      EXECUTE_TOOL_TOOL_NAME
    ] as unknown as {
      execute: (input: {
        toolName: string;
        arguments: Record<string, unknown>;
      }) => Promise<{ success: boolean }>;
    };

    const headlessResult = await executeToolHeadless.execute({
      toolName: 'delete_one_opportunity',
      arguments: { id: 'opp-1' },
    });

    expect(headlessResult.success).toBe(true);
    expect(toolRegistry.resolveAndExecute).toHaveBeenCalledTimes(1);
  });
});
