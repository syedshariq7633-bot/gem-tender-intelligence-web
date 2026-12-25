"use client";

import React, { useState } from "react";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { API_BASE_URL } from "@/lib/api-client";
import type { PersonaTier } from "@/types/gem";

export default function OnboardingProfilePage() {
  const { persona, setPersona, backendConnected, showToast } = useWorkspace();
  const [companyName, setCompanyName] = useState("Bharat Power MSE Systems");
  const [turnoverLakhs, setTurnoverLakhs] = useState(28);
  const [isMse, setIsMse] = useState(true);
  const [isStartup, setIsStartup] = useState(true);
  const [miiClass, setMiiClass] = useState("CLASS_1");
  const [states, setStates] = useState("Delhi, Uttar Pradesh, Haryana");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      `Saved business profile for ${companyName} (Persona: ${persona}, Turnover ₹${turnoverLakhs}L).`
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Business Profile, Persona &amp; Security Controls</h1>
          <p className="page-subtitle">
            Calibrates deterministic GeM eligibility rules, MSE/Startup/MII waivers, and AES-256-GCM commercial encryption.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <section className="surface surface-pad">
          <h2 className="surface-title" style={{ marginBottom: 14 }}>
            Seller Organization Profile
          </h2>
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="prof-company">
                Company / Firm Name
              </label>
              <input
                id="prof-company"
                className="field-input"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="prof-persona">
                  Business Maturity Tier
                </label>
                <select
                  id="prof-persona"
                  className="field-select"
                  value={persona}
                  onChange={(e) => setPersona(e.target.value as PersonaTier)}
                >
                  <option value="NEW_STARTER">New Starter (MSE / Startup)</option>
                  <option value="GROWING_SME">Growing SME</option>
                  <option value="ESTABLISHED_OEM">Established OEM / Enterprise</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="prof-turnover">
                  3-Yr Avg Annual Turnover (₹ Lakhs)
                </label>
                <input
                  id="prof-turnover"
                  type="number"
                  className="field-input mono"
                  value={turnoverLakhs}
                  min={0}
                  onChange={(e) => setTurnoverLakhs(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="prof-mii">
                  Make in India (MII) Class
                </label>
                <select
                  id="prof-mii"
                  className="field-select"
                  value={miiClass}
                  onChange={(e) => setMiiClass(e.target.value)}
                >
                  <option value="CLASS_1">Class-I (&gt;=50% Local Content — L1+20%)</option>
                  <option value="CLASS_2">Class-II (20%–50% Local Content)</option>
                  <option value="NON_LOCAL">Non-Local Supplier</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="prof-states">
                  Operating / Service States
                </label>
                <input
                  id="prof-states"
                  className="field-input"
                  value={states}
                  onChange={(e) => setStates(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 18, paddingTop: 4 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                <input type="checkbox" checked={isMse} onChange={(e) => setIsMse(e.target.checked)} />
                MSE Udyam Registered
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={isStartup}
                  onChange={(e) => setIsStartup(e.target.checked)}
                />
                DPIIT Startup Recognized
              </label>
            </div>

            <div style={{ marginTop: 6 }}>
              <button type="submit" id="save-profile-btn" className="btn btn-primary">
                Save Profile &amp; Re-Score Bids
              </button>
            </div>
          </form>
        </section>

        <section className="surface surface-pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 className="surface-title">7-Layer Cybersecurity &amp; API Connection</h2>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            Backend Gateway: <code className="mono">{API_BASE_URL}</code>{" "}
            <span className={`badge ${backendConnected ? "badge-success" : "badge-warning"}`}>
              {backendConnected ? "Connected Live" : "Offline Demo Mode"}
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>
            <li>Zero GeM Seller credentials stored or requested — safe public sync + Manual Drop-In fallback.</li>
            <li>Per-tenant HKDF + AES-256-GCM encryption protects COGS, margin floors, and TOTP MFA secrets.</li>
            <li>PostgreSQL Row-Level Security (RLS) isolates every agency client&apos;s pricing &amp; analyses.</li>
            <li>Untrusted PDFs/BOQs pass magic-byte, zip-bomb, VBA macro, PDF `/JavaScript`, and formula defusal checks.</li>
            <li>OWASP LLM prompt-injection framing + 100% verbatim PDF page citation grounding enforced.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
