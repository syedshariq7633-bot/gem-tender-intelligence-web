"use client";

import React, { useState } from "react";
import Link from "next/link";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import type { BoqItemRecord } from "@/types/gem";

const REQ_LABELS: Record<string, string> = {
  CORE_EQUIPMENT_SUPPLY: "Core Equipment & Goods Supply",
  CONSUMABLES_AND_SPARES: "Consumables, Reagents & Spares",
  INSTALLATION_AND_COMMISSIONING: "Installation, Site Prep & Commissioning",
  AMC_CAMC_AND_SUPPORT: "AMC / CAMC, Warranty & SLA Support",
  MANPOWER_AND_FACILITY_SERVICES: "Manpower, Security & Facility Operations",
  TURNKEY_CIVIL_AND_WORKS: "Turnkey Civil, Electrical & EPC Works",
  SOFTWARE_CLOUD_AND_TRAINING: "Software, Cloud Licenses & Training",
};

export default function BoqStudioPage() {
  const { bids, boqItemsByBid, verifyBoqItem, showToast } = useWorkspace();
  const [onlyReview, setOnlyReview] = useState(false);
  const [groupByRequirement, setGroupByRequirement] = useState(true);

  const primaryBid = bids[0];
  const items = boqItemsByBid[primaryBid.id] || [];
  const visible = onlyReview ? items.filter((i) => i.needs_human_review) : items;
  const proposedItems = items.filter((i) => i.is_new_category_proposed && !i.is_user_verified);

  const groupedEntries: [string, BoqItemRecord[]][] = groupByRequirement
    ? Object.entries(
        visible.reduce<Record<string, BoqItemRecord[]>>((acc, item) => {
          const k = item.requirement_type || "CORE_EQUIPMENT_SUPPLY";
          acc[k] = [...(acc[k] || []), item];
          return acc;
        }, {})
      )
    : [["ALL", visible]];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">BOQ Re-Categorization &amp; Dynamic Taxonomy Studio</h1>
          <p className="page-subtitle">
            Maps messy BOQs to 33 built-in categories, auto-discovers brand-new categories for unseen items, and organizes every line by procurement requirement type.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href={`/bids/${primaryBid.id}`} className="btn btn-secondary">
            Open Parent Bid
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              showToast(`Exported formula-safe BOQ Excel for ${primaryBid.primary_boq_number}.`)
            }
          >
            Download Clean BOQ (.xlsx)
          </button>
        </div>
      </div>

      {/* Auto-Discovered New Categories Banner */}
      {proposedItems.length > 0 && (
        <section className="surface surface-pad" style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <span className="badge badge-warning">Auto-Discovered New Category Listing</span>
              <div style={{ fontWeight: 650, fontSize: 14, marginTop: 6 }}>
                {proposedItems.length} unseen category auto-created outside the 33 built-in categories
              </div>
              <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "var(--text-secondary)" }}>
                Promote it to Active once verified—all future bids mentioning those keywords or HSN chapter will match it automatically.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {proposedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  id={`approve-dyn-${item.id}`}
                  className="btn btn-success btn-sm"
                  onClick={() =>
                    verifyBoqItem(
                      primaryBid.id,
                      item.id,
                      item.canonical_category_name,
                      item.hsn_sac_code
                    )
                  }
                >
                  Approve &amp; Learn &ldquo;{item.canonical_category_name}&rdquo;
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="surface surface-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span className="mono badge badge-info">{primaryBid.primary_boq_number}</span>
            <span style={{ marginLeft: 10, fontWeight: 600 }}>{primaryBid.title}</span>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={groupByRequirement}
                onChange={(e) => setGroupByRequirement(e.target.checked)}
              />
              Organize by Requirement Type
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={onlyReview}
                onChange={(e) => setOnlyReview(e.target.checked)}
              />
              Needs Review Only (&lt;70%)
            </label>
          </div>
        </div>
      </section>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {groupedEntries.map(([reqKey, rows]) => (
          <section key={reqKey} className="surface">
            {groupByRequirement && (
              <div className="surface-header">
                <h2 className="surface-title">
                  {REQ_LABELS[reqKey] || reqKey} ({rows.length})
                </h2>
                <span className="mono badge badge-neutral">{reqKey}</span>
              </div>
            )}
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Original Messy Buyer Text</th>
                    <th>Repaired / Auto-Discovered Category &amp; HSN</th>
                    <th>Requirement &amp; Nature</th>
                    <th>Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="mono">{row.row_index}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{row.raw_title}</div>
                        <div className="badge badge-danger" style={{ marginTop: 4 }}>
                          Raw: {row.raw_category}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{row.clean_title}</div>
                        <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
                          <span className="badge badge-info">{row.canonical_category_name}</span>
                          {row.is_new_category_proposed && !row.is_user_verified && (
                            <span className="badge badge-warning">New Auto-Discovered</span>
                          )}
                          <span className="mono badge badge-neutral">HSN {row.hsn_sac_code}</span>
                          <span className="mono badge badge-neutral">{row.gem_quadrant}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                          {row.recategorization_reason}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span className="badge badge-neutral">
                            {REQ_LABELS[row.requirement_type] || row.requirement_type}
                          </span>
                          <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                            {row.item_nature}
                          </span>
                        </div>
                      </td>
                      <td>
                        {row.is_user_verified ? (
                          <span className="badge badge-success">Verified &amp; Learned</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              verifyBoqItem(
                                primaryBid.id,
                                row.id,
                                row.canonical_category_name,
                                row.hsn_sac_code
                              )
                            }
                          >
                            Approve ({Math.round(row.confidence_score * 100)}%)
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
