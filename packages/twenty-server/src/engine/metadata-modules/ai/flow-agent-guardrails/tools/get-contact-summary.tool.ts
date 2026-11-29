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
  summarizeNoteRows,
  summarizeOpportunityRows,
  summarizeTaskRows,
  type SummaryOpportunityRow,
  UNTRUSTED_CRM_SUMMARY_NOTICE,
} from 'src/engine/metadata-modules/ai/flow-agent-guardrails/utils/crm-summary-helpers.util';

const MAX_RELATED_LIMIT = 50;

const getContactSummaryInputSchema = z.object({
  personId: z
    .string()
    .uuid()
    .optional()
    .describe('Exact UUID of the contact (person) record to summarize.'),
  email: z
    .string()
    .trim()
    .min(1)
    .max(320)
    .optional()
    .describe('Primary email address or substring to match a contact.'),
  query: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .optional()
    .describe(
      'Name, email, or job title search string when personId is unknown.',
    ),
  relatedLimit: z
    .number()
    .int()
    .min(1)
    .max(MAX_RELATED_LIMIT)
    .default(20)
    .describe('Maximum linked opportunities, tasks, and notes to include.'),
});

type PersonSummaryRow = {
  id?: string;
  name?: {
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  emails?: {
    primaryEmail?: string | null;
  } | null;
  phones?: {
    primaryPhoneNumber?: string | null;
    primaryPhoneCallingCode?: string | null;
  } | null;
  jobTitle?: string | null;
  companyId?: string | null;
};

type CompanyBriefRow = {
  id?: string;
  name?: string | null;
  domainName?: {
    primaryLinkUrl?: string | null;
  } | null;
};

const formatSanitizedPersonName = (row: PersonSummaryRow): string => {
  const fullName = [row.name?.firstName, row.name?.lastName]
    .filter((part): part is string => isNonEmptyString(part?.trim()))
    .join(' ');

  if (fullName.length > 0) {
    return sanitizeTextForAgentAudit(fullName, 120);
  }

  if (isNonEmptyString(row.emails?.primaryEmail)) {
    return sanitizeTextForAgentAudit(row.emails.primaryEmail, 160);
  }

  return 'Unnamed contact';
};

@DefineTool({
  name: 'get_contact_summary',
  isReadOnly: true,
  category: ToolCategory.DATABASE_CRUD,
  accessPolicy: AGENT_READ_ACCESS_POLICY,
  description:
    'Generate a read-only FLOW CRM contact briefing including contact details, company, linked opportunities, open/overdue tasks, and recent notes while enforcing caller RBAC.',
})
export class GetContactSummaryTool extends BaseTool<
  typeof getContactSummaryInputSchema
> {
  readonly inputSchema = getContactSummaryInputSchema;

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
    typeof getContactSummaryInputSchema
  >): Promise<ToolOutput> {
    if (
      !isDefined(context.authContext) ||
      context.authContext.workspace.id !== context.workspaceId
    ) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_contact_summary',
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
      !isDefined(input.personId) &&
      !isNonEmptyString(input.email) &&
      !isNonEmptyString(input.query)
    ) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_contact_summary',
        outcome: 'failed',
        summary: 'Missing personId, email, or query lookup filter',
      });

      return {
        success: false,
        message:
          'Provide personId, email, or query to look up a contact summary.',
        error: 'INVALID_LOOKUP_INPUT',
      };
    }

    let personFilter: Record<string, unknown>;

    if (isDefined(input.personId)) {
      personFilter = { id: { eq: input.personId } };
    } else if (isNonEmptyString(input.email)) {
      const escapedEmail = escapeLikePattern(input.email);

      personFilter = {
        emails: { primaryEmail: { ilike: `%${escapedEmail}%` } },
      };
    } else {
      const escapedQuery = escapeLikePattern(input.query ?? '');

      personFilter = {
        or: [
          { name: { firstName: { ilike: `%${escapedQuery}%` } } },
          { name: { lastName: { ilike: `%${escapedQuery}%` } } },
          { emails: { primaryEmail: { ilike: `%${escapedQuery}%` } } },
          { jobTitle: { ilike: `%${escapedQuery}%` } },
        ],
      };
    }

    const personResult = await this.findRecordsService.execute({
      objectName: 'person',
      filter: personFilter,
      limit: isDefined(input.personId) ? 1 : 5,
      select: ['id', 'name', 'emails', 'phones', 'jobTitle', 'companyId'],
      shouldBuildEffectiveSelectFields: true,
      authContext: context.authContext,
    });

    if (!personResult.success || !isDefined(personResult.result)) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_contact_summary',
        outcome: 'failed',
        summary: personResult.error ?? 'Failed to query contact',
      });

      return {
        success: false,
        message: 'Unable to retrieve contact summary for this workspace.',
        error: personResult.error ?? 'QUERY_FAILED',
      };
    }

    const matches = personResult.result.records as PersonSummaryRow[];

    if (matches.length === 0 || !isNonEmptyString(matches[0].id)) {
      this.auditService.logToolExecution({
        workspaceId: context.workspaceId,
        actorUserId: context.userId,
        agentId: context.agentId,
        toolName: 'get_contact_summary',
        outcome: 'succeeded',
        summary: 'No accessible matching contact found',
      });

      return {
        success: true,
        message: 'No matching accessible contact was found.',
        result: {
          found: false,
          securityNotice: UNTRUSTED_CRM_SUMMARY_NOTICE,
          matchingContactsCount: 0,
          contact: null,
          company: null,
          opportunitiesSummary: null,
          tasksSummary: null,
          notesSummary: null,
        },
        recordReferences: [],
      };
    }

    const primaryPerson = matches[0];
    const personId = primaryPerson.id as string;
    const otherMatches = matches.slice(1).map((candidate) => ({
      id: candidate.id ?? null,
      name: formatSanitizedPersonName(candidate),
      primaryEmail: isNonEmptyString(candidate.emails?.primaryEmail)
        ? sanitizeTextForAgentAudit(candidate.emails.primaryEmail, 160)
        : null,
    }));

    let companySummary: {
      id: string | null;
      name: string;
      domainUrl: string | null;
    } | null = null;
    let companyReadable = true;
    const recordReferences = [
      ...(personResult.recordReferences ?? []).slice(0, 1),
    ];

    if (isNonEmptyString(primaryPerson.companyId)) {
      const companyResult = await this.findRecordsService.execute({
        objectName: 'company',
        filter: { id: { eq: primaryPerson.companyId } },
        limit: 1,
        select: ['id', 'name', 'domainName'],
        shouldBuildEffectiveSelectFields: true,
        authContext: context.authContext,
      });

      if (!companyResult.success || !isDefined(companyResult.result)) {
        companyReadable = false;
      } else {
        const companyRow = (
          companyResult.result.records as CompanyBriefRow[]
        )[0];

        if (isDefined(companyRow)) {
          companySummary = {
            id: companyRow.id ?? null,
            name: sanitizeTextForAgentAudit(
              companyRow.name ?? 'Unnamed company',
              120,
            ),
            domainUrl: isNonEmptyString(companyRow.domainName?.primaryLinkUrl)
              ? sanitizeTextForAgentAudit(
                  companyRow.domainName.primaryLinkUrl,
                  200,
                )
              : null,
          };
          recordReferences.push(
            ...(companyResult.recordReferences ?? []).slice(0, 1),
          );
        }
      }
    }

    const opportunitiesResult = await this.findRecordsService.execute({
      objectName: 'opportunity',
      filter: { pointOfContactId: { eq: personId } },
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
    const opportunitiesSummary = {
      ...summarizeOpportunityRows(opportunityRows),
      totalMatchingCount: opportunityReadable
        ? opportunitiesResult.result!.count
        : 0,
      isTruncated: opportunityReadable
        ? opportunitiesResult.result!.hasNextPage ||
          opportunitiesResult.result!.count > opportunityRows.length
        : false,
    };

    if (opportunityReadable) {
      recordReferences.push(...(opportunitiesResult.recordReferences ?? []));
    }

    const tasksResult = await findLinkedTasksForTarget({
      findRecordsService: this.findRecordsService,
      authContext: context.authContext,
      targetFilter: { targetPersonId: { eq: personId } },
      limit: input.relatedLimit,
    });

    if (tasksResult.readable) {
      recordReferences.push(...tasksResult.recordReferences);
    }

    const notesResult = await findLinkedNotesForTarget({
      findRecordsService: this.findRecordsService,
      authContext: context.authContext,
      targetFilter: { targetPersonId: { eq: personId } },
      limit: input.relatedLimit,
    });

    if (notesResult.readable) {
      recordReferences.push(...notesResult.recordReferences);
    }

    const primaryPhone = [
      primaryPerson.phones?.primaryPhoneCallingCode,
      primaryPerson.phones?.primaryPhoneNumber,
    ]
      .filter((part): part is string => isNonEmptyString(part?.trim()))
      .join(' ');

    const contactName = formatSanitizedPersonName(primaryPerson);

    this.auditService.logToolExecution({
      workspaceId: context.workspaceId,
      actorUserId: context.userId,
      agentId: context.agentId,
      toolName: 'get_contact_summary',
      outcome: 'succeeded',
      summary: `Contact summary generated for person ${personId} (${opportunityRows.length} opportunities, ${tasksResult.rows.length} tasks, ${notesResult.rows.length} notes)`,
    });

    return {
      success: true,
      message: `Generated contact summary for ${contactName}.`,
      result: {
        found: true,
        securityNotice: UNTRUSTED_CRM_SUMMARY_NOTICE,
        matchingContactsCount: personResult.result.count,
        otherMatchingContacts: otherMatches,
        contact: {
          id: personId,
          name: contactName,
          primaryEmail: isNonEmptyString(primaryPerson.emails?.primaryEmail)
            ? sanitizeTextForAgentAudit(primaryPerson.emails.primaryEmail, 160)
            : null,
          primaryPhone:
            primaryPhone.length > 0
              ? sanitizeTextForAgentAudit(primaryPhone, 64)
              : null,
          jobTitle: isNonEmptyString(primaryPerson.jobTitle)
            ? sanitizeTextForAgentAudit(primaryPerson.jobTitle, 120)
            : null,
        },
        company: companySummary,
        opportunitiesSummary,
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
          company: companyReadable,
          opportunity: opportunityReadable,
          task: tasksResult.readable,
          note: notesResult.readable,
        },
      },
      recordReferences,
    };
  }
}
