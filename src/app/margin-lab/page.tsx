"use client";

import React, { useMemo, useState } from "react";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { formatInr } from "@/lib/api-client";
import { DEMO_COST_PRESETS } from "@/lib/demo-data";

export default function MarginLabPage() {
  const { showToast } = useWorkspace();
  const [presetCode, setPresetCode] = useState("IT_HARDWARE");
  const [unitCogs, setUnitCogs] = useState(82000);
  const [quantity, setQuantity] = useState(12);
  const [consigneeSites, setConsigneeSites] = useState(3);
  const [targetMarginPct, setTargetMarginPct] = useState(12.5);
  const [floorMarginPct, setFloorMarginPct] = useState(5.5);
  const [liveRaL1, setLiveRaL1] = useState(1340000);
  const [raStepPct, setRaStepPct] = useState(0.5);

  const preset = useMemo(
    () => DEMO_COST_PRESETS.find((p) => p.preset_code === presetCode) || DEMO_COST_PRESETS[0],
    [presetCode]
  );

  const handlePresetChange = (code: string) => {
    setPresetCode(code);
    const p = DEMO_COST_PRESETS.find((x) => x.preset_code === code);
    if (p) {
      setTargetMarginPct(p.recommended_target_margin_pct);
      setFloorMarginPct(p.recommended_floor_margin_pct);
    }
  };

  // Client-side deterministic margin and Reverse Auction floor calculator for demo mode
  const calc = useMemo(() => {
    const baseCogs = Math.max(1, unitCogs * quantity);
    const freightFactor = 1 + (Math.max(1, consigneeSites) - 1) * 0.25;
    const freight = baseCogs * (preset.freight_pct_per_site / 100) * freightFactor;
    const installation = baseCogs * (preset.installation_pct / 100);
    const warranty = baseCogs * (preset.warranty_amc_reserve_pct / 100);
    const ldBuffer = baseCogs * (preset.ld_risk_buffer_pct / 100);
    const overhead = baseCogs * (preset.overhead_pct / 100);
    const financing = baseCogs * 0.12 * (preset.expected_crac_payment_days / 365);

    const preFee = baseCogs + freight + installation + warranty + ldBuffer + overhead + financing;
    const effectiveFloor = Math.min(floorMarginPct, targetMarginPct);
    const approxOrder = preFee * (1 + targetMarginPct / 100);
    const gemFee = approxOrder <= 500000 ? 0 : Math.min(approxOrder * 0.0045, 300000);
    const totalLanded = preFee + gemFee;

    const gstMult = 1 + preset.default_gst_pct / 100;
    const breakEvenIncl = totalLanded * gstMult;
    const hardFloorIncl = totalLanded * (1 + effectiveFloor / 100) * gstMult;
    const recommendedIncl = totalLanded * (1 + targetMarginPct / 100) * gstMult;
    const expectedProfit = recommendedIncl / gstMult - totalLanded;

    const nextRaBid = liveRaL1 * (1 - raStepPct / 100);
    let raSignal: "GREEN_BID_SAFE" | "AMBER_NEAR_FLOOR" | "RED_STOP_WALK_AWAY" = "GREEN_BID_SAFE";
    if (nextRaBid < hardFloorIncl) {
      raSignal = "RED_STOP_WALK_AWAY";
    } else if (nextRaBid <= hardFloorIncl * 1.03) {
      raSignal = "AMBER_NEAR_FLOOR";
    }

    const sensitivity = [-8, -5, -2.5, 0, 2.5, 5].map((delta) => {
      const quoted = recommendedIncl * (1 + delta / 100);
      const excl = quoted / gstMult;
      const profit = excl - totalLanded;
      const margin = excl > 0 ? (profit / excl) * 100 : 0;
      const status =
        quoted < hardFloorIncl
          ? "BELOW_FLOOR_LOSS"
          : margin < targetMarginPct * 0.8
          ? "TIGHT"
          : "HEALTHY";
      return { delta, quoted, profit, margin, status };
    });

    return {
      baseCogs,
      freight,
      installation,
      warranty,
      ldBuffer,
      overhead,
      financing,
      gemFee,
      totalLanded,
      breakEvenIncl,
      hardFloorIncl,
      recommendedIncl,
      expectedProfit,
      nextRaBid,
      raSignal,
      sensitivity,
    };
  }, [unitCogs, quantity, consigneeSites, preset, targetMarginPct, floorMarginPct, liveRaL1, raStepPct]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Deterministic Margin Lab &amp; Reverse Auction Guardrail</h1>
          <p className="page-subtitle">
            Zero-LLM rupee arithmetic · Tenant COGS encrypted at rest via AES-256-GCM when saved to backend.
          </p>
        </div>
        <button
          type="button"
          id="save-margin-floor-btn"
          className="btn btn-primary"
          onClick={() =>
            showToast(
              `Saved encrypted Margin Simulation: Hard Walk-Away Floor locked at ${formatInr(calc.hardFloorIncl)}.`
            )
          }
        >
          Lock Walk-Away Floor (AES-256-GCM)
        </button>
      </div>

      {/* Live Output Strip */}
      <section className="kpi-strip">
        <div className="kpi-card">
          <div className="kpi-label">Total Landed Cost (Excl. GST)</div>
          <div className="kpi-value mono num">{formatInr(calc.totalLanded)}</div>
          <div className="kpi-meta">Includes GeM fee ({formatInr(calc.gemFee)}) &amp; {preset.expected_crac_payment_days}d CRAC</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Break-Even Price (Incl. {preset.default_gst_pct}% GST)</div>
          <div className="kpi-value mono num">{formatInr(calc.breakEvenIncl)}</div>
          <div className="kpi-meta">0% profit line — never cross</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Hard Walk-Away Floor</div>
          <div className="kpi-value mono num" style={{ color: "var(--status-danger-text)" }}>
            {formatInr(calc.hardFloorIncl)}
          </div>
          <div className="kpi-meta">Minimum {floorMarginPct.toFixed(1)}% floor margin</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Recommended Bid Price</div>
          <div className="kpi-value mono num" style={{ color: "var(--status-success-text)" }}>
            {formatInr(calc.recommendedIncl)}
          </div>
          <div className="kpi-meta">Est. Net Profit: {formatInr(calc.expectedProfit)}</div>
        </div>
      </section>

      <div className="grid-2">
        {/* Controls Panel */}
        <section className="surface surface-pad" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="surface-title">1. Cost Build-Up Inputs &amp; Indian GeM Presets</h2>

          <div className="field-group">
            <label className="field-label" htmlFor="preset-select">
              Indian GeM Category Cost Preset
            </label>
            <select
              id="preset-select"
              className="field-select"
              value={presetCode}
              onChange={(e) => handlePresetChange(e.target.value)}
            >
              {DEMO_COST_PRESETS.map((p) => (
                <option key={p.preset_code} value={p.preset_code}>
                  {p.label} (GST {p.default_gst_pct}%)
                </option>
              ))}
            </select>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{preset.notes}</span>
          </div>

          <div className="grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="unit-cogs-input">
                Unit Supplier COGS (INR)
              </label>
              <input
                id="unit-cogs-input"
                type="number"
                className="field-input mono"
                value={unitCogs}
                min={100}
                step={1000}
                onChange={(e) => setUnitCogs(Number(e.target.value) || 0)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="qty-input">
                Quantity
              </label>
              <input
                id="qty-input"
                type="number"
                className="field-input mono"
                value={quantity}
                min={1}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="sites-slider">
              Delivery Consignee Sites: <strong className="mono">{consigneeSites}</strong>{" "}
              (Freight Reserve: <span className="mono">{formatInr(calc.freight)}</span>)
            </label>
            <input
              id="sites-slider"
              type="range"
              min={1}
              max={15}
              value={consigneeSites}
              onChange={(e) => setConsigneeSites(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="target-margin-slider">
              Target Net Margin: <strong className="mono">{targetMarginPct.toFixed(1)}%</strong>
            </label>
            <input
              id="target-margin-slider"
              type="range"
              min={3}
              max={30}
              step={0.5}
              value={targetMarginPct}
              onChange={(e) => setTargetMarginPct(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="floor-margin-slider">
              Hard Walk-Away Floor Margin: <strong className="mono">{floorMarginPct.toFixed(1)}%</strong>
            </label>
            <input
              id="floor-margin-slider"
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={floorMarginPct}
              onChange={(e) => setFloorMarginPct(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: "6px 12px",
              paddingTop: 10,
              borderTop: "1px solid var(--border-hairline)",
              fontSize: 12.5,
            }}
          >
            <span>Base COGS</span>
            <span className="mono num">{formatInr(calc.baseCogs)}</span>
            <span>Multi-Site Freight</span>
            <span className="mono num">{formatInr(calc.freight)}</span>
            <span>Installation &amp; Commissioning</span>
            <span className="mono num">{formatInr(calc.installation)}</span>
            <span>Warranty / AMC Reserve</span>
            <span className="mono num">{formatInr(calc.warranty)}</span>
            <span>CRAC Working Capital Financing ({preset.expected_crac_payment_days}d)</span>
            <span className="mono num">{formatInr(calc.financing)}</span>
            <span>LD Buffer + Overhead + GeM Fee</span>
            <span className="mono num">
              {formatInr(calc.ldBuffer + calc.overhead + calc.gemFee)}
            </span>
          </div>
        </section>

        {/* Live RA Guardrail & Sensitivity Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <section className="surface surface-pad">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 className="surface-title">2. Live Reverse Auction (RA) Floor Guardrail</h2>
              <span
                id="ra-live-signal"
                className={`badge ${
                  calc.raSignal === "RED_STOP_WALK_AWAY"
                    ? "badge-danger"
                    : calc.raSignal === "AMBER_NEAR_FLOOR"
                    ? "badge-warning"
                    : "badge-success"
                }`}
              >
                {calc.raSignal.replaceAll("_", " ")}
              </span>
            </div>
            <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "var(--text-secondary)" }}>
              No GeM login needed: enter the live L1 price you see in GeM&apos;s RA room to check
              whether the next decrement keeps you profitable.
            </p>
            <div className="grid-2" style={{ marginBottom: 12 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="live-ra-l1-input">
                  Current GeM RA L1 Price (Incl. GST)
                </label>
                <input
                  id="live-ra-l1-input"
                  type="number"
                  className="field-input mono"
                  value={liveRaL1}
                  step={10000}
                  onChange={(e) => setLiveRaL1(Number(e.target.value) || 0)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="ra-step-input">
                  RA Decrement Step (%)
                </label>
                <input
                  id="ra-step-input"
                  type="number"
                  className="field-input mono"
                  value={raStepPct}
                  min={0.1}
                  max={5}
                  step={0.1}
                  onChange={(e) => setRaStepPct(Number(e.target.value) || 0.5)}
                />
              </div>
            </div>
            <div className="citation-quote">
              Next required RA bid: <strong className="mono">{formatInr(calc.nextRaBid)}</strong>{" "}
              vs. Hard Walk-Away Floor:{" "}
              <strong className="mono">{formatInr(calc.hardFloorIncl)}</strong>.{" "}
              {calc.raSignal === "RED_STOP_WALK_AWAY"
                ? "STOP BIDDING — crossing this line erodes margin below your walk-away floor."
                : calc.raSignal === "AMBER_NEAR_FLOOR"
                ? "CAUTION — within 3% of walk-away floor."
                : "SAFE — comfortable margin buffer remains."}
            </div>
          </section>

          <section className="surface">
            <div className="surface-header">
              <h2 className="surface-title">3. Price Sensitivity Matrix</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Delta</th>
                    <th>Quoted (Incl. GST)</th>
                    <th>Net Profit</th>
                    <th>Net Margin</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {calc.sensitivity.map((pt) => (
                    <tr key={pt.delta}>
                      <td className="mono">{pt.delta > 0 ? `+${pt.delta}%` : `${pt.delta}%`}</td>
                      <td className="mono num">{formatInr(pt.quoted)}</td>
                      <td className="mono num">{formatInr(pt.profit)}</td>
                      <td className="mono num">{pt.margin.toFixed(2)}%</td>
                      <td>
                        <span
                          className={`badge ${
                            pt.status === "HEALTHY"
                              ? "badge-success"
                              : pt.status === "TIGHT"
                              ? "badge-warning"
                              : "badge-danger"
                          }`}
                        >
                          {pt.status.replaceAll("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
