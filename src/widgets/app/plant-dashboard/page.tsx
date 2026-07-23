'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';
import { useEffect, useMemo, useState } from 'react';

export const dynamic = 'force-dynamic';

interface TelemetryData {
  machine_id?: string;
  machine_name?: string;
  assembly_line?: string;
  machine_status?: string;
  temperature_celsius: number;
  vibration_peak?: number;
  vibration_rms?: number;
  cycle_time_ms: number;
  target_cycle_time_ms: number;
  cycle_time_deviation_percent?: number;
  anomaly_score: number;
  component_wear_percent?: number;
  critical_faults?: string[];
  power_consumption_kw?: number;
  timestamp?: string;
}

interface MachineSummary {
  machine_id: string;
  name: string;
  status: string;
  maintenance_priority: string;
  component_wear_percent: number;
  telemetry?: TelemetryData;
}

interface LineStatus {
  line_name: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'STOPPED';
  active_shift?: string;
  current_throughput_units_per_hour: number;
  target_throughput_units_per_hour: number;
  bottleneck_station: string;
  bottleneck_severity: 'LOW' | 'MODERATE' | 'CRITICAL';
  bottleneck_machine_id?: string;
  active_cells: number;
  idle_cells: number;
  supervisor_on_duty: string;
  last_incident: string;
  last_incident_type: string;
  machines?: MachineSummary[];
}

interface PlantDashboardData {
  [key: string]: LineStatus;
}

function extractMachineId(text?: string): string | null {
  if (!text) return null;
  return text.match(/MCH-[A-Z0-9-]+/)?.[0] ?? null;
}

/**
 * Plant dashboard — display + local expand/inspect only.
 * No callTool: NitroStudio does not feed widget tool results into chat.
 */
export default function PlantDashboard() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<PlantDashboardData>();

  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);

  const isDark = theme === 'dark';
  const colors = {
    bg: isDark ? '#0f172a' : '#ffffff',
    surface: isDark ? '#1e293b' : '#f8fafc',
    text: isDark ? '#f8fafc' : '#0f172a',
    muted: isDark ? '#94a3b8' : '#64748b',
    border: isDark ? '#334155' : '#e2e8f0',
    primary: '#1d4ed8',
    danger: '#dc2626',
    warn: '#d97706',
    ok: '#059669',
  };

  const lineIds = useMemo(() => (data ? Object.keys(data).sort() : []), [data]);
  const lines = useMemo(
    () => lineIds.map((id) => ({ id, ...data![id] })),
    [lineIds, data]
  );

  useEffect(() => {
    if (!lines.length || selectedLineId) return;
    const degraded = lines.find((l) => l.status === 'DEGRADED' || l.status === 'STOPPED');
    setSelectedLineId(degraded?.id ?? lines[0].id);
  }, [lines, selectedLineId]);

  const selected = lines.find((l) => l.id === selectedLineId) ?? null;
  const bottleneckMachineId =
    selected?.bottleneck_machine_id || extractMachineId(selected?.bottleneck_station) || null;

  const statusColor = (status: string) => {
    if (status === 'OPERATIONAL') return colors.ok;
    if (status === 'DEGRADED') return colors.warn;
    if (status === 'STOPPED' || status === 'NEEDS_MAINTENANCE') return colors.danger;
    return colors.muted;
  };

  const severityColor = (severity: string) => {
    if (severity === 'LOW') return '#2563eb';
    if (severity === 'MODERATE') return colors.warn;
    if (severity === 'CRITICAL' || severity === 'URGENT') return colors.danger;
    return colors.muted;
  };

  const selectLine = (lineId: string) => {
    setSelectedLineId(lineId);
    setTelemetry(null);
  };

  const inspectMachine = (machineId: string) => {
    if (telemetry?.machine_id === machineId) {
      setTelemetry(null);
      return;
    }
    const machine = selected?.machines?.find((m) => m.machine_id === machineId);
    if (!machine?.telemetry) return;
    setTelemetry({ ...machine.telemetry, machine_id: machineId });
  };

  if (!isReady) {
    return <div style={{ padding: '1.5rem', color: colors.text, background: colors.bg }}>Initializing…</div>;
  }

  if (!data || lines.length === 0) {
    return (
      <div style={{ padding: '1.5rem', color: colors.text, background: colors.bg }}>
        No assembly line data available.
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '1.25rem',
        fontFamily: 'system-ui, sans-serif',
        color: colors.text,
        background: colors.bg,
      }}
    >
      <div style={{ marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>Plant Operations</h2>
        <p style={{ margin: '0.35rem 0 0', fontSize: '0.85rem', color: colors.muted }}>
          Select a line to inspect. For full diagnostics, ask in chat (e.g. telemetry for MCH-KUKA-WELD-04).
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: lines.length >= 2 ? 'repeat(2, minmax(0, 1fr))' : '1fr',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        {lines.map((line) => {
          const isSelected = line.id === selectedLineId;
          const isCrisis = line.status === 'DEGRADED' || line.status === 'STOPPED';
          return (
            <button
              key={line.id}
              type="button"
              onClick={() => selectLine(line.id)}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                border: `2px solid ${isSelected ? colors.primary : isCrisis ? colors.danger : colors.border}`,
                borderRadius: '0.75rem',
                padding: '0.9rem',
                background: isSelected ? `${colors.primary}12` : colors.surface,
                color: colors.text,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{line.id}</div>
                  <div style={{ fontSize: '0.75rem', color: colors.muted }}>{line.line_name}</div>
                </div>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.45rem',
                    borderRadius: '0.25rem',
                    background: `${statusColor(line.status)}22`,
                    color: statusColor(line.status),
                    height: 'fit-content',
                  }}
                >
                  {line.status}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
                {line.current_throughput_units_per_hour}/{line.target_throughput_units_per_hour} u/hr
              </div>
              <div style={{ height: 6, background: colors.border, borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(line.current_throughput_units_per_hour / line.target_throughput_units_per_hour) * 100}%`,
                    height: '100%',
                    background: statusColor(line.status),
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div
          style={{
            border: `1px solid ${colors.border}`,
            borderRadius: '0.85rem',
            background: colors.surface,
            padding: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.85rem' }}>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 700 }}>
                {selected.id}: {selected.line_name}
              </div>
              <div style={{ fontSize: '0.8rem', color: colors.muted, marginTop: '0.2rem' }}>
                Supervisor {selected.supervisor_on_duty}
                {selected.active_shift ? ` · ${selected.active_shift.replace(/_/g, ' ')}` : ''}
              </div>
            </div>
            <span
              style={{
                height: 'fit-content',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '0.3rem 0.55rem',
                borderRadius: '0.35rem',
                background: `${statusColor(selected.status)}22`,
                color: statusColor(selected.status),
              }}
            >
              {selected.status}
            </span>
          </div>

          {selected.status === 'DEGRADED' && (
            <div
              style={{
                marginBottom: '0.85rem',
                padding: '0.7rem 0.8rem',
                borderRadius: '0.5rem',
                background: 'rgba(220,38,38,0.08)',
                border: '1px solid rgba(220,38,38,0.25)',
                color: colors.danger,
                fontSize: '0.8rem',
              }}
            >
              <strong>Urgent:</strong> {selected.last_incident_type}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '0.85rem' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: colors.muted }}>Throughput</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                {selected.current_throughput_units_per_hour} / {selected.target_throughput_units_per_hour} u/hr
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: colors.muted }}>Cells</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                {selected.active_cells} active · {selected.idle_cells} idle
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: colors.muted }}>Last incident</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                {new Date(selected.last_incident).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: colors.muted }}>Incident</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{selected.last_incident_type}</div>
            </div>
          </div>

          <div
            style={{
              marginBottom: '1rem',
              padding: '0.75rem',
              borderRadius: '0.5rem',
              background: `${severityColor(selected.bottleneck_severity)}14`,
              border: `1px solid ${severityColor(selected.bottleneck_severity)}40`,
            }}
          >
            <div style={{ fontSize: '0.72rem', color: colors.muted, marginBottom: '0.25rem' }}>Bottleneck</div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selected.bottleneck_station}</div>
            <div style={{ marginTop: '0.4rem' }}>
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '0.2rem 0.45rem',
                  borderRadius: '0.25rem',
                  background: severityColor(selected.bottleneck_severity),
                  color: '#fff',
                }}
              >
                {selected.bottleneck_severity}
              </span>
            </div>
          </div>

          {bottleneckMachineId && (
            <button
              type="button"
              onClick={() => inspectMachine(bottleneckMachineId)}
              style={{
                width: '100%',
                padding: '0.7rem 0.9rem',
                borderRadius: '0.55rem',
                border: 'none',
                background: colors.primary,
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                marginBottom: telemetry ? '1rem' : 0,
              }}
            >
              {telemetry?.machine_id === bottleneckMachineId
                ? 'Hide bottleneck telemetry'
                : `Inspect bottleneck · ${bottleneckMachineId}`}
            </button>
          )}

          {telemetry && (
            <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: '0.85rem' }}>
              <div style={{ fontWeight: 700, marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                Telemetry · {telemetry.machine_name || telemetry.machine_id}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem', marginBottom: '0.75rem' }}>
                <Gauge
                  label="Temperature"
                  value={`${telemetry.temperature_celsius.toFixed(1)}°C`}
                  alert={telemetry.temperature_celsius >= 80}
                  muted={colors.muted}
                  danger={colors.danger}
                  ok={colors.ok}
                />
                <Gauge
                  label="Vibration peak"
                  value={`${(telemetry.vibration_peak ?? telemetry.vibration_rms ?? 0).toFixed(2)} mm`}
                  alert={(telemetry.vibration_peak ?? 0) >= 0.35}
                  muted={colors.muted}
                  danger={colors.danger}
                  ok={colors.ok}
                />
                <Gauge
                  label="Cycle time"
                  value={`${telemetry.cycle_time_ms} ms`}
                  detail={`target ${telemetry.target_cycle_time_ms} ms`}
                  alert={telemetry.cycle_time_ms > telemetry.target_cycle_time_ms * 1.1}
                  muted={colors.muted}
                  danger={colors.danger}
                  ok={colors.ok}
                />
                <Gauge
                  label="Anomaly score"
                  value={telemetry.anomaly_score.toFixed(2)}
                  detail={telemetry.anomaly_score >= 0.7 ? 'CRITICAL' : 'nominal'}
                  alert={telemetry.anomaly_score >= 0.7}
                  muted={colors.muted}
                  danger={colors.danger}
                  ok={colors.ok}
                />
              </div>
              {typeof telemetry.component_wear_percent === 'number' && (
                <div style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                  Component wear: <strong>{telemetry.component_wear_percent}%</strong>
                  {telemetry.machine_status ? ` · ${telemetry.machine_status}` : ''}
                </div>
              )}
              {telemetry.critical_faults && telemetry.critical_faults.length > 0 && (
                <div
                  style={{
                    padding: '0.65rem 0.75rem',
                    borderRadius: '0.5rem',
                    background: 'rgba(220,38,38,0.08)',
                    border: '1px solid rgba(220,38,38,0.2)',
                    fontSize: '0.8rem',
                    color: colors.danger,
                  }}
                >
                  <strong>Critical faults:</strong> {telemetry.critical_faults.join(' · ')}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Gauge({
  label,
  value,
  detail,
  alert,
  muted,
  danger,
  ok,
}: {
  label: string;
  value: string;
  detail?: string;
  alert?: boolean;
  muted: string;
  danger: string;
  ok: string;
}) {
  return (
    <div
      style={{
        padding: '0.65rem',
        borderRadius: '0.5rem',
        border: `1px solid ${alert ? `${danger}55` : '#e2e8f033'}`,
        background: alert ? `${danger}10` : 'transparent',
      }}
    >
      <div style={{ fontSize: '0.68rem', color: muted }}>{label}</div>
      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: alert ? danger : ok }}>{value}</div>
      {detail && <div style={{ fontSize: '0.68rem', color: muted }}>{detail}</div>}
    </div>
  );
}
