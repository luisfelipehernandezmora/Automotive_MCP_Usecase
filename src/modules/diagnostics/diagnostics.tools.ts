import { ToolDecorator as Tool, Widget, z, ExecutionContext, Injectable } from '@nitrostack/core';
import database from '../../../fixtures/automotive_plant_mock_database.json' assert { type: 'json' };

/**
 * Diagnostics Tools
 * 
 * Provides real-time assembly line status and machine telemetry for plant floor diagnostics.
 */
@Injectable()
export class DiagnosticsTools {
  @Tool({
    name: 'check_assembly_line_status',
    description: 'Returns live operational status of assembly lines. If line_id is omitted, returns all lines.',
    inputSchema: z.object({
      line_id: z.enum(['LINE-01', 'LINE-02', 'LINE-03', 'LINE-04']).optional().describe('Assembly line identifier. If omitted, returns all lines.'),
    }),
  })
  @Widget('plant-dashboard')
  async checkAssemblyLineStatus(input: { line_id?: string }, context: ExecutionContext) {
    const allLines = (database as any).ASSEMBLY_LINE_STATUS as Record<string, any>;
    const machineHealth = (database as any).MACHINE_HEALTH as Record<string, any>;

    const enrichLine = (lineId: string, lineData: any) => {
      const iotTelemetry = (database as any).IOT_TELEMETRY as Record<string, any>;

      const machines = Object.entries(machineHealth)
        .filter(([, machine]) => machine.assembly_line === lineId)
        .map(([machineId, machine]) => {
          const telemetry = iotTelemetry[machineId];
          return {
            machine_id: machineId,
            name: machine.name,
            status: machine.status,
            maintenance_priority: machine.maintenance_priority,
            component_wear_percent: machine.component_wear_percent,
            // Embedded so the dashboard can inspect without a second callTool
            // (NitroStudio chat does not surface widget callTool results to the assistant)
            telemetry: telemetry
              ? {
                  ...telemetry,
                  machine_id: machineId,
                  machine_name: machine.name,
                  assembly_line: machine.assembly_line,
                  machine_status: machine.status,
                  component_wear_percent: machine.component_wear_percent,
                  critical_faults: machine.critical_faults ?? [],
                }
              : undefined,
          };
        });

      const fromBottleneck = typeof lineData.bottleneck_station === 'string'
        ? lineData.bottleneck_station.match(/MCH-[A-Z0-9-]+/)?.[0]
        : undefined;

      const urgentMachine = machines.find((m) => m.maintenance_priority === 'URGENT')?.machine_id;

      return {
        ...lineData,
        bottleneck_machine_id: fromBottleneck ?? urgentMachine,
        machines,
      };
    };

    if (input.line_id) {
      const lineData = allLines[input.line_id];
      if (!lineData) {
        return {
          status: 'NOT_FOUND',
          message: `No record found for line ${input.line_id}`,
        };
      }
      context.logger.info(`Retrieved status for ${input.line_id}`);
      return { [input.line_id]: enrichLine(input.line_id, lineData) };
    }

    // Return all lines when no specific line_id is provided
    const enriched: Record<string, any> = {};
    for (const [lineId, lineData] of Object.entries(allLines)) {
      enriched[lineId] = enrichLine(lineId, lineData);
    }

    context.logger.info('Retrieved status for all assembly lines');
    return enriched;
  }

  @Tool({
    name: 'get_iot_equipment_telemetry',
    description: 'Retrieves real-time sensor data (vibration, temperature, cycle time) for a specific machine',
    inputSchema: z.object({
      machine_id: z.enum([
        'MCH-KUKA-WELD-04',
        'MCH-KUKA-WELD-02',
        'MCH-ABB-STAMP-01',
        'MCH-KUKA-WELD-07',
        'MCH-FANUC-PAINT-03',
        'MCH-KUKA-WELD-01',
        'MCH-SEW-CONV-05',
        'MCH-SIEMENS-HVTEST-02',
      ]).describe('Machine identifier'),
    }),
  })
  async getIotEquipmentTelemetry(input: { machine_id: string }, context: ExecutionContext) {
    const telemetryData = (database as any).IOT_TELEMETRY[input.machine_id];
    const machineHealth = (database as any).MACHINE_HEALTH[input.machine_id];
    
    if (!telemetryData || !machineHealth) {
      return {
        status: 'NOT_FOUND',
        message: `No telemetry data found for machine ${input.machine_id}`,
      };
    }

    context.logger.info(`Retrieved telemetry for ${input.machine_id}`);
    return {
      ...telemetryData,
      machine_name: machineHealth.name,
      assembly_line: machineHealth.assembly_line,
      machine_status: machineHealth.status,
      component_wear_percent: machineHealth.component_wear_percent,
      critical_faults: machineHealth.critical_faults,
    };
  }
}
