import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  CarFront,
  CheckCircle2,
  Fuel,
  Gauge,
  History,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { formatINR, formatLakhs } from '../services/api';

export function ResultsPage() {
  const location = useLocation();

  const prediction = useMemo(() => {
    if (location.state?.prediction) return location.state.prediction;
    try {
      const cached = sessionStorage.getItem('latestPrediction');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  if (!prediction) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl bg-white p-10 text-slate-900 shadow-2xl">
          <CarFront className="mx-auto h-12 w-12 text-sky-600" />
          <h1 className="mt-4 text-2xl font-bold">No Prediction Loaded Yet</h1>
          <p className="mt-2 text-sm text-slate-600">
            Submit a vehicle in the Price Predictor or open any saved valuation from your History.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/predict"
              className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
            >
              Predict a Car&apos;s Price
            </Link>
            <Link
              to="/history"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              View History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const req = prediction.request || {};
  const ci = prediction.confidence_interval || {};
  const dep = prediction.depreciation || {};
  const factors = prediction.factors || [];
  const summaryBullets = prediction.summary_bullets || [];
  const specs = prediction.specs_used || {};
  const benchmark = prediction.market_model_benchmark;
  const bmInsights = prediction.brand_model_insights || {};
  const reliability = prediction.reliability || {};
  const reliabilityWarnings = reliability.warnings || [];
  const ownership = prediction.ownership_insights || null;
  const ownerComparisonRows = ownership?.comparison_table || [];
  const vehicleLabel = `${req.year} ${req.brand} ${req.model}`.trim();
  const minPrice = prediction.min_expected_price ?? ci.low;
  const maxPrice = prediction.max_expected_price ?? ci.high;
  const activeCalendarYear = dep.current_year || new Date().getFullYear();
  const vehicleAge =
    dep.car_age_years !== undefined
      ? dep.car_age_years
      : Math.max(0, activeCalendarYear - Number(req.year || activeCalendarYear));

  const retentionCurve = (dep.segment_curve || []).map((pt) => ({
    age: `${pt.car_age} yr`,
    retention: pt.retention_pct,
    priceLakhs: Number((pt.median_price / 100000).toFixed(2)),
  }));

  const expectedDiff =
    dep.expected_price_difference !== undefined
      ? dep.expected_price_difference
      : -(dep.projected_one_year_drop || 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/predict"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Predict Another Vehicle
        </Link>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/50 hover:text-sky-300"
        >
          <History className="h-3.5 w-3.5 text-sky-400" />
          View All Saved Predictions
        </Link>
      </div>

      {/* Reliability / Out-of-Distribution Warning Banner */}
      {reliabilityWarnings.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-amber-100">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <div className="text-sm font-bold text-amber-300">
                Prediction Reliability Notice ({reliability.level === 'low' ? 'Lower Confidence' : 'Advisory'})
              </div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-amber-100/90">
                {reliabilityWarnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1, 2, 3, 7: Estimated Resale Price + Min/Max Expected Market Price + Model Confidence */}
      <div className="relative overflow-hidden rounded-3xl border border-sky-500/30 bg-gradient-to-br from-[#0f1c36] via-[#0b1324] to-[#070b14] p-7 shadow-2xl sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Vehicle Summary & Plain-English Key Findings */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-sky-400/30">
                {prediction.model_used}
              </span>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                {prediction.brand_category} Segment
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
              {req.year} {req.brand} {req.model}
            </h1>
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="h-4 w-4 text-sky-400" />
                {Number(req.km_driven).toLocaleString('en-IN')} km
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Fuel className="h-4 w-4 text-sky-400" />
                {req.fuel} · {req.transmission}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-sky-400" />
                {vehicleAge} {vehicleAge === 1 ? 'year' : 'years'} old ({activeCalendarYear} −{' '}
                {req.year})
              </span>
            </div>

            {summaryBullets.length > 0 && (
              <div className="mt-5 rounded-2xl border border-slate-700/70 bg-slate-900/60 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Key Valuation Takeaways (Model-Derived)
                </div>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
                  {summaryBullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Estimated Resale Price + Min/Max Expected Price + Confidence */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Estimated Resale Price
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                  {formatINR(prediction.predicted_price)}
                </span>
                <span className="text-base font-semibold text-sky-600">
                  ({formatLakhs(prediction.predicted_price)})
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {prediction.explanation}
              </p>

              {/* Min & Max Expected Market Price Boxes */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Minimum Expected Market Price
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    {formatINR(minPrice)}
                  </div>
                  <div className="text-[11px] text-slate-500">{formatLakhs(minPrice)}</div>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
                    Maximum Expected Market Price
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    {formatINR(maxPrice)}
                  </div>
                  <div className="text-[11px] text-sky-700">{formatLakhs(maxPrice)}</div>
                </div>
              </div>
            </div>

            {/* Model Confidence / Prediction Uncertainty Card */}
            <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <ShieldCheck className="h-4 w-4 text-sky-600" />
                  {ci.validated
                    ? `Model Confidence (${ci.coverage_pct || 80}% Prediction Interval)`
                    : 'Model Prediction Uncertainty'}
                </span>
                {ci.validated && ci.empirical_test_coverage_pct != null && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    Validated Test Coverage: {ci.empirical_test_coverage_pct}%
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                This range ({formatINR(minPrice)} – {formatINR(maxPrice)}) represents the
                model&apos;s estimated prediction uncertainty calibrated from 5-fold cross-validation
                residuals. Actual selling price may vary depending on vehicle condition and local
                market demand.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left Column: Main Factors + Ownership Depreciation Comparison */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <SlidersHorizontal className="h-5 w-5 text-sky-600" />
              Main Factors Influencing the Predicted Price
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Single-feature model sensitivities paired with TreeSHAP global feature importance
            </p>
          </div>

          <div className="mb-4 flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/70 px-3.5 py-2.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>
              {prediction.sensitivity_disclaimer ||
                'These figures represent estimated ML model sensitivities calculated by changing one input feature at a time while keeping all other features constant.'}
            </span>
          </div>

          <div className="space-y-3.5">
            {factors.map((f) => {
              const isPos = f.direction === 'positive';
              const isNeg = f.direction === 'negative';
              return (
                <div
                  key={f.factor}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-sky-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{f.factor}</span>
                        {f.shap_weight_pct != null && (
                          <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            SHAP Share: {f.shap_weight_pct}%
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-medium text-sky-700">{f.value}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isPos
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : isNeg
                          ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                          : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                      }`}
                    >
                      {isPos ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : isNeg ? (
                        <TrendingDown className="h-3.5 w-3.5" />
                      ) : null}
                      {f.impact_inr > 0 ? '+' : ''}
                      {formatINR(f.impact_inr)}
                    </span>
                  </div>
                  {f.summary && (
                    <p className="mt-2 text-xs font-medium text-slate-800">{f.summary}</p>
                  )}
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{f.detail}</p>
                </div>
              );
            })}
          </div>
          </div>

          {ownership && (
            <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <Users className="h-5 w-5 text-sky-600" />
                    Ownership Depreciation Analysis
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Counterfactual comparison holding year, mileage, fuel, transmission, and specs constant
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                    ownership.deduction_from_first_inr > 0
                      ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                      : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  }`}
                >
                  {ownership.deduction_from_first_inr > 0
                    ? `-${formatINR(ownership.deduction_from_first_inr)} (-${ownership.deduction_from_first_pct}%) vs First Owner`
                    : '0% Owner Deduction (Baseline)'}
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Selected: {ownership.selected_owner}
                  </span>
                  <span className="text-xs font-semibold text-sky-700">
                    Retained Value: {ownership.effective_retention_pct}% of First-Owner Valuation
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {ownership.explanation}
                </p>
                {ownership.deduction_from_first_inr > 0 && (
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    First Owner baseline: <strong className="text-slate-700">{formatINR(ownership.first_owner_price)}</strong>{' '}
                    → Current valuation:{' '}
                    <strong className="text-slate-700">{formatINR(prediction.predicted_price)}</strong>{' '}
                    (total owner impact: <strong className="text-amber-800">-{formatINR(ownership.deduction_from_first_inr)}</strong> /{' '}
                    <strong className="text-amber-800">-{ownership.deduction_from_first_pct}%</strong>).
                  </p>
                )}
              </div>

              {ownerComparisonRows.length > 0 && (
                <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-3.5 py-2.5">Vehicle</th>
                        <th className="px-3.5 py-2.5">Ownership</th>
                        <th className="px-3.5 py-2.5 text-right">Predicted Price</th>
                        <th className="px-3.5 py-2.5 text-right">Difference from First Owner</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {ownerComparisonRows.map((row) => (
                        <tr
                          key={row.owner}
                          className={
                            row.is_selected
                              ? 'bg-sky-50/80 font-semibold text-slate-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }
                        >
                          <td className="px-3.5 py-2.5 whitespace-nowrap">
                            {vehicleLabel}
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5">
                              {row.owner}
                              {row.is_selected && (
                                <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                  Selected
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-semibold whitespace-nowrap text-slate-900">
                            {formatINR(row.predicted_price)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                            {row.difference_from_first_inr === 0 ? (
                              <span className="text-emerald-700 font-medium">Baseline (₹0 / 0%)</span>
                            ) : (
                              <span className="text-amber-800 font-medium">
                                -{formatINR(Math.abs(row.difference_from_first_inr))} ({row.difference_from_first_pct}%)
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Depreciation Insights + Brand/Model Resale Insights + Specs */}
        <div className="space-y-6 lg:col-span-5">
          {/* Vehicle Condition & Depreciation Insights */}
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
            <h2 className="text-lg font-bold text-slate-900">
              Vehicle Condition &amp; Depreciation Insights
            </h2>
            <p className="text-xs text-slate-500">
              Calculated directly by passing updated vehicle age and mileage through the trained ML
              model
            </p>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div>
                  <div className="text-xs font-semibold text-slate-600">
                    Current Estimated Resale Value
                  </div>
                  <div className="text-[11px] text-slate-400">ML model baseline prediction</div>
                </div>
                <div className="text-base font-extrabold text-slate-900">
                  {formatINR(prediction.predicted_price)}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div>
                  <div className="text-xs font-semibold text-slate-600">Vehicle Age</div>
                  <div className="text-[11px] text-slate-400">
                    Current year ({activeCalendarYear}) − Manufacturing year ({req.year})
                  </div>
                </div>
                <div className="text-base font-extrabold text-slate-900">
                  {vehicleAge} {vehicleAge === 1 ? 'year' : 'years'}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                <div>
                  <div className="text-xs font-semibold text-slate-600">
                    Estimated 1-Year Depreciation
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Model-projected percentage change over the next 12 months
                  </div>
                </div>
                <div className="text-base font-extrabold text-slate-900">
                  {dep.one_year_depreciation_pct ?? 0}%
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-sky-50/80 p-3.5 ring-1 ring-sky-200">
                  <div className="text-[11px] font-semibold uppercase text-sky-800">
                    Value After +1 Year
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900">
                    {formatINR(dep.projected_next_year_price)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    At {Number(dep.next_year_projected_km || 0).toLocaleString('en-IN')} km
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50/70 p-3.5 ring-1 ring-amber-200">
                  <div className="text-[11px] font-semibold uppercase text-amber-800">
                    Expected Difference
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-amber-900">
                    {expectedDiff > 0 ? '+' : ''}
                    {formatINR(expectedDiff)}
                  </div>
                  <div className="text-[11px] text-amber-700">
                    +{Number(dep.projected_annual_km || 0).toLocaleString('en-IN')} km/yr rate
                  </div>
                </div>
              </div>
            </div>

            {retentionCurve.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="mb-2 text-xs font-semibold text-slate-700">
                  {prediction.brand_category} Segment Value Retention Curve (Dataset Median)
                </div>
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={retentionCurve}>
                      <defs>
                        <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="age" tick={{ fontSize: 11, fill: '#64748b' }} />
                      <YAxis
                        domain={[0, 100]}
                        tickFormatter={(v) => `${v}%`}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                      />
                      <Tooltip
                        formatter={(value, name) =>
                          name === 'retention' ? [`${value}%`, 'Value Retained'] : [value, name]
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="retention"
                        stroke="#0284c7"
                        strokeWidth={2.5}
                        fill="url(#retGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Brand and Model Resale Insights */}
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-sky-600" />
              Brand and Model Resale Insights
            </h2>
            <div className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span>Market Segment</span>
                <strong className="text-slate-900">{bmInsights.brand_category || prediction.brand_category}</strong>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span>{req.brand} {req.model} Dataset Records</span>
                <strong className="text-slate-900">
                  {bmInsights.model_listing_count ?? reliability.model_record_count ?? 0} listings
                  {bmInsights.observed_year_range ? ` (${bmInsights.observed_year_range})` : ''}
                </strong>
              </div>
              {benchmark && benchmark.median_price != null ? (
                <div className="flex justify-between rounded-lg bg-sky-50 px-3 py-2 text-sky-900">
                  <span>
                    Age-Matched Median ({benchmark.year_range}, {benchmark.sample_count} listings)
                  </span>
                  <strong>{formatINR(benchmark.median_price)}</strong>
                </div>
              ) : (
                <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                  Age-matched dataset median omitted because fewer than 10 exact-model
                  listings exist within ±2 years of {vehicleAge} years old.
                </div>
              )}
            </div>
          </div>

          {/* Vehicle Specifications Used by the Model */}
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
            <div className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
              Vehicle Specifications Used by the Model
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-600">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Engine: <strong className="text-slate-900">{specs.engine_cc} CC</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Max Power: <strong className="text-slate-900">{specs.max_power_bhp} bhp</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Torque: <strong className="text-slate-900">{specs.torque_nm} Nm</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Mileage: <strong className="text-slate-900">{specs.mileage_kmpl} kmpl</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Seats: <strong className="text-slate-900">{specs.seats}</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Fuel: <strong className="text-slate-900">{req.fuel}</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Transmission: <strong className="text-slate-900">{req.transmission}</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Owners / Seller:{' '}
                <strong className="text-slate-900">
                  {req.owner} · {req.seller_type}
                </strong>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Info className="h-3.5 w-3.5" />
                Saved to SQLite History
              </span>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:text-sky-500"
              >
                Compare Market Trends <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
