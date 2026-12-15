import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ArrowRight, Database, Loader2 } from 'lucide-react';
import { fetchAnalytics, fetchModels, formatINR, formatLakhs } from '../services/api';

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#E8E1D7',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#292923',
};

function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_2px_12px_rgba(41,41,35,0.03)] ${className}`}
    >
      <div className="mb-4">
        <h2 className="font-serif text-xl font-semibold text-[#292923]">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-[#77766D]">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [modelsData, setModelsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchAnalytics(), fetchModels().catch(() => null)])
      .then(([analyticsRes, modelsRes]) => {
        if (!active) return;
        setData(analyticsRes);
        setModelsData(modelsRes);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load analytics');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F1E9] text-[#77766D]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#B96743]" />
        Loading CarDekho market research...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <AlertCircle className="h-5 w-5" />
          <span>{error || 'No analytics available.'}</span>
        </div>
      </div>
    );
  }

  const summary = data.dataset_summary || {};
  const cleaning = summary.cleaning_stats || {};

  const brandData = (data.brand_avg_price || []).map((b) => ({
    ...b,
    avgLakhs: Number((b.avg_price / 100000).toFixed(2)),
    medianLakhs: Number((b.median_price / 100000).toFixed(2)),
  }));
  const ageData = (data.age_vs_price || []).map((a) => ({
    ...a,
    avgLakhs: Number((a.avg_price / 100000).toFixed(2)),
    medianLakhs: Number((a.median_price / 100000).toFixed(2)),
  }));
  const kmData = (data.km_vs_price || []).map((k) => ({
    ...k,
    avgLakhs: Number((k.avg_price / 100000).toFixed(2)),
    medianLakhs: Number((k.median_price / 100000).toFixed(2)),
  }));
  const ownerData = (data.owner_vs_price || []).map((o) => ({
    ...o,
    avgLakhs: Number((o.avg_price / 100000).toFixed(2)),
    medianLakhs: Number((o.median_price / 100000).toFixed(2)),
  }));
  const fuelData = (data.fuel_vs_price || []).map((f) => ({
    ...f,
    avgLakhs: Number((f.avg_price / 100000).toFixed(2)),
  }));
  const transData = (data.transmission_vs_price || []).map((t) => ({
    ...t,
    avgLakhs: Number((t.avg_price / 100000).toFixed(2)),
    medianLakhs: Number((t.median_price / 100000).toFixed(2)),
  }));
  const featureImportance = (data.feature_importance || []).slice(0, 10);
  const topModel = modelsData?.models?.[0];

  return (
    <div className="bg-[#F5F1E9] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
              INDIAN AUTOMOTIVE MARKET RESEARCH
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
              Used-Car Resale Market Analytics
            </h1>
            <p className="mt-1.5 text-sm text-[#77766D]">
              Computed directly from {summary.total_clean_records?.toLocaleString('en-IN')} cleaned
              CarDekho transactions across {summary.unique_brands} brands and{' '}
              {summary.unique_models} models ({summary.year_min}–{summary.year_max}).
            </p>
          </div>
          <Link
            to="/models"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B96743] hover:text-[#A25635]"
          >
            <span>Inspect ML Benchmarks</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Cleaned Market Records',
              value: summary.total_clean_records?.toLocaleString('en-IN'),
              sub: `${cleaning.duplicates_removed || 0} duplicates & ${cleaning.outliers_removed || 0} outliers removed`,
            },
            {
              label: 'Median Resale Price',
              value: formatINR(summary.median_selling_price),
              sub: formatLakhs(summary.median_selling_price),
            },
            {
              label: 'Mean Resale Price',
              value: formatINR(summary.mean_selling_price),
              sub: formatLakhs(summary.mean_selling_price),
            },
            {
              label: 'Catalog & Production Model',
              value: `${summary.unique_brands} Brands · ${summary.unique_models} Models`,
              sub: topModel
                ? `${topModel.name} (Test R² ${topModel.r2.toFixed(4)})`
                : 'Trained on CarDekho v3',
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#E8E1D7] bg-white p-5 shadow-[0_2px_10px_rgba(41,41,35,0.03)]"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766D]">
                {kpi.label}
              </div>
              <div className="mt-1.5 font-serif text-2xl font-semibold text-[#292923]">
                {kpi.value}
              </div>
              <div className="mt-1 text-xs text-[#77766D]">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 1. Average Resale Prices by Brand */}
          <ChartCard
            title="Average Resale Price by Brand (Top 15 Volume)"
            subtitle="Mean selling price in ₹ Lakhs for highest-volume manufacturers"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={brandData} layout="vertical" margin={{ left: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `₹${v}L`}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="brand"
                    width={78}
                    tick={{ fontSize: 11, fill: '#292923' }}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(v, _, props) => [
                      `₹${v} Lakh (${props.payload.count} cars)`,
                      'Avg. Resale Price',
                    ]}
                  />
                  <Bar dataKey="avgLakhs" fill="#B96743" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 2. Price Bracket Distribution */}
          <ChartCard
            title="Market Listing Distribution by Price Bracket"
            subtitle="Volume of used-car listings across Indian Rupee valuation bands"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.price_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#77766D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#77766D' }} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(v) => [v.toLocaleString('en-IN'), 'Cars Listed']}
                  />
                  <Bar dataKey="count" fill="#8C7A68" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 3. Vehicle Age vs Resale Price */}
          <ChartCard
            title="Vehicle Age vs Resale Price"
            subtitle="Mean vs median valuation (₹ Lakhs) by age at transaction time"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ageData}>
                  <defs>
                    <linearGradient id="editorialAgeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B96743" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#B96743" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis
                    dataKey="car_age"
                    tickFormatter={(v) => `${v}y`}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#77766D' }} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={(v) => `Vehicle Age: ${v} years`}
                    formatter={(v, name) => [`₹${v} Lakh`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="avgLakhs"
                    name="Mean Price"
                    stroke="#B96743"
                    strokeWidth={2}
                    fill="url(#editorialAgeGrad)"
                  />
                  <Line
                    type="monotone"
                    dataKey="medianLakhs"
                    name="Median Price"
                    stroke="#292923"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 4. Kilometres vs Resale Price */}
          <ChartCard
            title="Kilometres Driven vs Resale Price"
            subtitle="Mean and median resale price decay across odometer usage bands"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={kmData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#77766D' }} />
                  <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#77766D' }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, name) => [`₹${v} Lakh`, name]} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="avgLakhs" name="Mean Price" fill="#D9CBB9" radius={[5, 5, 0, 0]} />
                  <Line
                    type="monotone"
                    dataKey="medianLakhs"
                    name="Median Price"
                    stroke="#B96743"
                    strokeWidth={2.5}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 5. Ownership vs Resale Price */}
          <ChartCard
            title="Ownership History vs Resale Price"
            subtitle="Market valuation across First (0) through Fourth & Above (3) owner categories"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ownerData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis dataKey="owner" tick={{ fontSize: 11, fill: '#292923' }} />
                  <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#77766D' }} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(v, name, props) => [
                      `₹${v} Lakh (${props.payload.count.toLocaleString('en-IN')} cars)`,
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="avgLakhs" name="Mean Price" fill="#B96743" radius={[5, 5, 0, 0]} />
                  <Bar
                    dataKey="medianLakhs"
                    name="Median Price"
                    fill="#292923"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 6. Fuel Type & Transmission Comparison */}
          <ChartCard
            title="Fuel Type & Transmission Comparisons"
            subtitle="Resale price positioning across Petrol, Diesel, CNG, LPG & gearbox architectures"
          >
            <div className="mb-4 grid grid-cols-2 gap-3">
              {transData.map((t) => (
                <div
                  key={t.transmission}
                  className="rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/55 p-3"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766D]">
                    {t.transmission} ({t.count.toLocaleString('en-IN')} cars)
                  </div>
                  <div className="mt-1 font-serif text-lg font-semibold text-[#292923]">
                    {formatINR(t.avg_price)}
                  </div>
                  <div className="text-[11px] text-[#B96743]">
                    Median: {formatINR(t.median_price)}
                  </div>
                </div>
              ))}
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fuelData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis dataKey="fuel" tick={{ fontSize: 12, fill: '#292923' }} />
                  <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#77766D' }} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(v, _, props) => [
                      `₹${v} Lakh (${props.payload.count.toLocaleString('en-IN')} listings)`,
                      'Average Price',
                    ]}
                  />
                  <Bar dataKey="avgLakhs" radius={[5, 5, 0, 0]}>
                    {fuelData.map((entry, idx) => (
                      <Cell
                        key={entry.fuel}
                        fill={['#B96743', '#292923', '#8C7A68', '#D9CBB9'][idx % 4]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* 7. TreeSHAP Importance & ML Evaluation Metrics */}
          <ChartCard
            title="Learned Feature Importance (Grouped Test-Set TreeSHAP)"
            subtitle="Data-driven contribution of each feature family learned during training"
            className="lg:col-span-2"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureImportance} layout="vertical" margin={{ left: 75 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="feature"
                    width={165}
                    tick={{ fontSize: 12, fill: '#292923' }}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(v) => [`${v}%`, 'TreeSHAP Contribution']}
                  />
                  <Bar dataKey="importance_pct" fill="#B96743" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {modelsData?.models?.length > 0 && (
              <div className="mt-6 border-t border-[#E8E1D7] pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-[#292923]">
                    ML Model Evaluation Summary
                  </h3>
                  <Link
                    to="/models"
                    className="text-xs font-semibold text-[#B96743] hover:text-[#A25635]"
                  >
                    Full Diagnostics →
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {modelsData.models.map((m) => (
                    <div
                      key={m.name}
                      className={`rounded-lg border p-3 text-xs ${
                        m.name === modelsData.best_model
                          ? 'border-[#B96743] bg-[#F6EAE4]/55'
                          : 'border-[#E8E1D7] bg-[#F5F1E9]/45'
                      }`}
                    >
                      <div className="font-semibold text-[#292923] truncate">{m.name}</div>
                      <div className="mt-1 text-[#B96743] font-semibold">
                        R² {m.r2.toFixed(4)}
                      </div>
                      <div className="text-[11px] text-[#77766D]">MAE {formatINR(m.mae)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ChartCard>
        </div>

        {/* Preprocessing Audit Strip */}
        <div className="mt-8 rounded-xl border border-[#E8E1D7] bg-[#EEE8DE]/75 p-5 text-xs text-[#77766D]">
          <div className="flex flex-wrap items-center gap-3">
            <Database className="h-4 w-4 text-[#B96743]" />
            <span className="font-semibold text-[#292923]">Data Preprocessing Audit:</span>
            <span>Raw rows: {cleaning.raw_rows?.toLocaleString('en-IN')}</span>
            <span>·</span>
            <span>Duplicates removed: {cleaning.duplicates_removed?.toLocaleString('en-IN')}</span>
            <span>·</span>
            <span>
              Test-drive / outliers removed:{' '}
              {(cleaning.test_drive_removed || 0) + (cleaning.outliers_removed || 0)}
            </span>
            <span>·</span>
            <span>
              Imputations: {cleaning.missing_mileage_imputed} mileage,{' '}
              {cleaning.missing_engine_imputed} engine, {cleaning.missing_power_imputed} max power
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
