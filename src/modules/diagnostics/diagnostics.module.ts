import { Module } from '@nitrostack/core';
import { DiagnosticsTools } from './diagnostics.tools.js';
import { DiagnosticsResources } from './diagnostics.resources.js';
import { DiagnosticsPrompts } from './diagnostics.prompts.js';

@Module({
  name: 'diagnostics',
  description: 'TODO: Add description',
  controllers: [DiagnosticsTools, DiagnosticsResources, DiagnosticsPrompts],
})
export class DiagnosticsModule {}
