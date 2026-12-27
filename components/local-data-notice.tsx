"use client";

import { useLocalData } from "@/components/local-data-provider";

export function LocalDataNotice() {
  const { storageIssue, resetDemoData } = useLocalData();
  if (!storageIssue) return null;
  return (
    <aside aria-live="polite" className="local-data-notice glass">
      <p>{storageIssue}</p>
      <button className="button-white" onClick={resetDemoData} type="button">Reset demo data</button>
    </aside>
  );
}
