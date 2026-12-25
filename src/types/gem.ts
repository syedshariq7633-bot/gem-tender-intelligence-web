export type PersonaTier = "NEW_STARTER" | "GROWING_SME" | "ESTABLISHED_OEM";
export type EligibilityVerdict =
  | "ELIGIBLE"
  | "ELIGIBLE_VIA_EXEMPTION"
  | "CONDITIONALLY_ELIGIBLE"
  | "INELIGIBLE";

export interface BidRecord {
  id: string;
  gem_bid_number: string;
  primary_boq_number: string;
  title: string;
  bid_type: string;
  ministry: string;
  organization: string;
  state: string;
  estimated_value_inr: number;
  end_at: string;
  eval_method: string;
  live_status: "ACTIVE" | "INACTIVE";
  storage_lifecycle_category: string;
  pipeline_status: string;
  specialist_verified: boolean;
  fit_score: number;
  eligibility_verdict: EligibilityVerdict;
  classification: {
    bid_value_band: string;
    seller_channel: string;
    offering_type: string;
    evaluation_mode: string;
    buyer_segment: string;
    payment_cycle_risk: string;
    mse_purchase_pref: boolean;
    mii_purchase_pref: boolean;
    can_bid_partially: boolean;
    ra_enabled: boolean;
  };
  exemptions_applied: string[];
  blockers: string[];
  action_items: string[];
}

export interface BoqItemRecord {
  id: string;
  row_index: number;
  raw_title: string;
  raw_category: string;
  clean_title: string;
  canonical_category_code: string;
  canonical_category_name: string;
  vertical: string;
  gem_quadrant: string;
  item_nature: "GOODS_ITEM" | "SERVICE" | "COMPOSITE_GOODS_SERVICE";
  requirement_type: string;
  hsn_sac_code: string;
  gst_rate_pct: number;
  canonical_uom: string;
  quantity_numeric: number;
  oem_signal: string;
  was_recategorized: boolean;
  is_new_category_proposed?: boolean;
  recategorization_reason: string;
  confidence_score: number;
  needs_human_review: boolean;
  is_user_verified: boolean;
}

export interface AtcRiskRecord {
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "INFO";
  category: string;
  summary: string;
  citation: {
    document_id?: string | null;
    page_number: number;
    verbatim_quote: string;
    verified_grounded: boolean;
  };
  suggested_mitigation: string;
}

export interface BidDossierRecord {
  gem_bid_number: string;
  boq_number: string;
  persona_tier: PersonaTier;
  recommendation: "BID" | "CONDITIONAL_BID" | "NO_BID";
  confidence: number;
  executive_summary: string;
  hinglish_summary?: string | null;
  atc_risks: AtcRiskRecord[];
  step_by_step_checklist: {
    step: number;
    item: string;
    status: string;
  }[];
  positioning_advice: string[];
  catalog_actions: string[];
  margin_guardrail_notes: string[];
  prompt_injection_blocked: boolean;
  legal_disclaimer: string;
}

export interface CostPresetRecord {
  preset_code: string;
  label: string;
  default_gst_pct: number;
  freight_pct_per_site: number;
  installation_pct: number;
  warranty_amc_reserve_pct: number;
  ld_risk_buffer_pct: number;
  overhead_pct: number;
  expected_crac_payment_days: number;
  recommended_target_margin_pct: number;
  recommended_floor_margin_pct: number;
  notes: string;
}

export interface ComplianceVaultItem {
  id: string;
  doc_type: string;
  title: string;
  reference_number: string;
  expires_at: string;
  days_remaining: number;
  urgency: "EXPIRED" | "CRITICAL_7D" | "HIGH_15D" | "UPCOMING_30D" | "VALID";
}

export interface CatalogGapRecord {
  canonical_category_code: string;
  category_name: string;
  vertical: string;
  hsn_sac_code: string;
  recommended_quadrant: string;
  demand_bid_count: number;
  total_market_value_inr: number;
  action_recommendation: string;
}

export interface CleanupReceiptRecord {
  receipt_id: string;
  boq_number: string;
  gem_bid_number: string;
  purge_reason: string;
  files_deleted: number;
  bytes_reclaimed: number;
  purged_at: string;
  summary: string;
}
