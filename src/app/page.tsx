"use client";

import React from "react";
import Link from "next/link";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { formatInrCompact } from "@/lib/api-client";
import { DEMO_CLEANUP_RECEIPTS, DEMO_VAULT_ITEMS } from "@/lib/demo-data";

function verdictBadgeClass(verdict: string): string {
  if (verdict === "ELIGIBLE" || verdict === "ELIGIBLE_VIA_EXEMPTION") return "badge-success";
  if (verdict === "CONDITIONALLY_ELIGIBLE") return "badge-warning";
  return "badge-danger";
}

const PERSONA_BANNER: Record<string, { headline: string; body: string }> = {
  NEW_STARTER: {
    headline: "New Starter Focus (MSE / DPIIT Startup)",
    body: "Prioritizing bids with Turnover & EMD waivers, ITEM_WISE partial schedules, and low cash-flow risk. Verify OEM MAF requirements and lock your Hard Walk-Away Floor before quoting.",
  },
  GROWING_SME: {
    headline: "Growing SME Focus (Scaling Catalogue & Multi-Item BOQs)",
    body: "Highlighting composite Goods+AMC opportunities, MSE L1+15% purchase preference bands, and Q2/Q3 catalog expansion gaps where commodity traders drop out.",
  },
  ESTABLISHED_OEM: {
    headline: "Established OEM Focus (Q1/Q2 Brand & MII Class-I Defense)",
    body: "Tracking high-value ministry & CPSU bids with MII Class-I L1+20% advantage, restrictive ATC pre-bid challenges, and controlled distributor MAF strategy.",
  },
};

export default function CommandDeskPage() {
  const { persona, bids } = useWorkspace();
  const eligibleCount = bids.filter((b) => b.eligibility_verdict !== "INELIGIBLE").length;
  const urgentVault = DEMO_VAULT_ITEMS.filter(
    (d) => d.urgency === "EXPIRED" || d.urgency === "CRITICAL_7D" || d.urgency === "HIGH_15D"
  );
  const pinnedCount = bids.filter(
    (b) => b.storage_lifecycle_category === "ACTIVE_PURSUIT_PINNED"
  ).length;
  const avgFit = Math.round(
    bids.reduce((acc, b) => acc + b.fit_score, 0) / Math.max(bids.length, 1)
  );
  const banner = PERSONA_BANNER[persona];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">GeM Bid Advisory Command Desk</h1>
          <p className="page-subtitle">
            24-hour lazy metadata sync active · Heavy documents downloaded on-demand &amp; auto-purged after expiry or order fulfillment.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href="/margin-lab" className="btn btn-secondary">
            Open Margin Lab
          </Link>
          <Link href="/bids" className="btn btn-primary">
            Explore All Bids
          </Link>
        </div>
      </div>

      {/* Persona Context Strip */}
      <section className="surface surface-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{banner.headline}</div>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
              {banner.body}
            </p>
          </div>
          <Link href="/onboarding" className="btn btn-secondary btn-sm" style={{ alignSelf: "center" }}>
            Edit Business Profile
          </Link>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="kpi-strip" aria-label="Key Metrics">
        <div className="kpi-card">
          <div className="kpi-label">Actionable GeM Matches</div>
          <div className="kpi-value num">{eligibleCount}</div>
          <div className="kpi-meta">Out of {bids.length} tracked opportunities</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Average Fit Score</div>
          <div className="kpi-value num">{avgFit}/100</div>
          <div className="kpi-meta">Deterministic 12-dimension rules</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Expiry Vault Attention</div>
          <div className="kpi-value num" style={{ color: "var(--status-danger-text)" }}>
            {urgentVault.length}
          </div>
          <div className="kpi-meta">1 expired · 2 expiring within 15 days</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Storage Footprint Guard</div>
          <div className="kpi-value num">{pinnedCount} Pinned</div>
          <div className="kpi-meta">7.38 MB reclaimed in last 24h sweep</div>
        </div>
      </section>

      <div className="grid-main-aside">
        {/* Ranked Opportunity Queue */}
        <section className="surface">
          <div className="surface-header">
            <h2 className="surface-title">Priority Bid &amp; BOQ Queue</h2>
            <span className="badge badge-info">Zero-Credential Safe Mode</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bid &amp; BOQ Number</th>
                  <th>Opportunity</th>
                  <th>Value</th>
                  <th>Eligibility &amp; Fit</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid) => (
                  <tr key={bid.id}>
                    <td>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 12.5 }}>
                        {bid.primary_boq_number}
                      </div>
                      <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                        {bid.gem_bid_number}
                      </div>
                      {bid.specialist_verified && (
                        <span className="badge badge-success" style={{ marginTop: 4 }}>
                          Specialist Verified
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{bid.title}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                        {bid.organization} · {bid.state}
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                        <span className="badge badge-neutral">{bid.classification.seller_channel}</span>
                        {bid.classification.can_bid_partially && (
                          <span className="badge badge-info">ITEM_WISE Partial OK</span>
                        )}
                        {bid.classification.ra_enabled && (
                          <span className="badge badge-warning">RA Enabled</span>
                        )}
                      </div>
                    </td>
                    <td className="mono num" style={{ fontWeight: 600 }}>
                      {formatInrCompact(bid.estimated_value_inr)}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                        <span className={`badge ${verdictBadgeClass(bid.eligibility_verdict)}`}>
                          {bid.eligibility_verdict.replaceAll("_", " ")}
                        </span>
                        <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>
                          Fit: {bid.fit_score}/100
                        </span>
                      </div>
                    </td>
                    <td>
                      <Link
                        href={`/bids/${bid.id}`}
                        id={`open-bid-${bid.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Open Desk
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Expiry Vault + 24h Storage Cleanup Receipts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <section className="surface">
            <div className="surface-header">
              <h2 className="surface-title">Statutory Document Expiry Vault</h2>
              <Link href="/alerts" className="btn btn-ghost btn-sm">
                Manage
              </Link>
            </div>
            <div className="surface-pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {urgentVault.map((doc) => (
                <div
                  key={doc.id}
                  style={{
                    paddingBottom: 10,
                    borderBottom: "1px solid var(--border-hairline)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{doc.title}</div>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                      {doc.reference_number} · Due {doc.expires_at}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      doc.urgency === "EXPIRED" ? "badge-danger" : "badge-warning"
                    }`}
                    style={{ alignSelf: "flex-start" }}
                  >
                    {doc.days_remaining < 0
                      ? `Expired ${Math.abs(doc.days_remaining)}d ago`
                      : `${doc.days_remaining}d left`}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="surface">
            <div className="surface-header">
              <h2 className="surface-title">24h Data Cleanup Receipts</h2>
              <span className="badge badge-neutral">BOQ Stubs Kept</span>
            </div>
            <div className="surface-pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {DEMO_CLEANUP_RECEIPTS.map((r) => (
                <div
                  key={r.receipt_id}
                  style={{
                    paddingBottom: 10,
                    borderBottom: "1px solid var(--border-hairline)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span className="mono" style={{ fontWeight: 700, fontSize: 12 }}>
                      {r.boq_number}
                    </span>
                    <span className="badge badge-neutral">{r.purge_reason}</span>
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
                    {r.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
