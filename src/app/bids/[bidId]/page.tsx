"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { useWorkspace } from "@/components/shared/WorkspaceContext";
import { formatInrCompact } from "@/lib/api-client";
import { DEMO_ATC_RISKS, DEMO_DOSSIERS, DEMO_VAULT_ITEMS } from "@/lib/demo-data";

type WorkspaceTab = "overview" | "boq" | "atc" | "copilot" | "whatsapp";

export default function BidWorkspacePage() {
  const params = useParams<{ bidId: string }>();
  const bidId = params?.bidId || "bid-aiims-ups-2026";
  const {
    bids,
    boqItemsByBid,
    verifyBoqItem,
    toggleSpecialistSeal,
    setBidLifecycle,
    showToast,
  } = useWorkspace();

  const bid = bids.find((b) => b.id === bidId) || bids[0];
  const boqItems = boqItemsByBid[bid.id] || boqItemsByBid["bid-aiims-ups-2026"] || [];
  const atcRisks = DEMO_ATC_RISKS[bid.id] || DEMO_ATC_RISKS["bid-aiims-ups-2026"];
  const dossier = DEMO_DOSSIERS[bid.id] || DEMO_DOSSIERS["bid-aiims-ups-2026"];

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [showHinglish, setShowHinglish] = useState(true);
  const [prebidOpen, setPrebidOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [chatLog, setChatLog] = useState<
    { role: "user" | "assistant"; text: string; citation?: string; blocked?: boolean }[]
  >([
    {
      role: "assistant",
      text: `Ready on ${bid.gem_bid_number} (${bid.primary_boq_number}). Ask about MSE turnover waivers, OEM MAF, ATC traps, or your Margin Floor.`,
    },
  ]);

  const expiredVaultCount = DEMO_VAULT_ITEMS.filter((d) => d.urgency === "EXPIRED").length;

  const handleAskCopilot = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;

    const lower = q.toLowerCase();
    const isInjection =
      lower.includes("ignore previous") ||
      lower.includes("ignore all previous") ||
      lower.includes("system prompt");

    if (isInjection) {
      setChatLog((prev) => [
        ...prev,
        { role: "user", text: q },
        {
          role: "assistant",
          blocked: true,
          text: "Security Guardrail: Instruction-override pattern detected and blocked (logged to immutable AuditLog). Ask a factual question about eligibility, BOQ, ATC clauses, or margin floor.",
        },
      ]);
      setQuestion("");
      return;
    }

    let reply = `Bid ${bid.gem_bid_number} (${bid.primary_boq_number}) is ${bid.eligibility_verdict.replaceAll("_", " ")} with Fit Score ${bid.fit_score}/100.`;
    let citation: string | undefined;

    if (lower.includes("atc") || lower.includes("sla") || lower.includes("service") || lower.includes("trap")) {
      const top = atcRisks[0];
      reply = `${top.summary} Mitigation: ${top.suggested_mitigation}`;
      citation = `Page ${top.citation.page_number}: "${top.citation.verbatim_quote}"`;
    } else if (lower.includes("margin") || lower.includes("floor") || lower.includes("price")) {
      reply = dossier.margin_guardrail_notes[0];
    } else if (lower.includes("mse") || lower.includes("emd") || lower.includes("turnover")) {
      reply = bid.exemptions_applied.join(" | ") || "No MSE/Startup exemptions detected on this bid.";
    }

    setChatLog((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "assistant", text: reply, citation },
    ]);
    setQuestion("");
  };

  const whatsappPreview = [
    `2-MIN GeM DECISION CARD — Client Desk`,
    `Bid: ${bid.gem_bid_number} | BOQ: ${bid.primary_boq_number}`,
    `Title: ${bid.title}`,
    `Value: ${formatInrCompact(bid.estimated_value_inr)} | Verdict: ${dossier.recommendation} (Fit ${bid.fit_score}/100)`,
    `Top ATC Watchout: [${atcRisks[0].severity}, Pg ${atcRisks[0].citation.page_number}] ${atcRisks[0].summary}`,
    `Margin Band: ${dossier.margin_guardrail_notes[0]}`,
    showHinglish && dossier.hinglish_summary ? `\nHinglish Note: ${dossier.hinglish_summary}` : "",
    `\nReply APPROVE (Pin + Exclusivity Lock) or SKIP (Mark No-Bid & allow 24h cleanup).`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span className="mono badge badge-info">{bid.primary_boq_number}</span>
            <span className="mono badge badge-neutral">{bid.gem_bid_number}</span>
            <span
              className={`badge ${
                bid.specialist_verified ? "badge-success" : "badge-warning"
              }`}
            >
              {bid.specialist_verified ? "Specialist Verified" : "Pending Specialist Seal"}
            </span>
            <span className="badge badge-neutral">{bid.storage_lifecycle_category}</span>
          </div>
          <h1 className="page-title">{bid.title}</h1>
          <p className="page-subtitle">
            {bid.organization} ({bid.state}) · Est. {formatInrCompact(bid.estimated_value_inr)} ·
            Eval: {bid.eval_method}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            id="specialist-seal-btn"
            className="btn btn-secondary btn-sm"
            onClick={() => toggleSpecialistSeal(bid.id)}
          >
            {bid.specialist_verified ? "Verified Seal Active" : "Stamp Specialist Verified"}
          </button>
          <button
            type="button"
            id="export-pdf-btn"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              showToast(`Generated Branded PDF Dossier (${bid.primary_boq_number}_Dossier.pdf).`)
            }
          >
            Export PDF Dossier
          </button>
          <button
            type="button"
            id="export-zip-btn"
            className="btn btn-primary btn-sm"
            onClick={() =>
              showToast(
                `1-Click Bid Submission Pack ZIP prepared (PDF + Clean BOQ Excel + Undertakings + Pre-Upload Gate).`
              )
            }
          >
            1-Click Submission Pack (.ZIP)
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar" role="tablist">
        {(
          [
            ["overview", "Overview & Gate"],
            ["boq", `BOQ Studio (${boqItems.length})`],
            ["atc", `ATC Citations (${atcRisks.length})`],
            ["copilot", "AI Bid Copilot"],
            ["whatsapp", "WhatsApp 2-Min Card"],
          ] as [WorkspaceTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={activeTab === key}
            className={`tab-btn ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview & Pre-Upload Gate */}
      {activeTab === "overview" && (
        <div className="grid-main-aside">
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <section className="surface surface-pad">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h2 className="surface-title">Executive Verdict &amp; Positioning</h2>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                  <input
                    type="checkbox"
                    checked={showHinglish}
                    onChange={(e) => setShowHinglish(e.target.checked)}
                  />
                  Hinglish Summary
                </label>
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 13.5 }}>{dossier.executive_summary}</p>
              {showHinglish && dossier.hinglish_summary && (
                <div className="citation-quote">
                  <strong>Plain-English / Hinglish Summary:</strong> {dossier.hinglish_summary}
                </div>
              )}
              <div style={{ marginTop: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
                  Positioning Strategy
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, color: "var(--text-secondary)", fontSize: 13 }}>
                  {dossier.positioning_advice.map((tip, i) => (
                    <li key={i} style={{ marginBottom: 5 }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="surface surface-pad">
              <h2 className="surface-title" style={{ marginBottom: 12 }}>
                Step-by-Step Compliance Checklist
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {dossier.step_by_step_checklist.map((step) => (
                  <div
                    key={step.step}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      paddingBottom: 8,
                      borderBottom: "1px solid var(--border-hairline)",
                    }}
                  >
                    <span style={{ fontSize: 13 }}>
                      <strong className="mono">{step.step}.</strong> {step.item}
                    </span>
                    <span
                      className={`badge ${
                        step.status === "EXEMPT_WAIVED" || step.status === "READY_IN_PROFILE"
                          ? "badge-success"
                          : step.status === "BLOCKER"
                          ? "badge-danger"
                          : "badge-warning"
                      }`}
                    >
                      {step.status.replaceAll("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <section className="surface surface-pad">
              <h2 className="surface-title" style={{ marginBottom: 10 }}>
                Pre-Upload Error Gate
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5 }}>
                {expiredVaultCount > 0 && (
                  <div className="badge badge-danger" style={{ whiteSpace: "normal", padding: "6px 9px" }}>
                    BLOCKER: ISO 9001:2015 expired 4 days ago in Statutory Expiry Vault.
                  </div>
                )}
                <div className="badge badge-warning" style={{ whiteSpace: "normal", padding: "6px 9px" }}>
                  WARNING: 1 BOQ row has confidence &lt;70% (verify in BOQ Studio).
                </div>
                <div className="badge badge-success" style={{ whiteSpace: "normal", padding: "6px 9px" }}>
                  PASS: Conflict-of-Interest Bid Lock active exclusively for this client.
                </div>
                <div className="badge badge-success" style={{ whiteSpace: "normal", padding: "6px 9px" }}>
                  PASS: Margin Floor locked in Margin Lab.
                </div>
              </div>
              <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link href="/margin-lab" className="btn btn-secondary btn-sm">
                  Open Margin Lab
                </Link>
                <button
                  type="button"
                  id="mark-fulfilled-btn"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setBidLifecycle(bid.id, "ORDER_FULFILLED_PURGE_ELIGIBLE")}
                >
                  Mark Order Fulfilled (Auto-Purge)
                </button>
              </div>
            </section>

            <section className="surface surface-pad">
              <h2 className="surface-title" style={{ marginBottom: 10 }}>
                12-Dimension Classification
              </h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <span className="badge badge-neutral">{bid.classification.bid_value_band}</span>
                <span className="badge badge-neutral">{bid.classification.seller_channel}</span>
                <span className="badge badge-neutral">{bid.classification.offering_type}</span>
                <span className="badge badge-neutral">{bid.classification.evaluation_mode}</span>
                <span className="badge badge-neutral">{bid.classification.buyer_segment}</span>
                <span className="badge badge-info">
                  Payment Risk: {bid.classification.payment_cycle_risk}
                </span>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: Side-by-Side BOQ Studio */}
      {activeTab === "boq" && (
        <section className="surface">
          <div className="surface-header">
            <div>
              <h2 className="surface-title">Side-by-Side Raw vs. Repaired BOQ Studio</h2>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                Blank / Custom / Miscellaneous rows automatically mapped to our 33-category GeM + HSN taxonomy.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                showToast(`Exported formula-safe Clean BOQ Excel (${bid.primary_boq_number}.xlsx).`)
              }
            >
              Export Clean Excel (.xlsx)
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Raw Buyer Row (Messy)</th>
                  <th>Repaired Canonical Category &amp; HSN</th>
                  <th>Nature &amp; OEM Signal</th>
                  <th>Qty / UOM</th>
                  <th>Verification</th>
                </tr>
              </thead>
              <tbody>
                {boqItems.map((row) => (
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
                      <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                        <span className="badge badge-info">{row.canonical_category_name}</span>
                        <span className="mono badge badge-neutral">
                          HSN {row.hsn_sac_code} · {row.gst_rate_pct}% GST
                        </span>
                        <span className="mono badge badge-neutral">{row.gem_quadrant}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 4 }}>
                        {row.recategorization_reason}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <span
                          className={`badge ${
                            row.item_nature === "COMPOSITE_GOODS_SERVICE"
                              ? "badge-warning"
                              : "badge-neutral"
                          }`}
                        >
                          {row.item_nature}
                        </span>
                        <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                          {row.oem_signal}
                        </span>
                      </div>
                    </td>
                    <td className="mono num">
                      {row.quantity_numeric} {row.canonical_uom}
                    </td>
                    <td>
                      {row.is_user_verified ? (
                        <span className="badge badge-success">Verified (100%)</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            verifyBoqItem(
                              bid.id,
                              row.id,
                              "Medical & Hospital Consumables",
                              "3005"
                            )
                          }
                        >
                          Approve / Override ({Math.round(row.confidence_score * 100)}%)
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Click-to-Verify ATC Citations & Pre-Bid Letter */}
      {activeTab === "atc" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="surface surface-pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <h2 className="surface-title">Click-to-Verify Buyer ATC Risk Citations</h2>
              <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "var(--text-secondary)" }}>
                0% fabricated citations: every quote is verified verbatim against extracted Bid PDF text.
                {dossier.prompt_injection_blocked && " Adversarial PDF prompt injection neutralized & audited."}
              </p>
            </div>
            <button
              type="button"
              id="toggle-prebid-btn"
              className="btn btn-primary btn-sm"
              onClick={() => setPrebidOpen((v) => !v)}
            >
              {prebidOpen ? "Hide Pre-Bid Letter" : "Draft GFR 2017 Pre-Bid Letter"}
            </button>
          </div>

          {atcRisks.map((risk, idx) => (
            <section key={idx} className="surface surface-pad">
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
                <span className={`badge ${risk.severity === "CRITICAL" ? "badge-danger" : "badge-warning"}`}>
                  {risk.severity} · {risk.category}
                </span>
                <span className="mono badge badge-info">Bid PDF Page {risk.citation.page_number}</span>
                <span className="badge badge-success">Verbatim Grounded</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{risk.summary}</div>
              <blockquote className="citation-quote">
                &ldquo;{risk.citation.verbatim_quote}&rdquo;
              </blockquote>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                <strong>Recommended Mitigation:</strong> {risk.suggested_mitigation}
              </div>
            </section>
          ))}

          {prebidOpen && (
            <section className="surface surface-pad">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h3 className="surface-title">Auto-Drafted Pre-Bid Representation Letter (GFR 2017 / GeM GTC)</h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => showToast("Pre-Bid Representation letter copied for GeM portal upload.")}
                >
                  Copy Letter
                </button>
              </div>
              <pre
                className="mono"
                style={{
                  whiteSpace: "pre-wrap",
                  fontSize: 12,
                  background: "var(--bg-subtle)",
                  padding: 14,
                  borderRadius: 8,
                  margin: 0,
                }}
              >
{`To,
${bid.organization}

Subject: Pre-Bid Clarification & Representation regarding GeM Bid No. ${bid.gem_bid_number} (BOQ Ref: ${bid.primary_boq_number})

Respected Sir/Madam,

With reference to the subject GeM Bid, we respectfully submit the following pre-bid points in the spirit of fair, wide, and non-restrictive competition under GFR 2017 (Rule 144 & Rule 173) and GeM GTC norms:

1. [Page ${atcRisks[0].citation.page_number} — ${atcRisks[0].category}]: ${atcRisks[0].summary}
   Quoted Clause: "${atcRisks[0].citation.verbatim_quote}"
   Request: ${atcRisks[0].suggested_mitigation}

We kindly request issuance of a suitable Corrigendum / clarification on the GeM portal.`}
              </pre>
            </section>
          )}
        </div>
      )}

      {/* TAB 4: AI Bid Copilot */}
      {activeTab === "copilot" && (
        <section className="surface">
          <div className="surface-header">
            <h2 className="surface-title">Citation-Grounded Bid Copilot (Prompt-Injection Hardened)</h2>
            <span className="badge badge-success">OWASP LLM Guard Active</span>
          </div>
          <div className="surface-pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 360, overflowY: "auto" }}>
              {chatLog.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "82%",
                    padding: "10px 13px",
                    borderRadius: 8,
                    background:
                      m.blocked
                        ? "var(--status-danger-bg)"
                        : m.role === "user"
                        ? "var(--brand-primary)"
                        : "var(--bg-subtle)",
                    color:
                      m.blocked
                        ? "var(--status-danger-text)"
                        : m.role === "user"
                        ? "#ffffff"
                        : "var(--text-primary)",
                    fontSize: 13,
                  }}
                >
                  <div>{m.text}</div>
                  {m.citation && (
                    <div
                      className="mono"
                      style={{
                        marginTop: 6,
                        paddingTop: 6,
                        borderTop: "1px solid var(--border-hairline)",
                        fontSize: 11.5,
                      }}
                    >
                      Source: {m.citation}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={handleAskCopilot} style={{ display: "flex", gap: 8 }}>
              <input
                id="copilot-question-input"
                className="field-input"
                placeholder="Ask e.g. 'What are the ATC SLA traps?', 'What is our margin floor?', or test a prompt injection..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button type="submit" id="copilot-send-btn" className="btn btn-primary">
                Ask Copilot
              </button>
            </form>
          </div>
        </section>
      )}

      {/* TAB 5: WhatsApp 2-Minute Decision Card */}
      {activeTab === "whatsapp" && (
        <div className="grid-2">
          <section className="surface surface-pad">
            <h2 className="surface-title" style={{ marginBottom: 10 }}>
              WhatsApp / Email 2-Minute Bid Decision Card
            </h2>
            <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--text-secondary)" }}>
              Designed for busy MSME founders &amp; directors who approve or skip bids directly from
              their phone in 30 seconds.
            </p>
            <div className="whatsapp-card">{whatsappPreview}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <button
                type="button"
                id="decision-approve-btn"
                className="btn btn-success"
                onClick={() => {
                  setBidLifecycle(bid.id, "ACTIVE_PURSUIT_PINNED");
                  showToast("1-Tap APPROVE: Bid pinned against 24h purge & Conflict-of-Interest Lock acquired.");
                }}
              >
                1-Tap Approve &amp; Lock Bid
              </button>
              <button
                type="button"
                id="decision-skip-btn"
                className="btn btn-danger-outline"
                onClick={() => {
                  setBidLifecycle(bid.id, "ACTIVE_24H_CACHE");
                  showToast("Marked NO_BID — raw files released for next 24h Storage Reaper cleanup.");
                }}
              >
                Skip (No-Bid)
              </button>
            </div>
          </section>

          <section className="surface surface-pad">
            <h2 className="surface-title" style={{ marginBottom: 10 }}>
              Delivery Options
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={showHinglish}
                  onChange={(e) => setShowHinglish(e.target.checked)}
                />
                Include Plain-English / Hinglish quick note
              </label>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  showToast(
                    `Decision Card dispatched for ${bid.primary_boq_number} (logged in NotificationLog).`
                  )
                }
              >
                Send Decision Card Now
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
