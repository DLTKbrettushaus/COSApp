import { SectionHead } from "./SectionHead";

interface Callout { tone: string; text: string }
interface Metric {
  label: string;
  value: string;
  delta_text?: string;
  delta_status?: string;
  delta_class?: string;
}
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
}
interface Headcount {
  filled_cfc?: number;
  open_cfc?: number;
  attrition_count?: number;
  additions_count?: number;
  narrative?: string;
  filled_delta_display?: string;
  open_delta_display?: string;
}
interface SubLeader { name: string; count_display: string; forecast_labor_cost_display: string }
interface UpcomingStart { title: string; meta_display: string; start_date: string }
interface OpenReqs {
  total_count?: number;
  total_forecast_labor_cost_display?: string;
  by_sub_leader?: SubLeader[];
  upcoming_starts?: UpcomingStart[];
}
interface Vendor { vendor: string; annual_cfc_display?: string; var_vs_budget_display?: string }
interface VendorVariances { top_over_budget?: Vendor[]; top_under_budget?: Vendor[] }

interface Payload {
  forecast_period?: string;
  report_month?: string;
  source?: string;
  callouts?: Callout[];
  headline_metrics?: Metric[];
  cost_breakdown?: { categories?: CostRow[]; total?: CostRow };
  headcount?: Headcount;
  open_reqs?: OpenReqs;
  vendor_variances?: VendorVariances;
  narrative?: string;
}

/** Maps a fixture delta_class (up/down/flat) to the metric-delta modifier. */
function metricDeltaClass(cls?: string): string {
  if (cls === "up" || cls === "down" || cls === "flat") return cls;
  return "flat";
}

function CostCells({ row }: { row: CostRow }) {
  return (
    <>
      <td className="num">{row.actuals_display}</td>
      <td className="num">{row.forecast_display}</td>
      <td className="num">{row.cfc_display}</td>
      <td className="num">{row.budget_display}</td>
      <td className={`num ${row.var_vs_budget_class ?? ""}`}>{row.var_vs_budget_display}</td>
      <td className={`num ${row.var_vs_pfc_class ?? ""}`}>{row.var_vs_pfc_display}</td>
      <td className="num">{row.remaining_pct_display}</td>
    </>
  );
}

export function VerticalBudget({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  const {
    forecast_period,
    report_month,
    source,
    callouts,
    headline_metrics,
    cost_breakdown,
    headcount,
    open_reqs,
    vendor_variances,
    narrative,
  } = payload;

  const overBudget = vendor_variances?.top_over_budget ?? [];
  const underBudget = vendor_variances?.top_under_budget ?? [];

  return (
    <section>
      <SectionHead
        title="Vertical"
        em="budget"
        asOf={asOf}
        subtitle={[report_month, forecast_period].filter(Boolean).join(" · ") || null}
      />

      <div className="vb-wrap">
        {/* ── Callouts ─────────────────────────────────────── */}
        {callouts && callouts.length > 0 && (
          <div className="vb-callouts">
            {callouts.map((c, i) => (
              <p key={i} className={`vb-callout ${c.tone}`}>{c.text}</p>
            ))}
          </div>
        )}

        {/* ── Headline metric row ──────────────────────────── */}
        {headline_metrics && headline_metrics.length > 0 && (
          <div className="metric-row">
            {headline_metrics.map((m, i) => (
              <div key={i} className="metric">
                <div className="metric-label">{m.label}</div>
                <div className="metric-value">{m.value}</div>
                {m.delta_text && (
                  <div className={`metric-delta ${metricDeltaClass(m.delta_class)}`}>{m.delta_text}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Cost breakdown table ─────────────────────────── */}
        {cost_breakdown && (
          <div className="vb-breakdown">
            <table className="vb-cost-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="num">Actuals</th>
                  <th className="num">Forecast</th>
                  <th className="num">CFC</th>
                  <th className="num">Budget</th>
                  <th className="num">vs Budget</th>
                  <th className="num">vs PFC</th>
                  <th className="num">Rem %</th>
                </tr>
              </thead>
              <tbody>
                {cost_breakdown.categories?.map((row, i) => (
                  <tr key={i} className={row.row_class}>
                    <td>{row.label}</td>
                    <CostCells row={row} />
                  </tr>
                ))}
                {cost_breakdown.total && (
                  <tr className={`vb-row-total ${cost_breakdown.total.row_class ?? ""}`}>
                    <td><strong>Total</strong></td>
                    <td className="num"><strong>{cost_breakdown.total.actuals_display}</strong></td>
                    <td className="num"><strong>{cost_breakdown.total.forecast_display}</strong></td>
                    <td className="num"><strong>{cost_breakdown.total.cfc_display}</strong></td>
                    <td className="num"><strong>{cost_breakdown.total.budget_display}</strong></td>
                    <td className={`num ${cost_breakdown.total.var_vs_budget_class ?? ""}`}>
                      <strong>{cost_breakdown.total.var_vs_budget_display}</strong>
                    </td>
                    <td className={`num ${cost_breakdown.total.var_vs_pfc_class ?? ""}`}>
                      <strong>{cost_breakdown.total.var_vs_pfc_display}</strong>
                    </td>
                    <td className="num"><strong>{cost_breakdown.total.remaining_pct_display}</strong></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Headcount + Open reqs ────────────────────────── */}
        <div className="vb-twocol">
          {headcount && (
            <div className="vb-hc">
              <h3 className="vb-block-title">Headcount</h3>
              <div className="vb-hc-grid">
                <div className="vb-hc-cell">
                  <span className="vb-hc-label">Filled</span>
                  <span className="vb-hc-val">{headcount.filled_cfc}</span>
                  {headcount.filled_delta_display && <span className="vb-hc-delta">{headcount.filled_delta_display}</span>}
                </div>
                <div className="vb-hc-cell">
                  <span className="vb-hc-label">Open Reqs</span>
                  <span className="vb-hc-val">{headcount.open_cfc}</span>
                  {headcount.open_delta_display && <span className="vb-hc-delta">{headcount.open_delta_display}</span>}
                </div>
                <div className="vb-hc-cell">
                  <span className="vb-hc-label">Attrition</span>
                  <span className="vb-hc-val">{headcount.attrition_count}</span>
                </div>
                <div className="vb-hc-cell">
                  <span className="vb-hc-label">Additions</span>
                  <span className="vb-hc-val">{headcount.additions_count}</span>
                </div>
              </div>
              {headcount.narrative && <p className="vb-hc-narrative">{headcount.narrative}</p>}
            </div>
          )}

          {open_reqs && (
            <div className="vb-reqs">
              <h3 className="vb-block-title">
                Open Reqs · {open_reqs.total_count} total · {open_reqs.total_forecast_labor_cost_display} loading
              </h3>
              <ul className="vb-reqs-byleader">
                {open_reqs.by_sub_leader?.map((s, i) => (
                  <li key={i}>
                    <span className="vb-reqs-leader">{s.name}</span>
                    <span className="vb-reqs-count">{s.count_display}</span>
                    <span className="vb-reqs-cost">{s.forecast_labor_cost_display}</span>
                  </li>
                ))}
              </ul>
              {open_reqs.upcoming_starts && open_reqs.upcoming_starts.length > 0 && (
                <>
                  <h4 className="vb-subhead">Upcoming starts</h4>
                  <ul className="vb-reqs-upcoming">
                    {open_reqs.upcoming_starts.map((s, i) => (
                      <li key={i}>
                        <span className="vb-reqs-date">{s.start_date}</span>
                        <span>
                          <span className="vb-reqs-title">{s.title}</span>
                          <span className="vb-reqs-meta">{s.meta_display}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>

        {/* ── Vendor variances (over + under budget) ───────── */}
        {(overBudget.length > 0 || underBudget.length > 0) && (
          <div className="vb-twocol vb-vendors">
            <div className="vb-vendor-col">
              <h3 className="vb-block-title">Top Vendors Over Budget</h3>
              {overBudget.length === 0 && <p className="vb-empty">None</p>}
              {overBudget.map((v, i) => (
                <div key={i} className="vb-vendor">
                  <div className="vb-vendor-name">{v.vendor}</div>
                  <div className="vb-vendor-detail">
                    <span className="vb-vendor-cfc">{v.annual_cfc_display} CFC</span>
                    <span className="vb-vendor-var vb-var-neg">{v.var_vs_budget_display}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="vb-vendor-col">
              <h3 className="vb-block-title">Top Vendors Under Budget</h3>
              {underBudget.length === 0 && <p className="vb-empty">None</p>}
              {underBudget.map((v, i) => (
                <div key={i} className="vb-vendor">
                  <div className="vb-vendor-name">{v.vendor}</div>
                  <div className="vb-vendor-detail">
                    <span className="vb-vendor-cfc">{v.annual_cfc_display} CFC</span>
                    <span className="vb-vendor-var vb-var-pos">{v.var_vs_budget_display}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Narrative ────────────────────────────────────── */}
        {narrative && <p className="narrative">{narrative}</p>}

        {/* ── Source attribution ───────────────────────────── */}
        {source && (
          <p className="vb-source">
            Source: {source}
            {forecast_period ? ` · forecast period ${forecast_period}` : ""}
          </p>
        )}
      </div>
    </section>
  );
}
