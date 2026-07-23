import { Module } from '@nitrostack/core';
import { SystemInstructionsResources } from './app.resources.js';

/**
 * App Module
 * 
 * Provides system-level resources and instructions for the MCP server.
 */
@Module({
  name: 'app-system',
  description: 'System resources and instructions',
  controllers: [SystemInstructionsResources],
})
export class AppSystemModule {}
