"use client";

import React, { useState } from "react";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { DEMO_CLEANUP_RECEIPTS, DEMO_VAULT_ITEMS } from "@/lib/demo-data";

export default function AlertsAndVaultPage() {
  const { showToast } = useWorkspace();
  const [rules, setRules] = useState([
    {
      id: "rule-1",
      name: "Delhi NCR MSE-Exempt IT & UPS Bids > ₹25L",
      channel: "WHATSAPP",
      recipient: "+91 98110 XXXXX",
      minFit: 75,
      hinglish: true,
    },
  ]);
  const [newRuleName, setNewRuleName] = useState("");
  const [newRecipient, setNewRecipient] = useState("+91");

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;
    setRules((prev) => [
      {
        id: `rule-${Date.now()}`,
        name: newRuleName.trim(),
        channel: "WHATSAPP",
        recipient: newRecipient.trim() || "+91",
        minFit: 70,
        hinglish: true,
      },
      ...prev,
    ]);
    setNewRuleName("");
    showToast("Saved WhatsApp 2-Minute Decision Card alert rule.");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Decision Card Rules, Expiry Vault &amp; Cleanup Receipts</h1>
          <p className="page-subtitle">
            Automated 30 / 15 / 7-day statutory certificate reminders, WhatsApp alert routing, and verifiable 24h data purge logs.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        {/* Statutory Document Expiry Vault */}
        <section className="surface">
          <div className="surface-header">
            <h2 className="surface-title">Statutory Document Expiry Vault</h2>
            <span className="badge badge-info">Metadata Only (0 MB Bloat)</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_VAULT_ITEMS.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{doc.title}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                        {doc.doc_type} · {doc.reference_number}
                      </div>
                    </td>
                    <td className="mono">{doc.expires_at}</td>
                    <td>
                      <span
                        className={`badge ${
                          doc.urgency === "EXPIRED"
                            ? "badge-danger"
                            : doc.urgency === "VALID"
                            ? "badge-success"
                            : "badge-warning"
                        }`}
                      >
                        {doc.urgency === "EXPIRED"
                          ? `Expired (${Math.abs(doc.days_remaining)}d ago)`
                          : doc.urgency === "VALID"
                          ? `Valid (${doc.days_remaining}d)`
                          : `Renew in ${doc.days_remaining}d`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Alert Rules */}
        <section className="surface surface-pad">
          <h2 className="surface-title" style={{ marginBottom: 12 }}>
            WhatsApp / Email 2-Min Decision Card Rules
          </h2>
          <form onSubmit={handleAddRule} style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <input
              id="alert-rule-name"
              className="field-input"
              style={{ flex: "1 1 200px" }}
              placeholder="Rule name (e.g. Maharashtra Medical BOQs > ₹50L)"
              value={newRuleName}
              onChange={(e) => setNewRuleName(e.target.value)}
            />
            <input
              id="alert-rule-target"
              className="field-input mono"
              style={{ width: 150 }}
              value={newRecipient}
              onChange={(e) => setNewRecipient(e.target.value)}
            />
            <button type="submit" id="add-alert-rule-btn" className="btn btn-primary btn-sm">
              + Add Rule
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rules.map((r) => (
              <div
                key={r.id}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: "var(--bg-subtle)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
                  <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                    {r.channel} → {r.recipient} · Min Fit {r.minFit}
                  </div>
                </div>
                <span className="badge badge-success">Active</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Verifiable 24h Data Cleanup Receipts */}
      <section className="surface">
        <div className="surface-header">
          <h2 className="surface-title">Verifiable 24h Storage Reaper Data Cleanup Receipts</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              showToast("Dry-run Storage Reaper sweep complete: 0 pinned pursuits affected.")
            }
          >
            Simulate 24h Purge Sweep
          </button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>BOQ Number</th>
                <th>Purge Reason</th>
                <th>Reclaimed</th>
                <th>Receipt Summary</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CLEANUP_RECEIPTS.map((r) => (
                <tr key={r.receipt_id}>
                  <td className="mono" style={{ fontWeight: 700 }}>
                    {r.boq_number}
                  </td>
                  <td>
                    <span className="badge badge-neutral">{r.purge_reason}</span>
                  </td>
                  <td className="mono num">
                    {(r.bytes_reclaimed / (1024 * 1024)).toFixed(2)} MB ({r.files_deleted} files)
                  </td>
                  <td style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{r.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
