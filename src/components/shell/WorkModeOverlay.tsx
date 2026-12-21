"use client";

import { useEffect } from "react";
import { Eye, FileSpreadsheet, Lock } from "lucide-react";

interface WorkModeOverlayProps {
  active: boolean;
  onExit: () => void;
}

const SHEET_COLS = ["A", "B", "C", "D", "E", "F", "G"];
const SHEET_ROWS = [
  ["Q3 Regional Targets", "North America", "$1,420,800", "+12.4%", "On track", "Elena K.", "2026-10-14"],
  ["Customer Retention", "Enterprise", "94.2%", "+1.8%", "Verified", "Marcus D.", "2026-10-12"],
  ["Campaign Spend", "Paid Search", "$84,500", "-4.1%", "Review", "Priya S.", "2026-10-11"],
  ["Pipeline Velocity", "Mid-Market", "18.6 days", "-2.3 days", "On track", "Devon R.", "2026-10-09"],
  ["Support SLA", "Tier 1", "99.1%", "+0.6%", "Met", "Hannah L.", "2026-10-08"],
  ["Renewal Cohort", "FY26 Q4", "$612,000", "+6.9%", "Pending", "Samir P.", "2026-10-06"],
];

export function WorkModeOverlay({ active, onExit }: WorkModeOverlayProps) {
  useEffect(() => {
    if (!active) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [active, onExit]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-x-0 top-0 z-[70] pointer-events-auto bg-[#F8F9FA] dark:bg-[#16191D] border-b border-[#DADCE0] dark:border-[#2C313A] shadow-sm text-[#202124] dark:text-[#E8EAED]"
      role="region"
      aria-label="Work mode disguise"
    >
      <div className="flex items-center justify-between gap-4 px-4 h-12 border-b border-[#E0E2E6] dark:border-[#262A32]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded bg-[#0F9D58] text-white flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold leading-tight truncate">
              Q4_Budget_Forecast_v3.xlsx
            </p>
            <p className="text-[12px] text-[#5F6368] dark:text-[#9AA0A6] leading-tight truncate">
              Saved to Workspace · Last edit 4 minutes ago
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-medium text-[#5F6368] dark:text-[#9AA0A6] bg-[#EDF0F2] dark:bg-[#22262E]">
            <Lock className="w-3.5 h-3.5" />
            Work Mode active (Esc to exit)
          </span>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-semibold bg-[#1A73E8] text-white hover:bg-[#1557B0] transition-colors duration-150 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Resume
          </button>
        </div>
      </div>

      {/* Subtle spreadsheet grid strip */}
      <div className="overflow-x-auto bg-white dark:bg-[#111418]">
        <table className="w-full text-left border-collapse text-[12px] tabular-nums">
          <thead>
            <tr className="bg-[#F1F3F4] dark:bg-[#1C2026] text-[#5F6368] dark:text-[#9AA0A6]">
              <th className="w-8 border-r border-b border-[#E0E2E6] dark:border-[#262A32] px-2 py-1 text-center font-medium">
                #
              </th>
              {SHEET_COLS.map((col) => (
                <th
                  key={col}
                  className="border-r border-b border-[#E0E2E6] dark:border-[#262A32] px-3 py-1 font-medium"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SHEET_ROWS.slice(0, 3).map((row, rIdx) => (
              <tr key={row[0]} className="hover:bg-[#F8F9FA] dark:hover:bg-[#181C22]">
                <td className="border-r border-b border-[#E0E2E6] dark:border-[#262A32] px-2 py-1 text-center text-[#5F6368] dark:text-[#9AA0A6] bg-[#F8F9FA] dark:bg-[#16191D]">
                  {rIdx + 1}
                </td>
                {row.map((cell, cIdx) => (
                  <td
                    key={`${rIdx}-${cIdx}`}
                    className="border-r border-b border-[#E0E2E6] dark:border-[#262A32] px-3 py-1 whitespace-nowrap"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Soft translucent veil so clicking anywhere on the overlay exits quickly */}
      <button
        type="button"
        onClick={onExit}
        aria-label="Exit Work Mode"
        className="w-full py-1.5 text-[12px] font-medium text-[#5F6368] dark:text-[#9AA0A6] bg-[#F8F9FA] dark:bg-[#16191D] hover:bg-[#ECEFF1] dark:hover:bg-[#1F242B] border-b border-[#E0E2E6] dark:border-[#262A32] transition-colors duration-150 cursor-pointer"
      >
        Photos are blurred for privacy. Click here or press Esc to return.
      </button>
    </div>
  );
}
