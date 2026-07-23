import { McpApp, Module, ConfigModule } from '@nitrostack/core';
import { DiagnosticsModule } from './modules/diagnostics/diagnostics.module.js';
import { ProcurementModule } from './modules/procurement/procurement.module.js';
import { AppSystemModule } from './modules/app/app.module.js';
import { SystemHealthCheck } from './health/system.health.js';

/**
 * Root Application Module
 * 
 * This is the main module that bootstraps the MCP server.
 * It registers all feature modules and health checks.
 */
@McpApp({
  module: AppModule,
  server: {
    name: 'bmw-munich-plant-ops',
    version: '1.0.0'
  },
  logging: {
    level: 'info'
  }
})
@Module({
  name: 'app',
  description: 'BMW Munich Plant Operations & Procurement Assistant',
  imports: [
    ConfigModule.forRoot(),
    AppSystemModule,
    DiagnosticsModule,
    ProcurementModule
  ],
  providers: [
    // Health Checks
    SystemHealthCheck,
  ]
})
export class AppModule {}

