"use client";

import React from "react";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { formatInrCompact } from "@/lib/api-client";
import { DEMO_CATALOG_GAPS } from "@/lib/demo-data";

const ROADMAP_BY_PERSONA: Record<string, string[]> = {
  NEW_STARTER: [
    "Days 1–15: Complete GeM Seller Profile, Caution Money & Udyam/DPIIT verification.",
    "Days 16–45: Publish 5–10 Q3/Q4 open-brand or service catalogs with clean HSN & GST mapping.",
    "Days 46–90: Target MSE-exempted bids under ₹25L to build your first 3 CRAC ratings safely.",
  ],
  GROWING_SME: [
    "Phase 1: Close high-frequency HSN catalog gaps uncovered from active GeM BOQs.",
    "Phase 2: Secure standing OEM reseller authorizations in Q2 categories.",
    "Phase 3: Target ITEM_WISE composite BOQs & Rate Contracts for steady recurring volume.",
  ],
  ESTABLISHED_OEM: [
    "Phase 1: Audit GeM OEM Panel & Q1/Q2 brand authorization across core revenue HSNs.",
    "Phase 2: Upload verified MII Class-I (>=50% local content) declarations to lock L1+20% edge.",
    "Phase 3: Map recurring ministry BOQ specs to pre-approved catalog variants.",
  ],
};

export default function CatalogPlannerPage() {
  const { persona, showToast } = useWorkspace();
  const steps = ROADMAP_BY_PERSONA[persona];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Demand-Backed GeM Catalog &amp; Quadrant Planner</h1>
          <p className="page-subtitle">
            Matches scraped BOQ category demand against your current HSN catalog to pinpoint high-ROI Q1–Q4 additions.
          </p>
        </div>
      </div>

      <section className="surface surface-pad" style={{ marginBottom: 18 }}>
        <h2 className="surface-title" style={{ marginBottom: 10 }}>
          Tailored Quadrant Roadmap ({persona.replaceAll("_", " ")})
        </h2>
        <ol style={{ margin: 0, paddingLeft: 18, color: "var(--text-secondary)", fontSize: 13.5 }}>
          {steps.map((s, i) => (
            <li key={i} style={{ marginBottom: 6 }}>
              {s}
            </li>
          ))}
        </ol>
      </section>

      <section className="surface">
        <div className="surface-header">
          <h2 className="surface-title">Top Uncovered BOQ Demand Gaps</h2>
          <span className="badge badge-info">33-Category GeM + HSN Taxonomy</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category &amp; HSN</th>
                <th>Target Quadrant</th>
                <th>Active Demand</th>
                <th>Recommended Positioning Action</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CATALOG_GAPS.map((gap) => (
                <tr key={gap.canonical_category_code}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{gap.category_name}</div>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                      HSN {gap.hsn_sac_code} · {gap.vertical}
                    </div>
                  </td>
                  <td>
                    <span className="mono badge badge-info">{gap.recommended_quadrant}</span>
                  </td>
                  <td className="mono num">
                    <div style={{ fontWeight: 700 }}>{gap.demand_bid_count} bids</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {formatInrCompact(gap.total_market_value_inr)}
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                    {gap.action_recommendation}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        showToast(`Added ${gap.category_name} (HSN ${gap.hsn_sac_code}) to catalog onboarding queue.`)
                      }
                    >
                      Plan SKU
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
