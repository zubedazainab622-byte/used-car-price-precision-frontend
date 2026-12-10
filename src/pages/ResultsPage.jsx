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
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CarFront,
  CheckCircle2,
  Fuel,
  Gauge,
  History,
  Info,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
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
  const specs = prediction.specs_used || {};
  const retentionCurve = (dep.segment_curve || []).map((pt) => ({
    age: `${pt.car_age} yr`,
    retention: pt.retention_pct,
    priceLakhs: Number((pt.median_price / 100000).toFixed(2)),
  }));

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

      {/* Hero Price Valuation Card */}
      <div className="relative overflow-hidden rounded-3xl border border-sky-500/30 bg-gradient-to-br from-[#0f1c36] via-[#0b1324] to-[#070b14] p-7 shadow-2xl sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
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
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-300">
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
                {req.owner} · {req.seller_type}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-300">
              {prediction.explanation}
            </p>
          </div>

          {/* Price Box */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Estimated Fair Resale Price
              </div>
              <div className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                {formatINR(prediction.predicted_price)}
              </div>
              <div className="mt-1 text-sm font-semibold text-sky-600">
                {formatLakhs(prediction.predicted_price)}
              </div>

              <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50/70 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-sky-600" />
                    {ci.coverage_pct || 80}% Confidence Range
                  </span>
                  <span className="text-[11px] font-normal text-slate-500">Conformal CI</span>
                </div>
                <div className="mt-1.5 text-base font-bold text-slate-900">
                  {formatINR(ci.low)} – {formatINR(ci.high)}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Calibrated from 5-fold cross-validation residuals
                </div>
              </div>

              {prediction.market_model_median_price && (
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>Dataset median for {req.model} (all years):</span>
                  <span className="font-semibold text-slate-800">
                    {formatINR(prediction.market_model_median_price)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Depreciation & Factors Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Price Factors Breakdown */}
        <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Key Factors Influencing This Price
              </h2>
              <p className="text-xs text-slate-500">
                Counterfactual sensitivity deltas computed directly by the trained ML model
              </p>
            </div>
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
                      <div className="text-sm font-bold text-slate-900">{f.factor}</div>
                      <div className="text-xs font-medium text-sky-700">{f.value}</div>
                    </div>
                    {f.impact_inr !== 0 && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isPos
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : isNeg
                            ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isPos ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {f.impact_inr > 0 ? '+' : ''}
                        {formatINR(f.impact_inr)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{f.detail}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Depreciation Summary & Curve */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
            <h2 className="text-lg font-bold text-slate-900">Depreciation Insights</h2>
            <p className="text-xs text-slate-500">
              Model-estimated value retention &amp; 1-year holding forecast
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
                <div className="text-[11px] font-semibold uppercase text-slate-500">
                  Est. Total Depreciation
                </div>
                <div className="mt-1 text-xl font-bold text-slate-900">
                  {dep.total_depreciation_pct ?? 0}%
                </div>
                <div className="text-[11px] text-slate-500">
                  ~{dep.annual_depreciation_pct ?? 0}% / year
                </div>
              </div>

              <div className="rounded-xl bg-sky-50/80 p-3.5 ring-1 ring-sky-200">
                <div className="text-[11px] font-semibold uppercase text-sky-700">
                  Next-Year Forecast
                </div>
                <div className="mt-1 text-xl font-bold text-slate-900">
                  {formatINR(dep.projected_next_year_price)}
                </div>
                <div className="text-[11px] text-amber-700">
                  Est. -{formatINR(dep.projected_one_year_drop)} (+1 yr, +12k km)
                </div>
              </div>
            </div>

            {retentionCurve.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold text-slate-700">
                  {prediction.brand_category} Segment Value Retention Curve
                </div>
                <div className="h-52 w-full">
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

          {/* Technical Specs Used */}
          <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-xl shadow-black/25">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
              Specs Processed by Pipeline
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-600">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Engine: <strong className="text-slate-900">{specs.engine_cc} CC</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Power: <strong className="text-slate-900">{specs.max_power_bhp} bhp</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Mileage: <strong className="text-slate-900">{specs.mileage_kmpl} kmpl</strong>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                Seats: <strong className="text-slate-900">{specs.seats}</strong>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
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
