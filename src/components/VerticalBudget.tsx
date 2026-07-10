import { SectionHead } from "./SectionHead";
import { formatRefreshed } from "@/lib/db-helpers";

interface Callout { tone: string; text: string }
interface Metric { label: string; value: string; delta_text?: string; delta_status?: string; delta_class?: string }
interface CostRow {
  label: string;
  actuals_display?: string;
  forecast_display?: string;
  cfc_display?: string;
  budget_display?: string;
  var_vs_budget_display?: string;
  var_vs_budget_class?: string;
  var_vs_pfc_display?: string;
  var_vs_pfc_class?: string;
  remaining_pct_display?: string;
  row_class?: string;
  delta_status?: string;
}
interface Headcount {
  filled_pfc?: number;
  filled_cfc?: number;
  open_pfc?: number;
  open_cfc?: number;
  total_pfc?: number;
  total_cfc?: number;
  narrative?: string;
  filled_delta_display?: string;
  open_delta_display?: string;
}
interface OpenReqs {
  total_count?: number;
  total_forecast_labor_cost_display?: string;
  by_sub_leader?: Array<{ name: string; count_display: string; forecast_labor_cost_display: string }>;
  upcoming_starts?: Array<{ title: string; meta_display: string; start_date: string }>;
}
interface Vendor { vendor: string; contract_type?: string; var_display?: string; var_k?: number }
interface VendorVariances { top_over_budget?: Vendor[]; top_under_budget?: Vendor[] }

interface Payload {
  forecast_period?: string;
  report_month?: string;
  callouts?: Callout[];
  headline_metrics?: Metric[];
  cost_breakdown?: { categories?: CostRow[]; total?: CostRow };
  headcount?: Headcount;
  open_reqs?: OpenReqs;
  vendor_variances?: VendorVariances;
}

const CALLOUT_BORDER: Record<string, string> = {
  positive: "#10B981", watch: "#F59E0B", negative: "#EF4444",
};
const VAR_COLOR: Record<string, string> = {
  "vb-var-pos": "#10B981", "vb-var-neg": "#EF4444", "vb-var-neu": "#6B7585",
};
const ROW_BG: Record<string, string> = {
  "vb-row-good": "rgba(16,185,129,0.04)", "vb-row-warn": "rgba(245,158,11,0.04)", "vb-row-bad": "rgba(239,68,68,0.04)",
};

export function VerticalBudget({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  const { forecast_period, report_month, callouts, headline_metrics, cost_breakdown, headcount, open_reqs, vendor_variances } = payload;

  return (
    <section>
      <SectionHead
        title="Vertical"
        em="budget"
        meta={[report_month, forecast_period].filter(Boolean).join(" · ") || formatRefreshed(asOf)}
      />

      {/* Callouts */}
      {callouts && callouts.length > 0 && (
        <div className="flex flex-col gap-1.5 mb-5">
          {callouts.map((c, i) => (
            <div key={i} className="rounded-lg px-3 py-2"
              style={{ borderLeft: `3px solid ${CALLOUT_BORDER[c.tone] ?? "#6B7585"}`, background: "rgba(244,246,251,0.8)", fontSize: "12.5px", color: "#1A2233", lineHeight: 1.5 }}>
              {c.text}
            </div>
          ))}
        </div>
      )}

      {/* Headline metrics */}
      {headline_metrics && headline_metrics.length > 0 && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          {headline_metrics.map((m, i) => (
            <div key={i} className="rounded-xl p-4" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}>
              <div className="font-bold uppercase mb-1" style={{ fontSize: "10px", letterSpacing: "0.06em", color: "#6B7585" }}>{m.label}</div>
              <div className="font-bold" style={{ fontSize: "18px", color: "#00256C" }}>{m.value}</div>
              {m.delta_text && (
                <div style={{ fontSize: "11px", color: m.delta_status === "good" ? "#10B981" : m.delta_status === "warn" ? "#F59E0B" : "#6B7585", marginTop: "2px" }}>
                  {m.delta_text}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Cost breakdown table */}
      {cost_breakdown && (
        <div className="rounded-xl overflow-hidden mb-6" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}>
          <div className="font-bold uppercase px-4 py-3" style={{ fontSize: "11px", letterSpacing: "0.06em", color: "#00256C", borderBottom: "1px solid #E3E8F1" }}>
            Cost Breakdown
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="w-full" style={{ fontSize: "12px", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #E3E8F1" }}>
                  {["Category", "Actuals", "Forecast", "CFC", "Budget", "vs Budget", "vs PFC", "% Left"].map((h) => (
                    <th key={h} className="text-left px-3 py-2 font-bold uppercase"
                      style={{ fontSize: "10px", letterSpacing: "0.06em", color: "#6B7585" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cost_breakdown.categories?.map((row, i) => (
                  <tr key={i} style={{ background: ROW_BG[row.row_class ?? ""] ?? "transparent", borderBottom: "1px solid #E3E8F1" }}>
                    <td className="px-3 py-2 font-medium" style={{ color: "#1A2233" }}>{row.label}</td>
                    <td className="px-3 py-2" style={{ color: "#1A2233" }}>{row.actuals_display}</td>
                    <td className="px-3 py-2" style={{ color: "#1A2233" }}>{row.forecast_display}</td>
                    <td className="px-3 py-2" style={{ color: "#1A2233" }}>{row.cfc_display}</td>
                    <td className="px-3 py-2" style={{ color: "#6B7585" }}>{row.budget_display}</td>
                    <td className="px-3 py-2 font-medium" style={{ color: VAR_COLOR[row.var_vs_budget_class ?? ""] ?? "#1A2233" }}>{row.var_vs_budget_display}</td>
                    <td className="px-3 py-2" style={{ color: VAR_COLOR[row.var_vs_pfc_class ?? ""] ?? "#6B7585" }}>{row.var_vs_pfc_display}</td>
                    <td className="px-3 py-2" style={{ color: "#6B7585" }}>{row.remaining_pct_display}</td>
                  </tr>
                ))}
                {cost_breakdown.total && (
                  <tr style={{ borderTop: "2px solid #E3E8F1", background: "#F4F6FB", fontWeight: 600 }}>
                    <td className="px-3 py-2" style={{ color: "#00256C" }}>Total</td>
                    <td className="px-3 py-2">{cost_breakdown.total.actuals_display}</td>
                    <td className="px-3 py-2">{cost_breakdown.total.forecast_display}</td>
                    <td className="px-3 py-2">{cost_breakdown.total.cfc_display}</td>
                    <td className="px-3 py-2" style={{ color: "#6B7585" }}>{cost_breakdown.total.budget_display}</td>
                    <td className="px-3 py-2" style={{ color: VAR_COLOR[cost_breakdown.total.var_vs_budget_class ?? ""] ?? "#1A2233" }}>{cost_breakdown.total.var_vs_budget_display}</td>
                    <td className="px-3 py-2" style={{ color: VAR_COLOR[cost_breakdown.total.var_vs_pfc_class ?? ""] ?? "#6B7585" }}>{cost_breakdown.total.var_vs_pfc_display}</td>
                    <td className="px-3 py-2" style={{ color: "#6B7585" }}>{cost_breakdown.total.remaining_pct_display}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* Headcount */}
        {headcount && (
          <div className="rounded-xl p-4" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}>
            <div className="font-bold uppercase mb-3" style={{ fontSize: "11px", letterSpacing: "0.06em", color: "#00256C" }}>Headcount</div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              {[
                { label: "Filled (PFC)", value: headcount.filled_pfc, delta: headcount.filled_delta_display },
                { label: "Open Reqs (PFC)", value: headcount.open_pfc, delta: headcount.open_delta_display },
                { label: "Total (PFC)", value: headcount.total_pfc },
                { label: "Total (CFC)", value: headcount.total_cfc },
              ].map((c, i) => (
                <div key={i} className="rounded-lg p-2" style={{ background: "#F4F6FB" }}>
                  <div style={{ fontSize: "10px", color: "#6B7585", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{c.label}</div>
                  <div className="font-bold" style={{ fontSize: "18px", color: "#00256C" }}>{c.value}</div>
                  {c.delta && <div style={{ fontSize: "11px", color: "#6B7585" }}>{c.delta}</div>}
                </div>
              ))}
            </div>
            {headcount.narrative && <p style={{ fontSize: "12px", color: "#6B7585" }}>{headcount.narrative}</p>}
          </div>
        )}

        {/* Open reqs */}
        {open_reqs && (
          <div className="rounded-xl p-4" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}>
            <div className="font-bold uppercase mb-3" style={{ fontSize: "11px", letterSpacing: "0.06em", color: "#00256C" }}>
              Open Reqs ({open_reqs.total_count}) — {open_reqs.total_forecast_labor_cost_display}
            </div>
            {open_reqs.by_sub_leader?.map((s, i) => (
              <div key={i} className="flex justify-between py-1" style={{ borderBottom: "1px solid #E3E8F1", fontSize: "12px" }}>
                <span style={{ color: "#1A2233" }}>{s.name}</span>
                <span style={{ color: "#6B7585" }}>{s.count_display} · {s.forecast_labor_cost_display}</span>
              </div>
            ))}
            {open_reqs.upcoming_starts && open_reqs.upcoming_starts.length > 0 && (
              <div className="mt-3">
                <div className="font-bold uppercase mb-2" style={{ fontSize: "10px", letterSpacing: "0.06em", color: "#6B7585" }}>Upcoming starts</div>
                {open_reqs.upcoming_starts.slice(0, 3).map((s, i) => (
                  <div key={i} className="py-1" style={{ borderBottom: "1px solid #E3E8F1", fontSize: "12px" }}>
                    <div className="font-medium" style={{ color: "#1A2233" }}>{s.title}</div>
                    <div style={{ color: "#6B7585" }}>{s.meta_display}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Vendor variances */}
      {(vendor_variances?.top_over_budget ?? []).length > 0 && (
        <div className="rounded-xl p-4" style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}>
          <div className="font-bold uppercase mb-3" style={{ fontSize: "11px", letterSpacing: "0.06em", color: "#00256C" }}>Top Vendors Over Budget</div>
          <div className="flex flex-col gap-1">
            {vendor_variances!.top_over_budget!.map((v, i) => (
              <div key={i} className="flex justify-between py-1" style={{ borderBottom: "1px solid #E3E8F1", fontSize: "12px" }}>
                <span style={{ color: "#1A2233" }}>{v.vendor}</span>
                <span className="font-medium" style={{ color: "#EF4444" }}>{v.var_display}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
