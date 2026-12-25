"use client";

import React, { useState } from "react";
import Link from "next/link";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { formatInrCompact } from "@/lib/api-client";

export default function BidExplorerPage() {
  const { bids, showToast } = useWorkspace();
  const [search, setSearch] = useState("");
  const [verdictFilter, setVerdictFilter] = useState("ALL");
  const [partialOnly, setPartialOnly] = useState(false);

  const filtered = bids.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      b.primary_boq_number.toLowerCase().includes(q) ||
      b.gem_bid_number.toLowerCase().includes(q) ||
      b.title.toLowerCase().includes(q) ||
      b.organization.toLowerCase().includes(q);
    const matchVerdict =
      verdictFilter === "ALL" || b.eligibility_verdict === verdictFilter;
    const matchPartial = !partialOnly || b.classification.can_bid_partially;
    return matchText && matchVerdict && matchPartial;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Smart Bid Explorer</h1>
          <p className="page-subtitle">
            Filter by canonical BOQ Number, 12-dimension commercial tags, MSE/MII preferences, and partial ITEM_WISE eligibility.
          </p>
        </div>
        <button
          type="button"
          id="trigger-sync-btn"
          className="btn btn-secondary"
          onClick={() =>
            showToast("24h Lazy Metadata Sync queued (zero heavy downloads until referred).")
          }
        >
          Run 24h Metadata Sync
        </button>
      </div>

      <section className="surface surface-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div className="field-group" style={{ flex: "1 1 260px" }}>
            <label className="field-label" htmlFor="explorer-search">
              Search BOQ Number, Bid No., or Buyer
            </label>
            <input
              id="explorer-search"
              className="field-input"
              placeholder="e.g. BOQ-AIIMS-2026-99, UPS, Railways..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="field-group" style={{ minWidth: 210 }}>
            <label className="field-label" htmlFor="explorer-verdict">
              Eligibility Verdict
            </label>
            <select
              id="explorer-verdict"
              className="field-select"
              value={verdictFilter}
              onChange={(e) => setVerdictFilter(e.target.value)}
            >
              <option value="ALL">All Verdicts</option>
              <option value="ELIGIBLE_VIA_EXEMPTION">Eligible via MSE/Startup Waiver</option>
              <option value="CONDITIONALLY_ELIGIBLE">Conditionally Eligible</option>
              <option value="INELIGIBLE">Ineligible (Skip)</option>
            </select>
          </div>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingBottom: 8,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={partialOnly}
              onChange={(e) => setPartialOnly(e.target.checked)}
            />
            <span>ITEM_WISE Partial Bidding Only</span>
          </label>
        </div>
      </section>

      <section className="surface">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Canonical BOQ / Bid No.</th>
                <th>Title &amp; 12-Dim Tags</th>
                <th>Estimated Value</th>
                <th>Lifecycle / Live Check</th>
                <th>Verdict</th>
                <th>Workspace</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((bid) => (
                <tr key={bid.id}>
                  <td>
                    <div className="mono" style={{ fontWeight: 700 }}>
                      {bid.primary_boq_number}
                    </div>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                      {bid.gem_bid_number}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{bid.title}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                      {bid.organization} · {bid.state}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                      <span className="badge badge-neutral">{bid.classification.offering_type}</span>
                      <span className="badge badge-neutral">{bid.classification.buyer_segment}</span>
                      {bid.classification.mse_purchase_pref && (
                        <span className="badge badge-success">MSE L1+15%</span>
                      )}
                      {bid.classification.mii_purchase_pref && (
                        <span className="badge badge-info">MII L1+20%</span>
                      )}
                    </div>
                  </td>
                  <td className="mono num" style={{ fontWeight: 600 }}>
                    {formatInrCompact(bid.estimated_value_inr)}
                  </td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <span className="badge badge-neutral">{bid.storage_lifecycle_category}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ justifyContent: "flex-start", paddingLeft: 0 }}
                        onClick={() =>
                          showToast(
                            `On-demand live check for ${bid.gem_bid_number}: ${bid.live_status} (closes ${bid.end_at.slice(0, 10)}).`
                          )
                        }
                      >
                        Verify Live Status
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        bid.eligibility_verdict === "INELIGIBLE"
                          ? "badge-danger"
                          : bid.eligibility_verdict === "CONDITIONALLY_ELIGIBLE"
                          ? "badge-warning"
                          : "badge-success"
                      }`}
                    >
                      {bid.eligibility_verdict.replaceAll("_", " ")} ({bid.fit_score})
                    </span>
                  </td>
                  <td>
                    <Link href={`/bids/${bid.id}`} className="btn btn-primary btn-sm">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)", padding: 28 }}>
                    No bids match your active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
