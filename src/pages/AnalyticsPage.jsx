import React, { useEffect, useState } from 'react';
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
import { BarChart3, Database, Loader2, AlertCircle } from 'lucide-react';
import { fetchAnalytics, formatINR, formatLakhs } from '../services/api';

function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div className={`rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25 ${className}`}>
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchAnalytics()
      .then((res) => {
        if (active) setData(res);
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
      <div className="flex min-h-[60vh] items-center justify-center text-slate-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-sky-400" />
        Loading CarDekho market analytics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex items-center gap-2 rounded-2xl bg-rose-50 p-6 text-rose-700">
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
            <BarChart3 className="h-3.5 w-3.5" />
            Real Dataset Insights
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            Used Car Market Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Computed directly from {summary.total_clean_records?.toLocaleString('en-IN')} cleaned
            listings across {summary.unique_brands} brands and {summary.unique_models} models (
            {summary.year_min}–{summary.year_max}).
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Cleaned Listings',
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
            label: 'Catalog Coverage',
            value: `${summary.unique_brands} Brands`,
            sub: `${summary.unique_models} distinct vehicle models`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-white p-5 text-slate-900 shadow-xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {kpi.label}
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900">{kpi.value}</div>
            <div className="mt-1 text-xs text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Price Distribution */}
        <ChartCard
          title="Resale Price Distribution"
          subtitle="Number of listings across Indian Rupee (Lakh) brackets"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.price_distribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip formatter={(v) => [v.toLocaleString('en-IN'), 'Cars Listed']} />
                <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 2. Average Resale Price by Brand */}
        <ChartCard
          title="Average Resale Price by Brand (Top 15 Volume)"
          subtitle="Mean selling price in ₹ Lakhs for highest-volume brands"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandData} layout="vertical" margin={{ left: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `₹${v}L`}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  type="category"
                  dataKey="brand"
                  width={75}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(v, name, props) => [
                    `₹${v} Lakh (${props.payload.count} cars)`,
                    'Avg. Resale Price',
                  ]}
                />
                <Bar dataKey="avgLakhs" fill="#0284c7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 3. Impact of Car Age on Price */}
        <ChartCard
          title="Impact of Car Age on Resale Price"
          subtitle="Average vs median price (₹ Lakhs) by vehicle age"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ageData}>
                <defs>
                  <linearGradient id="ageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="car_age"
                  tickFormatter={(v) => `${v}y`}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  labelFormatter={(v) => `Car Age: ${v} years`}
                  formatter={(v, name) => [`₹${v} Lakh`, name === 'avgLakhs' ? 'Mean Price' : 'Median Price']}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="avgLakhs"
                  name="Mean Price"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  fill="url(#ageGrad)"
                />
                <Line
                  type="monotone"
                  dataKey="medianLakhs"
                  name="Median Price"
                  stroke="#0f172a"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 4. Impact of Kilometers Driven on Price */}
        <ChartCard
          title="Impact of Kilometers Driven on Price"
          subtitle="Average and median resale prices across odometer tiers"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={kmData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  formatter={(v, name) => [`₹${v} Lakh`, name]}
                />
                <Legend />
                <Bar dataKey="avgLakhs" name="Mean Price" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="medianLakhs"
                  name="Median Price"
                  stroke="#0f172a"
                  strokeWidth={2.5}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 5. Fuel Type vs Resale Price */}
        <ChartCard
          title="Fuel Type vs Average Resale Price"
          subtitle="Price comparison across Petrol, Diesel, CNG, and LPG segments"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="fuel" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  formatter={(v, _, props) => [
                    `₹${v} Lakh (${props.payload.count.toLocaleString('en-IN')} listings)`,
                    'Average Price',
                  ]}
                />
                <Bar dataKey="avgLakhs" radius={[8, 8, 0, 0]}>
                  {fuelData.map((entry, idx) => (
                    <Cell
                      key={entry.fuel}
                      fill={['#0284c7', '#0ea5e9', '#38bdf8', '#64748b'][idx % 4]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 6. Manual vs Automatic Transmission Comparison */}
        <ChartCard
          title="Manual vs Automatic Transmission Comparison"
          subtitle="Mean & median resale valuation by transmission architecture"
        >
          <div className="mb-4 grid grid-cols-2 gap-3">
            {transData.map((t) => (
              <div
                key={t.transmission}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="text-xs font-semibold uppercase text-slate-500">
                  {t.transmission} ({t.count.toLocaleString('en-IN')} cars)
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {formatINR(t.avg_price)}
                </div>
                <div className="text-xs text-sky-700">
                  Median: {formatINR(t.median_price)}
                </div>
              </div>
            ))}
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={transData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="transmission" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis tickFormatter={(v) => `₹${v}L`} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip formatter={(v) => [`₹${v} Lakh`]} />
                <Legend />
                <Bar dataKey="avgLakhs" name="Mean Price" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="medianLakhs" name="Median Price" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 7. Grouped TreeSHAP Feature Importance */}
        <ChartCard
          title="ML Model Feature Importance (Grouped Test-Set TreeSHAP)"
          subtitle="Non-overlapping contribution of each input feature group learned by the selected model"
          className="lg:col-span-2"
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureImportance} layout="vertical" margin={{ left: 70 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={150}
                  tick={{ fontSize: 12, fill: '#1e293b' }}
                />
                <Tooltip formatter={(v) => [`${v}%`, 'Relative Importance']} />
                <Bar dataKey="importance_pct" fill="#0ea5e9" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Data Preprocessing Transparency Bar */}
      <div className="mt-8 rounded-2xl border border-slate-800 bg-[#0b1221] p-5 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-3">
          <Database className="h-4 w-4 text-sky-400" />
          <span className="font-semibold text-white">Data Preprocessing Audit:</span>
          <span>Raw rows: {cleaning.raw_rows?.toLocaleString('en-IN')}</span>
          <span>·</span>
          <span>Exact duplicates removed: {cleaning.duplicates_removed?.toLocaleString('en-IN')}</span>
          <span>·</span>
          <span>Test-drive / outliers removed: {(cleaning.test_drive_removed || 0) + (cleaning.outliers_removed || 0)}</span>
          <span>·</span>
          <span>
            Hierarchical spec imputations: {cleaning.missing_mileage_imputed} mileage,{' '}
            {cleaning.missing_engine_imputed} engine, {cleaning.missing_power_imputed} max power
          </span>
        </div>
      </div>
    </div>
  );
}
