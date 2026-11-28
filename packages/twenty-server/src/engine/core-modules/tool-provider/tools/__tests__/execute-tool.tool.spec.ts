import { createExecuteToolTool } from 'src/engine/core-modules/tool-provider/tools/execute-tool.tool';
import { type ToolContext } from 'src/engine/core-modules/tool-provider/types/tool-context.type';

describe('createExecuteToolTool', () => {
  const context = {} as ToolContext;

  const buildRegistry = () => ({
    resolveAndExecute: jest
      .fn()
      .mockResolvedValue({ success: true, result: {} }),
  });

  it('executes tools the predicate allows', async () => {
    const toolRegistry = buildRegistry();

    const executeTool = createExecuteToolTool(toolRegistry, context, {
      isToolAllowed: (toolName) => toolName === 'find_many_people',
    });

    const result = await executeTool.execute({
      toolName: 'find_many_people',
      arguments: {},
    });

    expect(toolRegistry.resolveAndExecute).toHaveBeenCalledTimes(1);
    expect(result.success).toBe(true);
  });

  it('refuses tools the predicate rejects without touching the registry', async () => {
    const toolRegistry = buildRegistry();

    const executeTool = createExecuteToolTool(toolRegistry, context, {
      isToolAllowed: (toolName) => toolName === 'find_many_people',
    });

    const result = await executeTool.execute({
      toolName: 'create_one_workflow',
      arguments: {},
    });

    expect(toolRegistry.resolveAndExecute).not.toHaveBeenCalled();
    expect(result.success).toBe(false);
  });

  it('refuses a call without a tool name without touching the registry', async () => {
    const toolRegistry = buildRegistry();

    const executeTool = createExecuteToolTool(toolRegistry, context);

    const result = await executeTool.execute({ arguments: {} } as never);

    expect(toolRegistry.resolveAndExecute).not.toHaveBeenCalled();
    expect(result.success).toBe(false);
  });

  it('executes any tool when no predicate is provided', async () => {
    const toolRegistry = buildRegistry();

    const executeTool = createExecuteToolTool(toolRegistry, context);

    const result = await executeTool.execute({
      toolName: 'find_many_people',
      arguments: {},
    });

    expect(toolRegistry.resolveAndExecute).toHaveBeenCalledTimes(1);
    expect(result.success).toBe(true);
  });

  it('blocks sensitive tools until approvedToolName matches when confirmation is required', async () => {
    const toolRegistry = buildRegistry();

    const executeTool = createExecuteToolTool(toolRegistry, context, {
      requireConfirmationForSensitiveTools: true,
    });

    const blocked = await executeTool.execute({
      toolName: 'delete_one_person',
      arguments: { id: 'person-1' },
    });

    expect(blocked.success).toBe(false);
    expect(blocked.error).toContain('propose_tool_call');
    expect(toolRegistry.resolveAndExecute).not.toHaveBeenCalled();

    const approvedExecuteTool = createExecuteToolTool(
      toolRegistry,
      { ...context, approvedToolName: 'delete_one_person' } as ToolContext,
      {
        requireConfirmationForSensitiveTools: true,
      },
    );

    const allowed = await approvedExecuteTool.execute({
      toolName: 'delete_one_person',
      arguments: { id: 'person-1' },
    });

    expect(allowed.success).toBe(true);
    expect(toolRegistry.resolveAndExecute).toHaveBeenCalledTimes(1);
  });

  it('prevents recursive execute_tool, whitespace bypasses, mismatched approvedToolName reuse, and respects descriptor metadata', async () => {
    const toolRegistry = buildRegistry();
    const onSensitiveToolBlocked = jest.fn();

    const executeTool = createExecuteToolTool(
      toolRegistry,
      { ...context, approvedToolName: 'update_one_person' } as ToolContext,
      {
        requireConfirmationForSensitiveTools: true,
        getToolMetadata: (toolName) =>
          toolName === 'custom_risky_op' ? { isDestructive: true } : undefined,
        onSensitiveToolBlocked,
      },
    );

    const recursive = await executeTool.execute({
      toolName: 'execute_tool',
      arguments: { toolName: 'delete_one_person', arguments: {} },
    });

    expect(recursive.success).toBe(false);

    const padded = await executeTool.execute({
      toolName: ' delete_one_person ',
      arguments: {},
    });

    expect(padded.success).toBe(false);

    const mismatchedApproval = await executeTool.execute({
      toolName: 'delete_one_person',
      arguments: { id: 'person-1' },
    });

    expect(mismatchedApproval.success).toBe(false);

    const descriptorFlagged = await executeTool.execute({
      toolName: 'custom_risky_op',
      arguments: {},
    });

    expect(descriptorFlagged.success).toBe(false);
    expect(descriptorFlagged.error).toContain('destructive_action');
    expect(onSensitiveToolBlocked).toHaveBeenCalledTimes(2);
    expect(toolRegistry.resolveAndExecute).not.toHaveBeenCalled();
  });
});
