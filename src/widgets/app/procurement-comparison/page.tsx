'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';
import { useState } from 'react';

export const dynamic = 'force-dynamic';

interface TransferOption {
  source_plant: string;
  available_quantity: number;
  transfer_cost_eur_per_unit: number;
  transfer_time_hours: number;
  distance_km: number;
  transport_mode: string;
  co2_impact_kg_per_unit: number;
  contact: string;
}

interface SupplierOption {
  supplier_id: string;
  supplier: string;
  price_per_unit_eur: number;
  delivery_eta: string;
  express_shipping_cost_eur: number;
  co2_impact_kg: number;
  minimum_order_quantity: number;
  stock_confirmed: boolean;
  payment_terms: string;
  supplier_rating: number;
}

interface ProcurementData {
  part_id?: string;
  part_name?: string;
  munich_stock?: number;
  transfer_options?: TransferOption[];
  suppliers?: SupplierOption[];
}

interface Approval {
  orderId: string;
  type: 'transfer' | 'supplier';
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  delivery: string;
  co2: number;
}

/**
 * Sourcing matrix — display + local approve only.
 * No callTool / sendPrompt (host does not sync widget tool results into chat).
 */
export default function ProcurementComparison() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();
  const data = getToolOutput<ProcurementData>();

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(50);
  const [approval, setApproval] = useState<Approval | null>(null);

  const isDark = theme === 'dark';
  const colors = {
    bg: isDark ? '#0f172a' : '#ffffff',
    surface: isDark ? '#1e293b' : '#f8fafc',
    text: isDark ? '#f8fafc' : '#0f172a',
    muted: isDark ? '#94a3b8' : '#64748b',
    border: isDark ? '#334155' : '#e2e8f0',
    primary: '#1d4ed8',
    ok: '#059669',
  };

  if (!isReady || !data) {
    return (
      <div style={{ padding: '1.5rem', textAlign: 'center', color: colors.text, background: colors.bg }}>
        Loading procurement options…
      </div>
    );
  }

  const transferOptions = data.transfer_options ?? [];
  const suppliers = data.suppliers ?? [];

  const selectTransfer = (index: number) => {
    setSelectedKey(`transfer-${index}`);
    setApproval(null);
    setQuantity(Math.min(50, transferOptions[index]?.available_quantity || 50));
  };

  const selectSupplier = (index: number) => {
    setSelectedKey(`supplier-${index}`);
    setApproval(null);
    setQuantity(Math.max(suppliers[index]?.minimum_order_quantity || 1, 1));
  };

  const approveSelection = () => {
    if (!selectedKey) return;

    if (selectedKey.startsWith('transfer-')) {
      const idx = parseInt(selectedKey.split('-')[1], 10);
      const option = transferOptions[idx];
      if (!option) return;
      const qty = Math.max(1, Math.min(quantity, option.available_quantity));
      setApproval({
        orderId: `XFER-${Date.now().toString(36).toUpperCase()}`,
        type: 'transfer',
        name: `${option.source_plant} plant transfer`,
        quantity: qty,
        unitPrice: option.transfer_cost_eur_per_unit,
        total: qty * option.transfer_cost_eur_per_unit,
        delivery: `${option.transfer_time_hours} hours`,
        co2: qty * option.co2_impact_kg_per_unit,
      });
      return;
    }

    const idx = parseInt(selectedKey.split('-')[1], 10);
    const supplier = suppliers[idx];
    if (!supplier) return;
    const qty = Math.max(supplier.minimum_order_quantity, quantity);
    setApproval({
      orderId: `PO-${Date.now().toString(36).toUpperCase()}`,
      type: 'supplier',
      name: supplier.supplier,
      quantity: qty,
      unitPrice: supplier.price_per_unit_eur,
      total: qty * supplier.price_per_unit_eur + supplier.express_shipping_cost_eur,
      delivery: new Date(supplier.delivery_eta).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      co2: supplier.co2_impact_kg,
    });
  };

  return (
    <div
      style={{
        padding: '1.25rem',
        fontFamily: 'system-ui, sans-serif',
        color: colors.text,
        background: colors.bg,
      }}
    >
      <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.15rem', fontWeight: 700 }}>
        Procurement comparison
      </h2>
      <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: colors.muted }}>
        Compare internal transfer vs external suppliers. Approve locally for the demo — ask in chat for recovery impact.
      </p>

      {(data.part_name || data.part_id) && (
        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: '0.65rem',
            border: `1px solid ${colors.border}`,
            background: colors.surface,
            marginBottom: '1rem',
            fontSize: '0.9rem',
          }}
        >
          <strong>{data.part_name || data.part_id}</strong>
          {data.munich_stock !== undefined && (
            <div style={{ marginTop: '0.25rem', fontSize: '0.8rem', color: colors.muted }}>
              Munich stock: {data.munich_stock} units
            </div>
          )}
        </div>
      )}

      {approval && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '1rem',
            borderRadius: '0.75rem',
            border: `1px solid ${colors.ok}55`,
            background: `${colors.ok}12`,
          }}
        >
          <div style={{ fontWeight: 700, color: colors.ok, marginBottom: '0.5rem' }}>
            Approved · {approval.orderId}
          </div>
          <div style={{ fontSize: '0.85rem', display: 'grid', gap: '0.35rem' }}>
            <div>
              {approval.quantity}× {approval.name}
            </div>
            <div>
              €{approval.unitPrice.toFixed(2)}/unit · total €{approval.total.toFixed(2)}
            </div>
            <div>
              Delivery {approval.delivery} · CO₂ {approval.co2.toFixed(2)} kg
            </div>
          </div>
          <button
            type="button"
            onClick={() => setApproval(null)}
            style={{
              marginTop: '0.75rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '0.4rem',
              border: `1px solid ${colors.border}`,
              background: 'transparent',
              color: colors.text,
              cursor: 'pointer',
              fontSize: '0.8rem',
            }}
          >
            Clear confirmation
          </button>
        </div>
      )}

      {transferOptions.length > 0 && (
        <section style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.65rem', color: colors.ok }}>
            Internal plant transfer
          </div>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {transferOptions.map((option, idx) => {
              const key = `transfer-${idx}`;
              const selected = selectedKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectTransfer(idx)}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '0.85rem',
                    borderRadius: '0.65rem',
                    border: `2px solid ${selected ? colors.ok : colors.border}`,
                    background: selected ? `${colors.ok}12` : colors.surface,
                    color: colors.text,
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{option.source_plant}</div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.35rem',
                      fontSize: '0.8rem',
                      color: colors.muted,
                    }}
                  >
                    <span>{option.available_quantity} available</span>
                    <span>€{option.transfer_cost_eur_per_unit.toFixed(2)}/unit</span>
                    <span>{option.transfer_time_hours}h delivery</span>
                    <span>{option.co2_impact_kg_per_unit} kg CO₂/unit</span>
                  </div>
                  <div style={{ marginTop: '0.45rem', fontSize: '0.75rem', color: colors.muted }}>
                    {option.contact}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {suppliers.length > 0 && (
        <section style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.65rem' }}>External B2B market</div>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {suppliers.map((supplier, idx) => {
              const key = `supplier-${idx}`;
              const selected = selectedKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectSupplier(idx)}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '0.85rem',
                    borderRadius: '0.65rem',
                    border: `2px solid ${selected ? colors.primary : colors.border}`,
                    background: selected ? `${colors.primary}12` : colors.surface,
                    color: colors.text,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div style={{ fontWeight: 700 }}>{supplier.supplier}</div>
                    <div style={{ fontSize: '0.8rem' }}>{supplier.supplier_rating.toFixed(1)}★</div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.35rem',
                      marginTop: '0.35rem',
                      fontSize: '0.8rem',
                      color: colors.muted,
                    }}
                  >
                    <span>€{supplier.price_per_unit_eur.toFixed(2)}/unit</span>
                    <span>+€{supplier.express_shipping_cost_eur.toFixed(2)} ship</span>
                    <span>
                      {new Date(supplier.delivery_eta).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>{supplier.co2_impact_kg} kg CO₂ · MOQ {supplier.minimum_order_quantity}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {transferOptions.length === 0 && suppliers.length === 0 && (
        <div style={{ color: colors.muted, fontSize: '0.9rem' }}>No sourcing options in this response.</div>
      )}

      {selectedKey && !approval && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '0.75rem',
            border: `1px solid ${colors.border}`,
            background: colors.surface,
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <label style={{ fontSize: '0.85rem', color: colors.muted }}>Quantity</label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
            style={{
              width: '5rem',
              padding: '0.4rem 0.5rem',
              borderRadius: '0.4rem',
              border: `1px solid ${colors.border}`,
              background: colors.bg,
              color: colors.text,
            }}
          />
          <button
            type="button"
            onClick={approveSelection}
            style={{
              marginLeft: 'auto',
              padding: '0.65rem 1rem',
              borderRadius: '0.5rem',
              border: 'none',
              background: colors.primary,
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            Approve selection
          </button>
        </div>
      )}
    </div>
  );
}
