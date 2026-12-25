"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

import { checkBackendHealth } from "@/lib/api-client";
import { DEMO_BIDS, DEMO_BOQ_ITEMS } from "@/lib/demo-data";
import type { BidRecord, BoqItemRecord, PersonaTier } from "@/types/gem";

interface WorkspaceState {
  persona: PersonaTier;
  setPersona: (tier: PersonaTier) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  backendConnected: boolean;
  ingestionMode: string;
  storageBackend: string;
  bids: BidRecord[];
  boqItemsByBid: Record<string, BoqItemRecord[]>;
  verifyBoqItem: (bidId: string, rowId: string, categoryName: string, hsn: string) => void;
  toggleSpecialistSeal: (bidId: string) => void;
  setBidLifecycle: (bidId: string, status: string) => void;
  addManualBid: (bid: BidRecord) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const WorkspaceContext = createContext<WorkspaceState | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [persona, setPersona] = useState<PersonaTier>("NEW_STARTER");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [backendConnected, setBackendConnected] = useState(false);
  const [ingestionMode, setIngestionMode] = useState("LAZY_DAILY_24H");
  const [storageBackend, setStorageBackend] = useState("local");
  const [bids, setBids] = useState<BidRecord[]>(DEMO_BIDS);
  const [boqItemsByBid, setBoqItemsByBid] =
    useState<Record<string, BoqItemRecord[]>>(DEMO_BOQ_ITEMS);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((info) => {
      if (!active) return;
      setBackendConnected(info.connected);
      if (info.ingestion_mode) setIngestionMode(info.ingestion_mode);
      if (info.storage_backend) setStorageBackend(info.storage_backend);
    });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const verifyBoqItem = (
    bidId: string,
    rowId: string,
    categoryName: string,
    hsn: string
  ) => {
    setBoqItemsByBid((prev) => {
      const list = prev[bidId] || [];
      return {
        ...prev,
        [bidId]: list.map((item) =>
          item.id === rowId
            ? {
                ...item,
                canonical_category_name: categoryName,
                hsn_sac_code: hsn,
                confidence_score: 1.0,
                needs_human_review: false,
                is_user_verified: true,
                recategorization_reason: "Analyst Verified Override saved with audit record.",
              }
            : item
        ),
      };
    });
    showToast("BOQ category override saved and marked Analyst Verified.");
  };

  const toggleSpecialistSeal = (bidId: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === bidId ? { ...b, specialist_verified: !b.specialist_verified } : b
      )
    );
    showToast("Updated Specialist Verified trust seal.");
  };

  const setBidLifecycle = (bidId: string, category: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === bidId ? { ...b, storage_lifecycle_category: category } : b
      )
    );
    showToast(`Storage lifecycle updated to ${category}.`);
  };

  const addManualBid = (bid: BidRecord) => {
    setBids((prev) => [bid, ...prev]);
    showToast(`Uploaded & indexed ${bid.primary_boq_number} via Manual Drop-In.`);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        persona,
        setPersona,
        theme,
        toggleTheme,
        backendConnected,
        ingestionMode,
        storageBackend,
        bids,
        boqItemsByBid,
        verifyBoqItem,
        toggleSpecialistSeal,
        setBidLifecycle,
        addManualBid,
        toast,
        showToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceState {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
