import React, { useMemo, useState } from 'react';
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
  BookmarkCheck,
  CarFront,
  Download,
  Info,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { formatINR, formatLakhs } from '../services/api';
import { getCarImage } from '../utils/carImages';

export function ResultsPage() {
  const location = useLocation();
  const [savedNotice, setSavedNotice] = useState(false);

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
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-xl border border-[#E8E1D7] bg-white p-10">
          <CarFront className="mx-auto h-10 w-10 text-[#B96743]" />
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#292923]">
            No Valuation Report Loaded
          </h1>
          <p className="mt-2 text-sm text-[#77766D]">
            Complete a vehicle profile in the valuation calculator to generate an appraisal report.
          </p>
          <Link
            to="/predict"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#B96743] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A25635]"
          >
            Go to Valuation Calculator
          </Link>
        </div>
      </div>
    );
  }

  const req = prediction.request || {};
  const dep = prediction.depreciation || {};
  const ci = prediction.confidence_interval || {};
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
  const vehicleImage = getCarImage(req.brand, req.model);

  const minPrice = Number(prediction.min_expected_price ?? ci.low ?? prediction.predicted_price);
  const maxPrice = Number(prediction.max_expected_price ?? ci.high ?? prediction.predicted_price);
  const predictedVal = Number(prediction.predicted_price);
  const rangeSpan = Math.max(1, maxPrice - minPrice);
  const markerPct = Math.min(92, Math.max(8, ((predictedVal - minPrice) / rangeSpan) * 100));

  const activeCalendarYear = dep.current_year || new Date().getFullYear();
  const vehicleAge =
    dep.car_age_years !== undefined
      ? dep.car_age_years
      : Math.max(0, activeCalendarYear - Number(req.year || activeCalendarYear));

  const retentionCurve = (dep.segment_curve || []).map((pt) => ({
    age: `${pt.car_age} yr`,
    retention: pt.retention_pct,
  }));

  const expectedDiff =
    dep.expected_price_difference !== undefined
      ? dep.expected_price_difference
      : -(dep.projected_one_year_drop || 0);

  const handleDownloadReport = () => {
    const lines = [
      'USED CAR PRICE PRECISION — VEHICLE VALUATION REPORT',
      '================================================================',
      `Vehicle:              ${vehicleLabel}`,
      `Configuration:        ${req.fuel} | ${req.transmission} | ${req.seller_type}`,
      `Odometer:             ${Number(req.km_driven).toLocaleString('en-IN')} km`,
      `Ownership Tier:       ${req.owner} (Code ${prediction.owner_code ?? ownership?.owner_code ?? 0})`,
      `Vehicle Age (${activeCalendarYear}):   ${vehicleAge} year(s)`,
      '',
      'ESTIMATED CAR VALUE',
      '-------------------',
      `Estimated Resale Value: ${formatINR(predictedVal)} (${formatLakhs(predictedVal)})`,
      `Minimum Expected Price: ${formatINR(minPrice)}`,
      `Maximum Expected Price: ${formatINR(maxPrice)}`,
      `ML Model Selected:      ${prediction.model_used || 'XGBoost Regressor'}`,
      '',
      'KEY VALUATION FACTORS (SINGLE-FEATURE MODEL SENSITIVITIES)',
      '----------------------------------------------------------',
      ...factors.map(
        (f) =>
          `- ${f.factor} [${f.value}]: ${f.impact_inr >= 0 ? '+' : '-'}${formatINR(Math.abs(f.impact_inr))} — ${f.summary}`
      ),
      '',
      'OWNERSHIP SCENARIO COMPARISON',
      '-----------------------------',
      ...ownerComparisonRows.map(
        (r) =>
          `- ${r.owner} (Code ${r.owner_code ?? 0}): ${formatINR(r.predicted_price)} (${
            r.difference_from_first_inr === 0
              ? 'Baseline'
              : `-${formatINR(Math.abs(r.difference_from_first_inr))} / ${r.difference_from_first_pct}%`
          })`
      ),
      '',
      '1-YEAR DEPRECIATION FORECAST',
      '----------------------------',
      `Estimated Value After +1 Year (${dep.next_year_projected_km?.toLocaleString('en-IN')} km): ${formatINR(dep.projected_next_year_price)}`,
      `Expected Price Change: ${expectedDiff >= 0 ? '+' : '-'}${formatINR(Math.abs(expectedDiff))} (${dep.one_year_depreciation_pct ?? 0}%)`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `valuation-report-${req.brand || 'car'}-${req.model || 'report'}-${req.year || ''}.txt`
      .toLowerCase()
      .replace(/\s+/g, '-');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#F5F1E9] py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Action Navigation */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/predict"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#77766D] transition-colors hover:text-[#292923]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Valuation Calculator</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB9] bg-white px-3.5 py-2 text-xs font-semibold text-[#292923] transition-colors hover:bg-[#EEE8DE]"
            >
              <Download className="h-3.5 w-3.5 text-[#B96743]" />
              Download Valuation Report
            </button>

            <button
              type="button"
              onClick={() => setSavedNotice(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB9] bg-white px-3.5 py-2 text-xs font-semibold text-[#292923] transition-colors hover:bg-[#EEE8DE]"
            >
              <BookmarkCheck className="h-3.5 w-3.5 text-[#2E6F52]" />
              {savedNotice || prediction.id
                ? `Saved to History${prediction.id ? ` (#${prediction.id})` : ''}`
                : 'Save to History'}
            </button>

            <Link
              to="/predict"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96743] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A25635]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Prediction
            </Link>
          </div>
        </div>

        {/* Reliability Advisory Banner */}
        {reliabilityWarnings.length > 0 && (
          <div className="mb-6 rounded-xl border border-[#D9CBB9] bg-[#FBF5EE] p-4 text-[#292923]">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B96743]" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#B96743]">
                  Valuation Advisory Notice (
                  {reliability.level === 'low' ? 'Lower Sample Density' : 'Extrapolated Year Note'})
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#77766D]">
                  {reliabilityWarnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Appraisal Report Hero: Photo + Metadata + Main Estimated Value */}
        <div className="overflow-hidden rounded-xl border border-[#E8E1D7] bg-white shadow-[0_6px_24px_rgba(41,41,35,0.05)]">
          <div className="grid lg:grid-cols-12">
            {/* Left Vehicle Photo & Identity */}
            <div className="border-b border-[#E8E1D7] bg-[#F5F1E9]/45 p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="overflow-hidden rounded-lg border border-[#E8E1D7] bg-[#EEE8DE]">
                <img
                  src={vehicleImage}
                  alt={vehicleLabel}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#B96743]">
                  <span>{prediction.brand_category} Segment</span>
                  <span>·</span>
                  <span>{prediction.model_used}</span>
                </div>
                <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#292923]">
                  {vehicleLabel}
                </h1>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E8E1D7] pt-4 text-xs">
                  <div>
                    <dt className="text-[#77766D]">Manufacturing Year</dt>
                    <dd className="mt-0.5 font-semibold text-[#292923]">
                      {req.year} ({vehicleAge} {vehicleAge === 1 ? 'yr' : 'yrs'} old)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#77766D]">Kilometres Driven</dt>
                    <dd className="mt-0.5 font-semibold text-[#292923]">
                      {Number(req.km_driven).toLocaleString('en-IN')} km
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#77766D]">Fuel &amp; Transmission</dt>
                    <dd className="mt-0.5 font-semibold text-[#292923]">
                      {req.fuel} · {req.transmission}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#77766D]">Ownership Category</dt>
                    <dd className="mt-0.5 font-semibold text-[#292923]">
                      {req.owner} (Code {prediction.owner_code ?? ownership?.owner_code ?? 0})
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right Prominent Valuation & Range Visualization */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
                  Official Appraisal Estimate
                </div>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#292923]">
                  Your Estimated Car Value
                </h2>

                <div className="mt-4 flex flex-wrap items-baseline gap-3">
                  <span className="font-serif text-4xl font-semibold tracking-tight text-[#292923] sm:text-5xl">
                    {formatINR(predictedVal)}
                  </span>
                  <span className="text-base font-medium text-[#B96743]">
                    ({formatLakhs(predictedVal)})
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#77766D]">
                  {prediction.explanation}
                </p>

                {/* Price Range Visualization Bar */}
                <div className="mt-6 rounded-xl border border-[#E8E1D7] bg-[#F5F1E9]/55 p-5">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#77766D]">
                    <span>Minimum Expected</span>
                    <span>
                      {ci.validated
                        ? `80% Price Range (${ci.empirical_test_coverage_pct}% test coverage)`
                        : 'Expected Market Range'}
                    </span>
                    <span>Maximum Expected</span>
                  </div>

                  <div className="relative mt-4 h-2.5 w-full rounded-full bg-[#E8E1D7]">
                    <div
                      className="absolute inset-y-0 rounded-full bg-[#D9CBB9]"
                      style={{ left: '6%', right: '6%' }}
                    />
                    <div
                      className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#B96743] shadow-sm"
                      style={{ left: `${markerPct}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-baseline justify-between text-sm">
                    <div>
                      <div className="font-semibold text-[#292923]">{formatINR(minPrice)}</div>
                      <div className="text-[11px] text-[#77766D]">{formatLakhs(minPrice)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs font-semibold text-[#B96743]">Estimated Value</div>
                      <div className="text-[11px] text-[#77766D]">{formatINR(predictedVal)}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-[#292923]">{formatINR(maxPrice)}</div>
                      <div className="text-[11px] text-[#77766D]">{formatLakhs(maxPrice)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {summaryBullets.length > 0 && (
                <div className="mt-6 border-t border-[#E8E1D7] pt-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#77766D]">
                    Key Valuation Highlights
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#292923]">
                    {summaryBullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B96743]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Detail Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left Column: What's Influencing Value + Ownership Comparison */}
          <div className="space-y-6 lg:col-span-7">
            {/* Factors */}
            <div className="rounded-xl border border-[#E8E1D7] bg-white p-6">
              <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                What&apos;s Influencing Your Car&apos;s Value?
              </h2>
              <p className="mt-1 text-xs text-[#77766D]">
                Estimated single-feature model sensitivities paired with TreeSHAP importance shares
              </p>

              <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/60 px-3.5 py-2.5 text-xs text-[#77766D]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B96743]" />
                <span>{prediction.sensitivity_disclaimer}</span>
              </div>

              <div className="mt-4 space-y-3">
                {factors.map((f) => {
                  const isPos = f.direction === 'positive';
                  const isNeg = f.direction === 'negative';
                  return (
                    <div
                      key={f.factor}
                      className="rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/35 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#292923]">
                              {f.factor}
                            </span>
                            {f.shap_weight_pct != null && (
                              <span className="rounded-md bg-[#EEE8DE] px-2 py-0.5 text-[10px] font-semibold text-[#77766D]">
                                SHAP Weight: {f.shap_weight_pct}%
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-[#B96743]">
                            {f.value}
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                            isPos
                              ? 'bg-[#EEF5F0] text-[#2E6F52]'
                              : isNeg
                              ? 'bg-[#FBF5EE] text-[#8A5A2B]'
                              : 'bg-[#EEE8DE] text-[#77766D]'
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
                        <p className="mt-2 text-xs font-medium text-[#292923]">{f.summary}</p>
                      )}
                      <p className="mt-1 text-[11px] leading-relaxed text-[#77766D]">{f.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ownership Comparison */}
            {ownership && (
              <div className="rounded-xl border border-[#E8E1D7] bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                      Ownership Depreciation Impact
                    </h2>
                    <p className="mt-1 text-xs text-[#77766D]">
                      Identical vehicle comparison from First Owner (Code 0) through Fourth &amp;
                      Above (Code 3)
                    </p>
                  </div>
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      ownership.deduction_from_first_inr > 0
                        ? 'bg-[#FBF5EE] text-[#8A5A2B]'
                        : 'bg-[#EEF5F0] text-[#2E6F52]'
                    }`}
                  >
                    {ownership.deduction_from_first_inr > 0
                      ? `-${formatINR(ownership.deduction_from_first_inr)} (-${ownership.deduction_from_first_pct}%) vs 1st`
                      : '0% Owner Deduction'}
                  </span>
                </div>

                <div className="mt-4 rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/55 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#292923]">
                    <span>
                      Selected: {ownership.selected_owner} (Code {ownership.owner_code ?? 0})
                    </span>
                    <span className="text-[#B96743]">
                      Retained Value: {ownership.effective_retention_pct}% of First Owner
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#77766D]">{ownership.explanation}</p>
                </div>

                {ownerComparisonRows.length > 0 && (
                  <div className="mt-4 overflow-x-auto rounded-lg border border-[#E8E1D7]">
                    <table className="min-w-full divide-y divide-[#E8E1D7] text-left text-xs">
                      <thead className="bg-[#EEE8DE]/70 text-[11px] font-semibold uppercase tracking-wider text-[#77766D]">
                        <tr>
                          <th className="px-3.5 py-2.5">Ownership Tier</th>
                          <th className="px-3 py-2.5">Code</th>
                          <th className="px-3.5 py-2.5 text-right">Predicted Price</th>
                          <th className="px-3.5 py-2.5 text-right">Difference vs 1st Owner</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8E1D7] bg-white">
                        {ownerComparisonRows.map((row) => (
                          <tr
                            key={row.owner}
                            className={
                              row.is_selected
                                ? 'bg-[#F6EAE4]/60 font-semibold text-[#292923]'
                                : 'text-[#292923] hover:bg-[#F5F1E9]/50'
                            }
                          >
                            <td className="px-3.5 py-2.5 whitespace-nowrap">
                              {row.owner}
                              {row.is_selected && (
                                <span className="ml-2 rounded bg-[#B96743] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                  Selected
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-[11px] text-[#77766D]">
                              {row.owner_code ?? 0}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-semibold whitespace-nowrap">
                              {formatINR(row.predicted_price)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                              {row.difference_from_first_inr === 0 ? (
                                <span className="font-medium text-[#2E6F52]">
                                  Baseline (₹0 / 0%)
                                </span>
                              ) : (
                                <span className="font-medium text-[#8A5A2B]">
                                  -{formatINR(Math.abs(row.difference_from_first_inr))} (
                                  {row.difference_from_first_pct}%)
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

          {/* Right Column: Depreciation Forecast, Brand Benchmark, Specs */}
          <div className="space-y-6 lg:col-span-5">
            {/* Depreciation Forecast */}
            <div className="rounded-xl border border-[#E8E1D7] bg-white p-6">
              <h2 className="font-serif text-xl font-semibold text-[#292923]">
                1-Year Depreciation Forecast
              </h2>
              <p className="mt-1 text-xs text-[#77766D]">
                Model projection advancing age by +1 year and mileage at{' '}
                {Number(dep.projected_annual_km || 0).toLocaleString('en-IN')} km/yr
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/50 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766D]">
                    Value After +1 Year
                  </div>
                  <div className="mt-1 font-serif text-xl font-semibold text-[#292923]">
                    {formatINR(dep.projected_next_year_price)}
                  </div>
                  <div className="text-[11px] text-[#77766D]">
                    At {Number(dep.next_year_projected_km || 0).toLocaleString('en-IN')} km
                  </div>
                </div>

                <div className="rounded-lg border border-[#E8E1D7] bg-[#FBF5EE] p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5A2B]">
                    Expected Change
                  </div>
                  <div className="mt-1 font-serif text-xl font-semibold text-[#8A5A2B]">
                    {expectedDiff > 0 ? '+' : ''}
                    {formatINR(expectedDiff)}
                  </div>
                  <div className="text-[11px] text-[#8A5A2B]">
                    -{dep.one_year_depreciation_pct ?? 0}% annual drop
                  </div>
                </div>
              </div>

              {retentionCurve.length > 0 && (
                <div className="mt-5 border-t border-[#E8E1D7] pt-4">
                  <div className="mb-2 text-xs font-semibold text-[#292923]">
                    {prediction.brand_category} Segment Value Retention Curve
                  </div>
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={retentionCurve}>
                        <defs>
                          <linearGradient id="terracottaRet" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#B96743" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#B96743" stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                        <XAxis dataKey="age" tick={{ fontSize: 11, fill: '#77766D' }} />
                        <YAxis
                          domain={[0, 100]}
                          tickFormatter={(v) => `${v}%`}
                          tick={{ fontSize: 11, fill: '#77766D' }}
                        />
                        <Tooltip
                          formatter={(value) => [`${value}%`, 'Value Retained']}
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E8E1D7',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="retention"
                          stroke="#B96743"
                          strokeWidth={2}
                          fill="url(#terracottaRet)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Brand & Model Market Benchmark */}
            <div className="rounded-xl border border-[#E8E1D7] bg-white p-6">
              <h2 className="font-serif text-xl font-semibold text-[#292923]">
                Brand &amp; Model Market Benchmark
              </h2>
              <div className="mt-3 space-y-2 text-xs text-[#77766D]">
                <div className="flex justify-between rounded-lg bg-[#F5F1E9]/60 px-3.5 py-2.5">
                  <span>Segment Classification</span>
                  <strong className="text-[#292923]">
                    {bmInsights.brand_category || prediction.brand_category}
                  </strong>
                </div>
                <div className="flex justify-between rounded-lg bg-[#F5F1E9]/60 px-3.5 py-2.5">
                  <span>{req.brand} {req.model} Records</span>
                  <strong className="text-[#292923]">
                    {bmInsights.model_listing_count ?? reliability.model_record_count ?? 0}{' '}
                    listings
                    {bmInsights.observed_year_range ? ` (${bmInsights.observed_year_range})` : ''}
                  </strong>
                </div>
                {benchmark && benchmark.median_price != null ? (
                  <div className="flex justify-between rounded-lg border border-[#E8E1D7] bg-[#F6EAE4]/65 px-3.5 py-2.5 text-[#292923]">
                    <span>
                      Age-Matched Median ({benchmark.year_range}, {benchmark.sample_count}{' '}
                      listings)
                    </span>
                    <strong className="text-[#B96743]">
                      {formatINR(benchmark.median_price)}
                    </strong>
                  </div>
                ) : (
                  <div className="rounded-lg bg-[#F5F1E9]/60 px-3.5 py-2.5 text-[11px] text-[#77766D]">
                    Age-matched median omitted because fewer than 10 exact-model listings exist
                    within ±2 years of {vehicleAge} years old.
                  </div>
                )}
              </div>
            </div>

            {/* Specs Used */}
            <div className="rounded-xl border border-[#E8E1D7] bg-white p-6">
              <h2 className="font-serif text-xl font-semibold text-[#292923]">
                Specifications Evaluated
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs text-[#77766D]">
                <div className="rounded-lg bg-[#F5F1E9]/55 px-3 py-2">
                  Engine: <strong className="text-[#292923]">{specs.engine_cc} CC</strong>
                </div>
                <div className="rounded-lg bg-[#F5F1E9]/55 px-3 py-2">
                  Power: <strong className="text-[#292923]">{specs.max_power_bhp} bhp</strong>
                </div>
                <div className="rounded-lg bg-[#F5F1E9]/55 px-3 py-2">
                  Torque: <strong className="text-[#292923]">{specs.torque_nm} Nm</strong>
                </div>
                <div className="rounded-lg bg-[#F5F1E9]/55 px-3 py-2">
                  Mileage: <strong className="text-[#292923]">{specs.mileage_kmpl} kmpl</strong>
                </div>
                <div className="rounded-lg bg-[#F5F1E9]/55 px-3 py-2">
                  Seats: <strong className="text-[#292923]">{specs.seats}</strong>
                </div>
                <div className="rounded-lg bg-[#F5F1E9]/55 px-3 py-2">
                  Seller: <strong className="text-[#292923]">{req.seller_type}</strong>
                </div>
              </div>
              <div className="no-print mt-4 flex items-center justify-between border-t border-[#E8E1D7] pt-3 text-xs">
                <Link to="/history" className="font-medium text-[#77766D] hover:text-[#292923]">
                  Open History Log
                </Link>
                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-1 font-semibold text-[#B96743] hover:text-[#A25635]"
                >
                  Explore Market Analytics <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
