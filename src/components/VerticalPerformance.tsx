import { SectionHead } from "./SectionHead";
import { formatRefreshed } from "@/lib/db-helpers";

interface Line {
  id?: string;
  name: string;
  status?: string;
  pill_text?: string;
  closed_display?: string;
  closed_split_display?: string;
  closed_pct?: number;
  forecast_k?: number;
  forecast_split_display?: string;
  plan_k?: number;
  plan_display?: string;
  ltg_meta_display?: string;
  var_plan_display?: string;
  var_plan_status?: string;
  var_display?: string;
  var_status?: string;
  yoy_display?: string;
  yoy_status?: string;
  sparkline_points?: string;
  sparkline_color?: string;
  sparkline_plan_y?: number;
  pace_label?: string;
  pace_status?: string;
  pace_fill?: string;
  pace_span_class?: string;
}

interface TrendSeries { line_id: string; label: string; color: string; points: string; end_x: number; end_y: number }
interface TrendLabel  { label: string; x: number; fill: string; font_weight: string }
interface TrendChart  { series?: TrendSeries[]; x_axis_labels?: TrendLabel[]; annotation?: string; annotation_x?: number; annotation_y?: number }

interface LtgBar { label: string; closed_pct: number; ltg_pct: number; gap_start_pct: number; gap_width_pct: number; closed_display?: string; ltg_display?: string }

interface Deal { name?: string; amount?: string; stage?: string; note?: string }
interface TopDealsWarning { text: string; note?: string }

interface ContextItem { label: string; value: string; delta: string; delta_warning?: boolean }

interface Payload {
  report_date?: string;
  fiscal_quarter?: string;
  quarter_week_current?: number;
  quarter_weeks_total?: number;
  expected_pace_pct?: number;
  trajectory_weeks?: number;
  lines?: Line[];
  trend_chart?: TrendChart;
  ltg_bars?: LtgBar[];
  top_deals?: Deal[];
  top_deals_warning?: TopDealsWarning;
  context_strip?: ContextItem[];
}

function cardClass(status?: string) {
  if (status === "good") return "card good";
  if (status === "bad")  return "card bad";
  if (status === "warn") return "card warn";
  return "card";
}

function pillClass(status?: string) {
  if (status === "good") return "pill pg";
  if (status === "bad")  return "pill pb";
  if (status === "warn") return "pill pw";
  return "pill pg";
}

export function VerticalPerformance({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  const {
    report_date,
    fiscal_quarter,
    quarter_week_current,
    quarter_weeks_total,
    expected_pace_pct = 100,
    trajectory_weeks = 16,
    lines = [],
    trend_chart,
    ltg_bars = [],
    top_deals = [],
    top_deals_warning,
    context_strip = [],
  } = payload;

  const metaLabel = report_date
    ? `${fiscal_quarter ?? ""} · Wk ${quarter_week_current}/${quarter_weeks_total} · pace ${expected_pace_pct}%`
    : formatRefreshed(asOf);

  return (
    <section>
      <SectionHead title="Vertical" em="performance" meta={metaLabel} />

      <div className="perf-content">
        {/* ── Row of line cards ─────────────────────────────── */}
        {lines.length > 0 && (
          <div className="row3">
            {lines.map((line, i) => (
              <div key={i} className={cardClass(line.status)}>
                <div className="top">
                  <div className="nm">{line.name}</div>
                  <div className={pillClass(line.status)}>{line.pill_text}</div>
                </div>

                <div className="split">
                  <div className="sb">
                    <div className="sl">⊕ Closed QTD</div>
                    <div className="sn">{line.closed_split_display ?? line.closed_display ?? "$0"}<span className="u">K</span></div>
                    <div className="ss">
                      {(line.closed_pct ?? 0).toFixed(1)}% of plan ·{" "}
                      <span className={line.pace_span_class ?? "hot rred"}>{line.pace_label}</span>
                    </div>
                  </div>
                  <div className="sb rh">
                    <div className="sl">⊕ Forecast</div>
                    <div className="sn">
                      {line.forecast_split_display ?? (line.forecast_k != null ? `$${line.forecast_k.toLocaleString()}` : "$0")}
                      <span className="u">K</span>
                    </div>
                    <div className="ss" style={line.var_status === "neg" ? { color: "#EF4444" } : undefined}>
                      vs Plan {line.plan_display ?? (line.plan_k != null ? `$${line.plan_k.toLocaleString()}K` : "")} · {line.var_display}
                    </div>
                  </div>
                </div>

                <div className="pace">
                  <div className="pl">
                    <span>Closed Pace</span>
                    <span>{(line.closed_pct ?? 0).toFixed(1)}%</span>
                  </div>
                  <div className="pb-wrap">
                    <div className={`pf ${line.pace_fill ?? "r"}`} style={{ width: `${line.closed_pct ?? 0}%` }} />
                    <div className="pmark" style={{ left: `${expected_pace_pct}%` }} />
                  </div>
                  <div className="pfoot">
                    <span><b>{line.closed_display ?? "$0K"}</b> closed</span>
                    <span>Expected → <b>{expected_pace_pct}%</b> by today</span>
                  </div>
                </div>

                <div className="meta">
                  <div>
                    <div className="ml">LTG</div>
                    <div className="mv neu">{line.ltg_meta_display ?? "$0K"}</div>
                  </div>
                  <div>
                    <div className="ml">Var Plan</div>
                    <div className={`mv ${line.var_plan_status ?? "neu"}`}>{line.var_plan_display}</div>
                  </div>
                  <div>
                    <div className="ml">YoY Q2</div>
                    <div className={`mv ${line.yoy_status ?? "neu"}`}>{line.yoy_display}</div>
                  </div>
                </div>

                {line.sparkline_points && (
                  <>
                    <div className="spl">Forecast trajectory · {trajectory_weeks} wks</div>
                    <svg height="50" preserveAspectRatio="none" viewBox="0 0 280 50" width="100%">
                      {line.sparkline_plan_y != null && (
                        <line
                          opacity="0.7"
                          stroke="#9AA3B0"
                          strokeDasharray="3,3"
                          strokeWidth="1"
                          x1="0" x2="280"
                          y1={line.sparkline_plan_y}
                          y2={line.sparkline_plan_y}
                        />
                      )}
                      <polyline
                        fill="none"
                        points={line.sparkline_points}
                        stroke={line.sparkline_color ?? "#6B7585"}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.2"
                      />
                    </svg>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── TREND 1: Forecast variance chart ─────────────── */}
        {trend_chart && (
          <div className="panel">
            <div className="pt"><span className="tag">TREND 1</span>Forecast variance to Plan · week by week</div>
            <div className="ps">The headline view. Is the gap to plan closing or widening? A flat line near zero is healthy; a downward slope late in the quarter is the alarm bell.</div>
            <svg height="280" viewBox="0 0 720 280" width="100%">
              {/* Grid lines */}
              <line stroke="#E3E8F1" strokeWidth="1" x1="60" x2="700" y1="40" y2="40" />
              <line stroke="#E3E8F1" strokeWidth="1" x1="60" x2="700" y1="90" y2="90" />
              <line stroke="#1A2233" strokeWidth="1.5" x1="60" x2="700" y1="130" y2="130" />
              <line stroke="#E3E8F1" strokeWidth="1" x1="60" x2="700" y1="170" y2="170" />
              <line stroke="#E3E8F1" strokeWidth="1" x1="60" x2="700" y1="210" y2="210" />
              <line stroke="#E3E8F1" strokeWidth="1" x1="60" x2="700" y1="250" y2="250" />
              {/* Y-axis labels */}
              <text fill="#6B7585" fontSize="11" textAnchor="end" x="54" y="44">+10%</text>
              <text fill="#6B7585" fontSize="11" textAnchor="end" x="54" y="94">0%</text>
              <text fill="#1A2233" fontSize="11" fontWeight="700" textAnchor="end" x="54" y="134">Plan</text>
              <text fill="#6B7585" fontSize="11" textAnchor="end" x="54" y="174">−20%</text>
              <text fill="#6B7585" fontSize="11" textAnchor="end" x="54" y="214">−40%</text>
              <text fill="#6B7585" fontSize="11" textAnchor="end" x="54" y="254">−60%</text>
              {/* X-axis labels */}
              {(trend_chart.x_axis_labels ?? []).map((lbl, i) => (
                <text key={i} fill={lbl.fill} fontSize="11" fontWeight={lbl.font_weight} textAnchor="middle" x={lbl.x} y="270">
                  {lbl.label}
                </text>
              ))}
              {/* Series */}
              {(trend_chart.series ?? []).map((s, i) => (
                <g key={i}>
                  <polyline fill="none" points={s.points} stroke={s.color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                  <circle cx={s.end_x} cy={s.end_y} fill={s.color} r="5" stroke="white" strokeWidth="2" />
                </g>
              ))}
              {/* Annotation */}
              {trend_chart.annotation && (
                <text fill="#B91C1C" fontSize="10" fontStyle="italic" x={trend_chart.annotation_x ?? 400} y={trend_chart.annotation_y ?? 200}>
                  {trend_chart.annotation}
                </text>
              )}
            </svg>
            {/* Legend */}
            <div className="lg">
              {(trend_chart.series ?? []).map((s, i) => (
                <div key={i} className="li">
                  <div className="sw" style={{ background: s.color }} />
                  {s.label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TREND 2 + TREND 3 ─────────────────────────────── */}
        <div className="row2">
          {/* TREND 2: QTD Closed vs LTG */}
          <div className="panel">
            <div className="pt"><span className="tag">TREND 2</span>QTD Closed vs LTG · execution risk view</div>
            <div className="ps">How much is in the bank vs. still pipeline-dependent. Late-quarter LTG is your execution risk.</div>
            {ltg_bars.map((bar, i) => (
              <div key={i} className="crow">
                <div className="cl">{bar.label}</div>
                <div className="cbw">
                  <div className="cb-c" style={{ width: `${bar.closed_pct}%` }} />
                  <div className="cb-l" style={{ left: `${bar.closed_pct}%`, width: `${bar.ltg_pct}%` }} />
                  <div className="cb-g" style={{ left: `${bar.gap_start_pct}%`, width: `${bar.gap_width_pct}%` }} />
                  <div className="cb-p" style={{ left: "100%" }} />
                </div>
                <div className="cn"><b>{bar.closed_display}</b> / {bar.ltg_display} LTG</div>
              </div>
            ))}
            <div className="clg">
              <div className="clg-i"><div className="clg-s" style={{ background: "#10B981" }} />Closed (QTD)</div>
              <div className="clg-i"><div className="clg-s" style={{ background: "#5BC2E7", opacity: 0.7 }} />LTG</div>
              <div className="clg-i">
                <div className="clg-s" style={{ background: "repeating-linear-gradient(45deg,rgba(239,68,68,.25),rgba(239,68,68,.25) 4px,rgba(239,68,68,.4) 4px,rgba(239,68,68,.4) 8px)" }} />
                Gap to Plan
              </div>
              <div className="clg-i"><div style={{ width: "2px", height: "14px", background: "#00256C" }} />Plan</div>
            </div>
          </div>

          {/* TREND 3: Top deals */}
          <div className="panel">
            <div className="pt"><span className="tag">TREND 3</span>Top deals watchlist</div>
            <div className="ps">Pipeline coverage. Confirm with Davidson whether A&amp;E Customer Sales Enterprise deals roll into your P&amp;L.</div>
            {top_deals.length === 0 && top_deals_warning && (
              <div className="opp">
                <div style={{ flex: 1 }}>
                  <div className="ocl" style={{ color: "#6B7585" }}>{top_deals_warning.text}</div>
                  {top_deals_warning.note && <div className="om">{top_deals_warning.note}</div>}
                </div>
                <div className="oa" style={{ color: "#EF4444" }}>✗</div>
              </div>
            )}
            {top_deals.map((deal, i) => (
              <div key={i} className="opp">
                <div style={{ flex: 1 }}>
                  <div className="ocl">{deal.name}</div>
                  {deal.note && <div className="om">{deal.note}</div>}
                </div>
                {deal.amount && <div className="oa">{deal.amount}</div>}
                {deal.stage && <span className="ost">{deal.stage}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* ── Context strip ─────────────────────────────────── */}
        {context_strip.length > 0 && (
          <div className="ctx">
            {context_strip.map((c, i) => (
              <div key={i} className="ctxi">
                <div className="cxl">{c.label}</div>
                <div className="cxv">{c.value}</div>
                <div className={`cxd${c.delta_warning ? " warn" : ""}`}>{c.delta}</div>
              </div>
            ))}
          </div>
        )}

        {/* ── Glossary (static) ─────────────────────────────── */}
        <details className="perf-glossary">
          <summary>Definitions &amp; conventions <span className="perf-glossary-hint">· time periods · forecast framework · bookings &amp; revenue</span></summary>
          <div className="perf-glossary-body">
            <div className="perf-glossary-grid">
              <div>
                <div className="perf-glossary-group">Time &amp; period</div>
                <div className="perf-def"><span className="perf-def-term">QTD</span> Cumulative total from the start of the current fiscal quarter through today.</div>
                <div className="perf-def"><span className="perf-def-term">FY</span> Deltek's full fiscal year (calendar-aligned: January through December).</div>
                <div className="perf-def"><span className="perf-def-term">YoY</span> Change vs. the same period in the prior year. Q2 YoY compares this Q2 to last Q2.</div>
                <div className="perf-def"><span className="perf-def-term">WoW</span> Change in this week's number vs. last week's number.</div>
              </div>
              <div>
                <div className="perf-glossary-group">Commitment &amp; forecast</div>
                <div className="perf-def"><span className="perf-def-term">Plan</span> The fixed commitment set at the start of the fiscal year.</div>
                <div className="perf-def"><span className="perf-def-term">3+9</span> Reset forecast after Q1 closes: three months of actuals plus a revised nine-month forecast.</div>
                <div className="perf-def"><span className="perf-def-term">Forecast</span> The rolling weekly best estimate of where the quarter or year will actually land.</div>
                <div className="perf-def"><span className="perf-def-term">Closed</span> Bookings actually signed in the quarter to date.</div>
                <div className="perf-def"><span className="perf-def-term">LTG</span> Likely to Go — pipeline expected to close in the remaining weeks of the quarter.</div>
                <div className="perf-def"><span className="perf-def-term">Variance</span> Dollar gap between Forecast and Plan. Negative = tracking below commitment.</div>
              </div>
              <div>
                <div className="perf-glossary-group">Bookings &amp; revenue</div>
                <div className="perf-def"><span className="perf-def-term">Bookings</span> New contract value signed in the period.</div>
                <div className="perf-def"><span className="perf-def-term">Revenue</span> Recognized revenue under accounting rules. Lags bookings.</div>
                <div className="perf-def"><span className="perf-def-term">ACV</span> Annual Contract Value — annualized recurring value of a deal.</div>
                <div className="perf-def"><span className="perf-def-term">Conversion</span> Existing perpetual customer moving to SaaS.</div>
                <div className="perf-def"><span className="perf-def-term">LT (Long-term license)</span> Term licenses booked with a multi-year initial term.</div>
              </div>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
