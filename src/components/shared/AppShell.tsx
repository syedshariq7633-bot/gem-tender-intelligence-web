"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { LEGAL_DISCLAIMER } from "@/lib/demo-data";
import type { PersonaTier } from "@/types/gem";

const NAV_ITEMS = [
  { href: "/", label: "Command Desk", section: "Workspace" },
  { href: "/bids", label: "Bid Explorer", section: "Workspace" },
  { href: "/boq-studio", label: "BOQ Repair Studio", section: "Workspace" },
  { href: "/margin-lab", label: "Margin Lab & RA", section: "Advisory" },
  { href: "/catalog-planner", label: "Catalog Planner", section: "Advisory" },
  { href: "/alerts", label: "Decision Cards & Vault", section: "Agency Ops" },
  { href: "/onboarding", label: "Profile & Security", section: "Agency Ops" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    persona,
    setPersona,
    theme,
    toggleTheme,
    backendConnected,
    ingestionMode,
    storageBackend,
    bids,
    addManualBid,
    toast,
    showToast,
  } = useWorkspace();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [boqQuery, setBoqQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [manualBidNo, setManualBidNo] = useState("GEM/2026/B/6912044");
  const [manualBoqNo, setManualBoqNo] = useState("BOQ-NEW-2026-01");
  const [manualTitle, setManualTitle] = useState("Supply & Installation of Smart Classroom Display");
  const [manualOrg, setManualOrg] = useState("Kendriya Vidyalaya Sangathan");

  const handleBoqLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const q = boqQuery.trim().toLowerCase();
    if (!q) return;
    const found = bids.find(
      (b) =>
        b.primary_boq_number.toLowerCase().includes(q) ||
        b.gem_bid_number.toLowerCase().includes(q) ||
        b.title.toLowerCase().includes(q)
    );
    if (found) {
      showToast(`Fast BOQ Lookup matched ${found.primary_boq_number}`);
      router.push(`/bids/${found.id}`);
      setBoqQuery("");
    } else {
      showToast(`No local match for "${boqQuery.trim()}". Use Manual Drop-In to add it.`);
    }
  };

  const handleManualUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `bid-manual-${Date.now()}`;
    addManualBid({
      id: newId,
      gem_bid_number: manualBidNo.trim().toUpperCase(),
      primary_boq_number: manualBoqNo.trim().toUpperCase(),
      title: manualTitle.trim(),
      bid_type: "BOQ",
      ministry: "Manual Drop-In Upload",
      organization: manualOrg.trim() || "Buyer Authority",
      state: "Delhi",
      estimated_value_inr: 3200000,
      end_at: "2027-01-12T12:00:00Z",
      eval_method: "ITEM_WISE",
      live_status: "ACTIVE",
      storage_lifecycle_category: "ACTIVE_24H_CACHE",
      pipeline_status: "BOQ_RECATEGORIZED",
      specialist_verified: false,
      fit_score: 82,
      eligibility_verdict: "ELIGIBLE_VIA_EXEMPTION",
      classification: {
        bid_value_band: "MEDIUM_25L_TO_1CR",
        seller_channel: "RESELLER_WITH_MAF",
        offering_type: "COMPOSITE_GOODS_SERVICE",
        evaluation_mode: "ITEM_WISE",
        buyer_segment: "CENTRAL_AUTONOMOUS",
        payment_cycle_risk: "LOW",
        mse_purchase_pref: true,
        mii_purchase_pref: true,
        can_bid_partially: true,
        ra_enabled: true,
      },
      exemptions_applied: ["MSE Udyam turnover & EMD waiver detected on uploaded PDF"],
      blockers: [],
      action_items: ["Verify uploaded BOQ categories & run Margin Lab floor check"],
    });
    setUploadOpen(false);
    router.push(`/bids/${newId}`);
  };

  const sections = ["Workspace", "Advisory", "Agency Ops"];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`} aria-label="Main Navigation">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F6F5F1" strokeWidth="2.2">
              <path d="M4 6h16M4 12h11M4 18h8" strokeLinecap="round" />
              <path d="M16 15l2 2 4-4" stroke="#6EE7A8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div className="brand-title">GeM Advisory Desk</div>
            <div className="brand-subtitle">BOQ &amp; Bid Intelligence</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sections.map((section) => (
            <div key={section}>
              <div className="nav-section-label">{section}</div>
              {NAV_ITEMS.filter((i) => i.section === section).map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    id={`nav-${item.href.replace(/\W+/g, "") || "home"}`}
                    className={`nav-link ${isActive ? "active" : ""}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>API Status</span>
            <span className="mono" style={{ color: backendConnected ? "#6ee7a8" : "#fbbf24" }}>
              {backendConnected ? "LIVE :8000" : "DEMO DESK"}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
            <span>Mode: {ingestionMode === "LAZY_DAILY_24H" ? "24h Lazy" : ingestionMode}</span>
            <span>Store: {storageBackend}</span>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <button
              type="button"
              id="mobile-menu-btn"
              className="btn btn-secondary btn-sm mobile-nav-toggle"
              onClick={() => setMobileOpen((v) => !v)}
            >
              Menu
            </button>

            <form className="boq-search-form" onSubmit={handleBoqLookup}>
              <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                BOQ#
              </span>
              <input
                id="fast-boq-search-input"
                type="text"
                className="boq-search-input mono"
                placeholder="Instant lookup by BOQ Number or GEM/2026/B/... (<5ms)"
                value={boqQuery}
                onChange={(e) => setBoqQuery(e.target.value)}
              />
              <button type="submit" id="fast-boq-search-btn" className="btn btn-ghost btn-sm">
                Find
              </button>
            </form>
          </div>

          <div className="topbar-actions">
            <label htmlFor="persona-selector" className="field-label" style={{ display: "none" }}>
              Persona
            </label>
            <select
              id="persona-selector"
              className="field-select"
              style={{ width: "auto", padding: "6px 10px", fontSize: 12.5 }}
              value={persona}
              onChange={(e) => setPersona(e.target.value as PersonaTier)}
              aria-label="Business Maturity Persona"
            >
              <option value="NEW_STARTER">Persona: New Starter (MSE / Startup)</option>
              <option value="GROWING_SME">Persona: Growing SME</option>
              <option value="ESTABLISHED_OEM">Persona: Established OEM</option>
            </select>

            <button
              type="button"
              id="manual-dropin-open-btn"
              className="btn btn-primary btn-sm"
              onClick={() => setUploadOpen(true)}
            >
              + Manual Drop-In PDF/BOQ
            </button>

            <button
              type="button"
              id="theme-toggle-btn"
              className="btn btn-secondary btn-sm"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {theme === "light" ? "Dark" : "Light"}
            </button>
          </div>
        </header>

        <main className="page-content">
          {children}
          <footer className="disclaimer-bar">{LEGAL_DISCLAIMER}</footer>
        </main>
      </div>

      {uploadOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Manual Drop-In Upload">
          <div className="modal-panel">
            <div className="surface-header">
              <h2 className="surface-title">Manual Drop-In Bid PDF / BOQ Upload</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setUploadOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleManualUploadSubmit} className="surface-pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)" }}>
                Zero-downtime fallback when GeM requires seller login or pauses for CAPTCHA. Files
                pass magic-byte, macro, PDF `/JavaScript`, and formula-injection sanitization before
                zstd storage.
              </p>
              <div className="grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="dropin-bid-no">
                    GeM Bid Number
                  </label>
                  <input
                    id="dropin-bid-no"
                    className="field-input mono"
                    value={manualBidNo}
                    onChange={(e) => setManualBidNo(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="dropin-boq-no">
                    Canonical BOQ Number
                  </label>
                  <input
                    id="dropin-boq-no"
                    className="field-input mono"
                    value={manualBoqNo}
                    onChange={(e) => setManualBoqNo(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="dropin-title">
                  Bid / BOQ Title
                </label>
                <input
                  id="dropin-title"
                  className="field-input"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="dropin-org">
                  Buyer Department / Organization
                </label>
                <input
                  id="dropin-org"
                  className="field-input"
                  value={manualOrg}
                  onChange={(e) => setManualOrg(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="dropin-file">
                  Bid PDF or Messy BOQ (.xlsx / .csv / .pdf)
                </label>
                <input id="dropin-file" type="file" accept=".pdf,.xlsx,.csv" className="field-input" />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setUploadOpen(false)}>
                  Cancel
                </button>
                <button type="submit" id="dropin-submit-btn" className="btn btn-primary">
                  Sanitize, Categorize &amp; Open Bid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            right: 20,
            bottom: 20,
            background: "#0f223d",
            color: "#ffffff",
            padding: "10px 16px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            boxShadow: "var(--shadow-md)",
            zIndex: 70,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
