import { Module } from '@nitrostack/core';
import { ProcurementTools } from './procurement.tools.js';
import { ProcurementResources } from './procurement.resources.js';
import { ProcurementPrompts } from './procurement.prompts.js';

@Module({
  name: 'procurement',
  description: 'TODO: Add description',
  controllers: [ProcurementTools, ProcurementResources, ProcurementPrompts],
})
export class ProcurementModule {}
