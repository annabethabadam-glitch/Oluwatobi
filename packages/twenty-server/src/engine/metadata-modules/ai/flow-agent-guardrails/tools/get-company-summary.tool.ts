import { isNonEmptyString } from '@sniptt/guards';
import { sanitizeTextForAgentAudit, ToolCategory } from 'twenty-shared/ai';
import { OrderByDirection } from 'twenty-shared/types';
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
  findLinkedNotesForTarget,
  findLinkedTasksForTarget,
  parseCurrencyAmountValue,
  summarizeNoteRows,
  summarizeOpportunityRows,
  summarizeTaskRows,
  type SummaryOpportunityRow,
  UNTRUSTED_CRM_SUMMARY_NOTICE,
} from 'src/engine/metadata-modules/ai/flow-agent-guardrails/utils/crm-summary-helpers.util';

const MAX_RELATED_LIMIT = 50;

const getCompanySummaryInputSchema = z.object({
  companyId: z
    .string()
    .uuid()
    .optional()
    .describe('Exact UUID of the company record to summarize.'),
  domain: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .optional()
    .describe('Domain name or URL substring to match a company.'),
  name: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .optional()
    .describe('Company name or substring when companyId is unknown.'),
  relatedLimit: z
    .number()
    .int()
    .min(1)
    .max(MAX_RELATED_LIMIT)
    .default(20)
    .describe(
      'Maximum linked contacts, opportunities, tasks, and notes to include.',
    ),
});

type CompanySummaryRow = {
  id?: string;
  name?: string | null;
  domainName?: {
    primaryLinkUrl?: string | null;
  } | null;
  linkedinLink?: {
    primaryLinkUrl?: string | null;
  } | null;
  annualRevenue?: {
    amountMicros?: number | string | null;
    currencyCode?: string | null;
  } | null;
  address?: {
    addressCity?: string | null;
    addressState?: string | null;
    addressCountry?: string | null;
  } | null;
  accountOwnerId?: string | null;
};

type LinkedPersonRow = {
  id?: string;
  name?: {
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  emails?: {
    primaryEmail?: string | null;
  } | null;
  jobTitle?: string | null;
};

const formatCompanyLocation = (
  address: CompanySummaryRow['address'],
): string | null => {
  if (!isDefined(address)) {
    return null;
  }

  const location = [
    address.addressCity,
    address.addressState,
    address.addressCountry,
  ]
    .filter((part): part is string => isNonEmptyString(part?.trim()))
    .join(', ');

  return location.length > 0 ? sanitizeTextForAgentAudit(location, 140) : null;
};

@DefineTool({
  name: 'get_company_summary',
  isReadOnly: true,
  category: ToolCategory.DATABASE_CRUD,
  accessPolicy: AGENT_READ_ACCESS_POLICY,
  description:
    'Generate a read-only FLOW CRM company briefing including profile details, contacts, linked opportunities, open/overdue tasks, and recent notes while enforcing caller RBAC.',
})
export class GetCompanySummaryTool extends BaseTool<
  typeof getCompanySummaryInputSchema
> {
  readonly inputSchema = getCompanySummaryInputSchema;

  constructor(
    private readonly findRecordsService: FindRecordsService,
    private readonly auditService: FlowAgentAuditService,
  ) {
    super();
  }

  async execute({
    input,
    context,
  }: ToolExecuteArgs<
    typeof getCompanySummaryInputSchema
  >): Promise<ToolOutput> {
    if (
      !isDefined(context.authContext) ||
      context.authContext.workspace.id !== context.workspaceId
    ) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_company_summary',
        outcome: 'denied',
        summary: 'Missing or mismatched workspace authContext',
      });

      return {
        success: false,
        message: 'Workspace authorization context is required.',
        error: 'UNAUTHORIZED',
      };
    }

    if (
      !isDefined(input.companyId) &&
      !isNonEmptyString(input.domain) &&
      !isNonEmptyString(input.name)
    ) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_company_summary',
        outcome: 'failed',
        summary: 'Missing companyId, domain, or name lookup filter',
      });

      return {
        success: false,
        message:
          'Provide companyId, domain, or name to look up a company summary.',
        error: 'INVALID_LOOKUP_INPUT',
      };
    }

    let companyFilter: Record<string, unknown>;

    if (isDefined(input.companyId)) {
      companyFilter = { id: { eq: input.companyId } };
    } else if (isNonEmptyString(input.domain)) {
      const escapedDomain = escapeLikePattern(input.domain);

      companyFilter = {
        domainName: { primaryLinkUrl: { ilike: `%${escapedDomain}%` } },
      };
    } else {
      const escapedName = escapeLikePattern(input.name ?? '');

      companyFilter = {
        name: { ilike: `%${escapedName}%` },
      };
    }

    const companyResult = await this.findRecordsService.execute({
      objectName: 'company',
      filter: companyFilter,
      limit: isDefined(input.companyId) ? 1 : 5,
      select: [
        'id',
        'name',
        'domainName',
        'linkedinLink',
        'annualRevenue',
        'address',
        'accountOwnerId',
      ],
      shouldBuildEffectiveSelectFields: true,
      authContext: context.authContext,
    });

    if (!companyResult.success || !isDefined(companyResult.result)) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_company_summary',
        outcome: 'failed',
        summary: companyResult.error ?? 'Failed to query company',
      });

      return {
        success: false,
        message: 'Unable to retrieve company summary for this workspace.',
        error: companyResult.error ?? 'QUERY_FAILED',
      };
    }

    const matches = companyResult.result.records as CompanySummaryRow[];

    if (matches.length === 0 || !isNonEmptyString(matches[0].id)) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_company_summary',
        outcome: 'succeeded',
        summary: 'No accessible matching company found',
      });

      return {
        success: true,
        message: 'No matching accessible company was found.',
        result: {
          found: false,
          securityNotice: UNTRUSTED_CRM_SUMMARY_NOTICE,
          matchingCompaniesCount: 0,
          company: null,
          contactsSummary: null,
          opportunitiesSummary: null,
          tasksSummary: null,
          notesSummary: null,
        },
        recordReferences: [],
      };
    }

    const primaryCompany = matches[0];
    const companyId = primaryCompany.id as string;
    const companyName = sanitizeTextForAgentAudit(
      primaryCompany.name ?? 'Unnamed company',
      120,
    );
    const otherMatchingCompanies = matches.slice(1).map((candidate) => ({
      id: candidate.id ?? null,
      name: sanitizeTextForAgentAudit(candidate.name ?? 'Unnamed company', 120),
      domainUrl: isNonEmptyString(candidate.domainName?.primaryLinkUrl)
        ? sanitizeTextForAgentAudit(candidate.domainName.primaryLinkUrl, 200)
        : null,
    }));

    const recordReferences = [
      ...(companyResult.recordReferences ?? []).slice(0, 1),
    ];

    const contactsResult = await this.findRecordsService.execute({
      objectName: 'person',
      filter: { companyId: { eq: companyId } },
      limit: input.relatedLimit,
      select: ['id', 'name', 'emails', 'jobTitle'],
      shouldBuildEffectiveSelectFields: true,
      authContext: context.authContext,
    });

    const personReadable =
      contactsResult.success && isDefined(contactsResult.result);
    const contactRows = personReadable
      ? (contactsResult.result!.records as LinkedPersonRow[])
      : [];

    if (personReadable) {
      recordReferences.push(...(contactsResult.recordReferences ?? []));
    }

    const contacts = contactRows.map((person) => {
      const fullName = [person.name?.firstName, person.name?.lastName]
        .filter((part): part is string => isNonEmptyString(part?.trim()))
        .join(' ');

      return {
        id: person.id ?? null,
        name: sanitizeTextForAgentAudit(
          fullName.length > 0
            ? fullName
            : (person.emails?.primaryEmail ?? 'Unnamed contact'),
          120,
        ),
        primaryEmail: isNonEmptyString(person.emails?.primaryEmail)
          ? sanitizeTextForAgentAudit(person.emails.primaryEmail, 160)
          : null,
        jobTitle: isNonEmptyString(person.jobTitle)
          ? sanitizeTextForAgentAudit(person.jobTitle, 120)
          : null,
      };
    });

    const opportunitiesResult = await this.findRecordsService.execute({
      objectName: 'opportunity',
      filter: { companyId: { eq: companyId } },
      orderBy: [{ closeDate: OrderByDirection.AscNullsLast }],
      limit: input.relatedLimit,
      select: ['id', 'name', 'stage', 'amount', 'closeDate'],
      shouldBuildEffectiveSelectFields: true,
      authContext: context.authContext,
    });

    const opportunityReadable =
      opportunitiesResult.success && isDefined(opportunitiesResult.result);
    const opportunityRows = opportunityReadable
      ? (opportunitiesResult.result!.records as SummaryOpportunityRow[])
      : [];

    if (opportunityReadable) {
      recordReferences.push(...(opportunitiesResult.recordReferences ?? []));
    }

    const tasksResult = await findLinkedTasksForTarget({
      findRecordsService: this.findRecordsService,
      authContext: context.authContext,
      targetFilter: { targetCompanyId: { eq: companyId } },
      limit: input.relatedLimit,
    });

    if (tasksResult.readable) {
      recordReferences.push(...tasksResult.recordReferences);
    }

    const notesResult = await findLinkedNotesForTarget({
      findRecordsService: this.findRecordsService,
      authContext: context.authContext,
      targetFilter: { targetCompanyId: { eq: companyId } },
      limit: input.relatedLimit,
    });

    if (notesResult.readable) {
      recordReferences.push(...notesResult.recordReferences);
    }

    const annualRevenue = isDefined(primaryCompany.annualRevenue?.amountMicros)
      ? {
          amount: parseCurrencyAmountValue(
            primaryCompany.annualRevenue.amountMicros,
          ),
          currencyCode: isNonEmptyString(
            primaryCompany.annualRevenue.currencyCode,
          )
            ? primaryCompany.annualRevenue.currencyCode
            : 'USD',
        }
      : null;

    this.auditService.logToolExecution({
      workspaceId: context.workspaceId,
      actorUserId: context.userId,
      agentId: context.agentId,
      toolName: 'get_company_summary',
      outcome: 'succeeded',
      summary: `Company summary generated for company ${companyId} (${contactRows.length} contacts, ${opportunityRows.length} opportunities, ${tasksResult.rows.length} tasks, ${notesResult.rows.length} notes)`,
    });

    return {
      success: true,
      message: `Generated company summary for ${companyName}.`,
      result: {
        found: true,
        securityNotice: UNTRUSTED_CRM_SUMMARY_NOTICE,
        matchingCompaniesCount: companyResult.result.count,
        otherMatchingCompanies,
        company: {
          id: companyId,
          name: companyName,
          domainUrl: isNonEmptyString(primaryCompany.domainName?.primaryLinkUrl)
            ? sanitizeTextForAgentAudit(
                primaryCompany.domainName.primaryLinkUrl,
                200,
              )
            : null,
          linkedinUrl: isNonEmptyString(
            primaryCompany.linkedinLink?.primaryLinkUrl,
          )
            ? sanitizeTextForAgentAudit(
                primaryCompany.linkedinLink.primaryLinkUrl,
                200,
              )
            : null,
          location: formatCompanyLocation(primaryCompany.address),
          annualRevenue,
          accountOwnerId: primaryCompany.accountOwnerId ?? null,
        },
        contactsSummary: {
          totalInspected: contactRows.length,
          totalMatchingCount: personReadable ? contactsResult.result!.count : 0,
          isTruncated: personReadable
            ? contactsResult.result!.hasNextPage ||
              contactsResult.result!.count > contactRows.length
            : false,
          contacts,
        },
        opportunitiesSummary: {
          ...summarizeOpportunityRows(opportunityRows),
          totalMatchingCount: opportunityReadable
            ? opportunitiesResult.result!.count
            : 0,
          isTruncated: opportunityReadable
            ? opportunitiesResult.result!.hasNextPage ||
              opportunitiesResult.result!.count > opportunityRows.length
            : false,
        },
        tasksSummary: {
          ...summarizeTaskRows(tasksResult.rows),
          totalMatchingCount: tasksResult.totalCount,
          isTruncated: tasksResult.isTruncated,
        },
        notesSummary: {
          totalInspected: notesResult.rows.length,
          totalMatchingCount: notesResult.totalCount,
          isTruncated: notesResult.isTruncated,
          notes: summarizeNoteRows(notesResult.rows),
        },
        linkedReadPermissions: {
          person: personReadable,
          opportunity: opportunityReadable,
          task: tasksResult.readable,
          note: notesResult.readable,
        },
      },
      recordReferences,
    };
  }
}
