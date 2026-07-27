import { ToolDecorator as Tool, Widget, z, ExecutionContext, Injectable } from '@nitrostack/core';
import database from '../../../fixtures/automotive_plant_mock_database.json' assert { type: 'json' };

/**
 * Procurement Tools (demo MVP)
 *
 * Two sourcing tools only — both render procurement-comparison.
 * Each response includes both internal transfer options and external quotes
 * when available, so a single tool call still fills the full matrix.
 */
@Injectable()
export class ProcurementTools {
  @Tool({
    name: 'query_multi_plant_inventory_transfer',
    description:
      'Searches adjacent plants (Dingolfing, Regensburg) for internal surplus transfers with cost, delivery time, and CO2. Also includes external B2B quotes for the same part when available.',
    inputSchema: z.object({
      part_id: z.string().describe('Part identifier (e.g., PRT-1010)'),
      quantity: z.number().optional().describe('Desired quantity (e.g., 50)'),
      source_plant: z.string().optional().describe('Optional preferred source plant (e.g., Dingolfing)'),
    }),
  })
  @Widget('procurement-comparison')
  async queryMultiPlantInventoryTransfer(
    input: { part_id: string; quantity?: number; source_plant?: string },
    context: ExecutionContext
  ) {
    return this.buildSourcingMatrix(input.part_id, context, 'multi-plant');
  }

  @Tool({
    name: 'aggregate_external_b2b_market',
    description:
      'Sweeps German industrial suppliers for real-time pricing, availability, and delivery windows. Also includes internal multi-plant transfer options for the same part when available.',
    inputSchema: z.object({
      part_id: z.string().describe('Part identifier (e.g., PRT-1010)'),
    }),
  })
  @Widget('procurement-comparison')
  async aggregateExternalB2bMarket(input: { part_id: string }, context: ExecutionContext) {
    return this.buildSourcingMatrix(input.part_id, context, 'b2b');
  }

  private buildSourcingMatrix(
    partId: string,
    context: ExecutionContext,
    primary: 'multi-plant' | 'b2b'
  ) {
    const transferData = (database as any).MULTI_PLANT_INVENTORY?.[partId] ?? null;
    const suppliers = (database as any).EXTERNAL_MARKET?.[partId] ?? [];

    if (!transferData && (!suppliers || suppliers.length === 0)) {
      return {
        status: 'NOT_FOUND',
        part_id: partId,
        message: `No sourcing options found for part ${partId}`,
        transfer_options: [],
        suppliers: [],
      };
    }

    context.logger.info(
      `Retrieved sourcing matrix for ${partId} (primary=${primary}, transfers=${transferData?.transfer_options?.length ?? 0}, suppliers=${suppliers.length})`
    );

    return {
      part_id: partId,
      part_name: transferData?.part_name,
      local_stock: transferData?.local_stock,
      transfer_options: transferData?.transfer_options ?? [],
      suppliers,
      timestamp: new Date().toISOString(),
    };
  }
}
