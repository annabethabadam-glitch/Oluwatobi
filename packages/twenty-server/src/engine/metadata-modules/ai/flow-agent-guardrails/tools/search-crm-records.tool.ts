import { isNonEmptyString } from '@sniptt/guards';
import { sanitizeTextForAgentAudit, ToolCategory } from 'twenty-shared/ai';
import { isDefined } from 'twenty-shared/utils';
import { z } from 'zod';

import { FindRecordsService } from 'src/engine/core-modules/record-crud/services/find-records.service';
import { DefineTool } from 'src/engine/core-modules/tool-provider/decorators/define-tool.decorator';
import { BaseTool } from 'src/engine/core-modules/tool-provider/interfaces/base-tool.interface';
import { type ToolExecuteArgs } from 'src/engine/core-modules/tool-provider/types/tool-execute-args.type';
import { type ToolOutput } from 'src/engine/core-modules/tool/types/tool-output.type';
import { AGENT_READ_ACCESS_POLICY } from 'src/engine/metadata-modules/ai/ai-agent/constants/agent-read-access-policy.constant';
import { FlowAgentAuditService } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/services/flow-agent-audit.service';
import {
  escapeLikePattern,
  parseCurrencyAmountValue,
  UNTRUSTED_CRM_SUMMARY_NOTICE,
} from 'src/engine/metadata-modules/ai/flow-agent-guardrails/utils/crm-summary-helpers.util';

const SEARCHABLE_CRM_OBJECTS = [
  'person',
  'company',
  'opportunity',
  'task',
  'note',
] as const;

type SearchableCrmObject = (typeof SEARCHABLE_CRM_OBJECTS)[number];

const DEFAULT_LIMIT_PER_OBJECT = 5;
const MAX_LIMIT_PER_OBJECT = 15;

const searchCrmRecordsInputSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .describe(
      'Natural-language keyword or phrase to search across accessible FLOW CRM records.',
    ),
  objectNames: z
    .array(z.enum(SEARCHABLE_CRM_OBJECTS))
    .min(1)
    .max(SEARCHABLE_CRM_OBJECTS.length)
    .optional()
    .describe(
      'Optional subset of CRM objects to search (person, company, opportunity, task, note). Defaults to all 5.',
    ),
  limitPerObject: z
    .number()
    .int()
    .min(1)
    .max(MAX_LIMIT_PER_OBJECT)
    .default(DEFAULT_LIMIT_PER_OBJECT)
    .describe('Maximum matching records returned per object type (1-15).'),
});

type RawRecord = Record<string, unknown>;

type ObjectQueryConfig = {
  select: string[];
  buildFilter: (escapedQuery: string) => Record<string, unknown>;
  mapHit: (row: RawRecord) => Record<string, unknown>;
};

const OBJECT_QUERY_CONFIGS: Record<SearchableCrmObject, ObjectQueryConfig> = {
  person: {
    select: ['id', 'name', 'emails', 'jobTitle', 'companyId'],
    buildFilter: (escapedQuery) => ({
      or: [
        { name: { firstName: { ilike: `%${escapedQuery}%` } } },
        { name: { lastName: { ilike: `%${escapedQuery}%` } } },
        { emails: { primaryEmail: { ilike: `%${escapedQuery}%` } } },
        { jobTitle: { ilike: `%${escapedQuery}%` } },
      ],
    }),
    mapHit: (row) => {
      const nameObj = row.name as
        | { firstName?: string | null; lastName?: string | null }
        | undefined;
      const emailsObj = row.emails as
        | { primaryEmail?: string | null }
        | undefined;
      const fullName = [nameObj?.firstName, nameObj?.lastName]
        .filter((part): part is string => isNonEmptyString(part?.trim()))
        .join(' ');

      return {
        id: row.id ?? null,
        objectName: 'person',
        label: sanitizeTextForAgentAudit(
          fullName.length > 0
            ? fullName
            : (emailsObj?.primaryEmail ?? 'Unnamed contact'),
          120,
        ),
        primaryEmail: isNonEmptyString(emailsObj?.primaryEmail)
          ? sanitizeTextForAgentAudit(emailsObj.primaryEmail, 160)
          : null,
        jobTitle: isNonEmptyString(row.jobTitle)
          ? sanitizeTextForAgentAudit(row.jobTitle, 120)
          : null,
        companyId: isNonEmptyString(row.companyId) ? row.companyId : null,
      };
    },
  },
  company: {
    select: ['id', 'name', 'domainName'],
    buildFilter: (escapedQuery) => ({
      or: [
        { name: { ilike: `%${escapedQuery}%` } },
        { domainName: { primaryLinkUrl: { ilike: `%${escapedQuery}%` } } },
      ],
    }),
    mapHit: (row) => {
      const domainObj = row.domainName as
        | { primaryLinkUrl?: string | null }
        | undefined;

      return {
        id: row.id ?? null,
        objectName: 'company',
        label: sanitizeTextForAgentAudit(
          isNonEmptyString(row.name) ? row.name : 'Unnamed company',
          120,
        ),
        domainUrl: isNonEmptyString(domainObj?.primaryLinkUrl)
          ? sanitizeTextForAgentAudit(domainObj.primaryLinkUrl, 200)
          : null,
      };
    },
  },
  opportunity: {
    select: ['id', 'name', 'stage', 'amount', 'closeDate'],
    buildFilter: (escapedQuery) => ({
      name: { ilike: `%${escapedQuery}%` },
    }),
    mapHit: (row) => {
      const amountObj = row.amount as
        | {
            amountMicros?: number | string | null;
            currencyCode?: string | null;
          }
        | undefined;

      return {
        id: row.id ?? null,
        objectName: 'opportunity',
        label: sanitizeTextForAgentAudit(
          isNonEmptyString(row.name) ? row.name : 'Untitled opportunity',
          120,
        ),
        stage: isNonEmptyString(row.stage)
          ? sanitizeTextForAgentAudit(row.stage, 48)
          : null,
        amount: isDefined(amountObj?.amountMicros)
          ? parseCurrencyAmountValue(amountObj.amountMicros)
          : null,
        currencyCode: isNonEmptyString(amountObj?.currencyCode)
          ? amountObj.currencyCode
          : null,
      };
    },
  },
  task: {
    select: ['id', 'title', 'status', 'dueAt'],
    buildFilter: (escapedQuery) => ({
      title: { ilike: `%${escapedQuery}%` },
    }),
    mapHit: (row) => ({
      id: row.id ?? null,
      objectName: 'task',
      label: sanitizeTextForAgentAudit(
        isNonEmptyString(row.title) ? row.title : 'Untitled task',
        140,
      ),
      status: isNonEmptyString(row.status)
        ? sanitizeTextForAgentAudit(row.status, 40)
        : null,
    }),
  },
  note: {
    select: ['id', 'title', 'updatedAt'],
    buildFilter: (escapedQuery) => ({
      title: { ilike: `%${escapedQuery}%` },
    }),
    mapHit: (row) => ({
      id: row.id ?? null,
      objectName: 'note',
      label: sanitizeTextForAgentAudit(
        isNonEmptyString(row.title) ? row.title : 'Untitled note',
        140,
      ),
    }),
  },
};

@DefineTool({
  name: 'search_crm_records',
  isReadOnly: true,
  category: ToolCategory.DATABASE_CRUD,
  accessPolicy: AGENT_READ_ACCESS_POLICY,
  description:
    'Search across accessible FLOW CRM objects (contacts, companies, opportunities, tasks, and notes) using a natural-language query while enforcing per-object caller RBAC.',
})
export class SearchCrmRecordsTool extends BaseTool<
  typeof searchCrmRecordsInputSchema
> {
  readonly inputSchema = searchCrmRecordsInputSchema;

  constructor(
    private readonly findRecordsService: FindRecordsService,
    private readonly auditService: FlowAgentAuditService,
  ) {
    super();
  }

  async execute({
    input,
    context,
  }: ToolExecuteArgs<typeof searchCrmRecordsInputSchema>): Promise<ToolOutput> {
    if (
      !isDefined(context.authContext) ||
      context.authContext.workspace.id !== context.workspaceId
    ) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'search_crm_records',
        outcome: 'denied',
        summary: 'Missing or mismatched workspace authContext',
      });

      return {
        success: false,
        message: 'Workspace authorization context is required.',
        error: 'UNAUTHORIZED',
      };
    }

    const requestedObjects = Array.from(
      new Set<SearchableCrmObject>(
        input.objectNames ?? [...SEARCHABLE_CRM_OBJECTS],
      ),
    );
    const escapedQuery = escapeLikePattern(input.query);

    const perObjectResults = await Promise.all(
      requestedObjects.map(async (objectName) => {
        const config = OBJECT_QUERY_CONFIGS[objectName];
        const response = await this.findRecordsService.execute({
          objectName,
          filter: config.buildFilter(escapedQuery),
          limit: input.limitPerObject,
          select: config.select,
          shouldBuildEffectiveSelectFields: true,
          authContext: context.authContext!,
        });

        if (!response.success || !isDefined(response.result)) {
          return {
            objectName,
            readable: false,
            totalCount: 0,
            isTruncated: false,
            records: [] as Array<Record<string, unknown>>,
            recordReferences: [] as Array<{
              objectNameSingular: string;
              recordId: string;
              displayName: string;
            }>,
          };
        }

        const rawRecords = response.result.records as RawRecord[];

        return {
          objectName,
          readable: true,
          totalCount: response.result.count,
          isTruncated:
            response.result.hasNextPage ||
            response.result.count > rawRecords.length,
          records: rawRecords.map(config.mapHit),
          recordReferences: response.recordReferences ?? [],
        };
      }),
    );

    const readableByObject: Record<string, boolean> = {};
    const resultsByObject: Record<
      string,
      {
        totalMatchingCount: number;
        returnedCount: number;
        isTruncated: boolean;
        records: Array<Record<string, unknown>>;
      }
    > = {};
    const recordReferences: Array<{
      objectNameSingular: string;
      recordId: string;
      displayName: string;
    }> = [];
    let totalReturnedCount = 0;
    let totalMatchingCount = 0;

    for (const item of perObjectResults) {
      readableByObject[item.objectName] = item.readable;
      resultsByObject[item.objectName] = {
        totalMatchingCount: item.totalCount,
        returnedCount: item.records.length,
        isTruncated: item.isTruncated,
        records: item.records,
      };
      totalReturnedCount += item.records.length;
      totalMatchingCount += item.totalCount;
      if (item.readable) {
        recordReferences.push(...item.recordReferences);
      }
    }

    this.auditService.logToolExecution({
      workspaceId: context.workspaceId,
      actorUserId: context.userId,
      agentId: context.agentId,
      toolName: 'search_crm_records',
      outcome: 'succeeded',
      summary: `Searched ${requestedObjects.join(',')} (${totalReturnedCount} returned of ${totalMatchingCount} matching)`,
    });

    return {
      success: true,
      message: `Found ${totalReturnedCount} accessible CRM record(s) across ${requestedObjects.length} object type(s).`,
      result: {
        query: sanitizeTextForAgentAudit(input.query, 120),
        securityNotice: UNTRUSTED_CRM_SUMMARY_NOTICE,
        totalReturnedCount,
        totalMatchingCount,
        readableByObject,
        resultsByObject,
      },
      recordReferences,
    };
  }
}
