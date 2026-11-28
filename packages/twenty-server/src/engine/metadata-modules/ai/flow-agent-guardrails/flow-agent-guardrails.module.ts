import { Module } from '@nestjs/common';

import { RecordCrudModule } from 'src/engine/core-modules/record-crud/record-crud.module';
import { WorkspaceManyOrAllFlatEntityMapsCacheModule } from 'src/engine/metadata-modules/flat-entity/services/workspace-many-or-all-flat-entity-maps-cache.module';
import { FlowAgentAuditService } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/services/flow-agent-audit.service';
import { GenerateSalesSummaryTool } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/tools/generate-sales-summary.tool';
import { GetActivityHistoryTool } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/tools/get-activity-history.tool';
import { GetCompanySummaryTool } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/tools/get-company-summary.tool';
import { GetContactSummaryTool } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/tools/get-contact-summary.tool';
import { GetTaskFollowupSummaryTool } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/tools/get-task-followup-summary.tool';
import { SearchCrmRecordsTool } from 'src/engine/metadata-modules/ai/flow-agent-guardrails/tools/search-crm-records.tool';

@Module({
  imports: [RecordCrudModule, WorkspaceManyOrAllFlatEntityMapsCacheModule],
  providers: [
    FlowAgentAuditService,
    GenerateSalesSummaryTool,
    GetActivityHistoryTool,
    GetCompanySummaryTool,
    GetContactSummaryTool,
    GetTaskFollowupSummaryTool,
    SearchCrmRecordsTool,
  ],
  exports: [FlowAgentAuditService],
})
export class FlowAgentGuardrailsModule {}
