import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Award, CheckCircle2, Loader2 } from 'lucide-react';
import { fetchModels, formatINR } from '../services/api';

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#E8E1D7',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#292923',
};

export function ModelsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchModels()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load model metrics');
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
        Loading model validation benchmarks...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <AlertCircle className="h-5 w-5" />
          <span>{error || 'No model metrics available.'}</span>
        </div>
      </div>
    );
  }

  const models = data.models || [];
  const best = models[0] || {};
  const scatterPoints = (data.actual_vs_predicted || []).map((pt) => ({
    actualLakhs: Number((pt.actual / 100000).toFixed(2)),
    predictedLakhs: Number((pt.predicted / 100000).toFixed(2)),
  }));
  const maxAxis = Math.ceil(
    Math.max(...scatterPoints.map((p) => Math.max(p.actualLakhs, p.predictedLakhs)), 30)
  );
  const diagonalLine = [
    { actualLakhs: 0, predictedLakhs: 0 },
    { actualLakhs: maxAxis, predictedLakhs: maxAxis },
  ];

  return (
    <div className="bg-[#F5F1E9] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
            REGRESSION BENCHMARKS &amp; VALIDATION
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
            Model Performance &amp; Validation
          </h1>
          <p className="mt-1.5 text-sm text-[#77766D]">
            All algorithms evaluated on {data.test_samples?.toLocaleString('en-IN')} held-out test
            records after an 80/20 stratified split and 5-fold cross-validation across{' '}
            {data.train_samples?.toLocaleString('en-IN')} training listings.
          </p>
        </div>

        {/* Selected Production Model Showcase */}
        <div className="mb-8 rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_4px_20px_rgba(41,41,35,0.04)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-[#F6EAE4] px-3 py-1 text-xs font-semibold text-[#B96743]">
                <Award className="h-3.5 w-3.5" />
                Selected Production Model
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#292923]">
                {data.best_model}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#77766D]">
                Selected via composite multi-metric validation weighting 5-Fold CV RMSE, CV MAE, CV
                R², and held-out test error. Combines log-price target modeling with native
                monotonic constraints on vehicle age, odometer usage, and previous owner count.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Test R²', value: best.r2?.toFixed(4) },
                { label: '5-Fold CV R²', value: best.cv_r2_mean?.toFixed(4) },
                { label: 'Test MAE', value: formatINR(best.mae) },
                { label: 'Test RMSE', value: formatINR(best.rmse) },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/65 px-4 py-3 text-center"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#77766D]">
                    {m.label}
                  </div>
                  <div className="mt-1 font-serif text-xl font-semibold text-[#292923]">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="mb-8 overflow-hidden rounded-xl border border-[#E8E1D7] bg-white shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
          <div className="border-b border-[#E8E1D7] px-6 py-4">
            <h3 className="font-serif text-xl font-semibold text-[#292923]">
              Algorithm Comparison Leaderboard
            </h3>
            <p className="mt-0.5 text-xs text-[#77766D]">
              Ranked by composite generalization score across 5-Fold CV and unseen held-out test
              data
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EEE8DE]/75 text-xs font-semibold uppercase tracking-wider text-[#77766D]">
                <tr>
                  <th className="px-6 py-3.5">Algorithm</th>
                  <th className="px-4 py-3.5">Test R²</th>
                  <th className="px-4 py-3.5">5-Fold CV R²</th>
                  <th className="px-4 py-3.5">CV RMSE (₹)</th>
                  <th className="px-4 py-3.5">Test MAE (₹)</th>
                  <th className="px-4 py-3.5">Test RMSE (₹)</th>
                  <th className="px-4 py-3.5">Score</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E1D7]">
                {models.map((m) => {
                  const isBest = m.name === data.best_model;
                  return (
                    <tr
                      key={m.name}
                      className={isBest ? 'bg-[#F6EAE4]/50 font-medium' : 'hover:bg-[#F5F1E9]/45'}
                    >
                      <td className="px-6 py-4 font-semibold text-[#292923]">{m.name}</td>
                      <td className="px-4 py-4 font-semibold text-[#B96743]">
                        {m.r2.toFixed(4)}
                      </td>
                      <td className="px-4 py-4 text-[#292923]">
                        {m.cv_r2_mean.toFixed(4)}{' '}
                        <span className="text-xs text-[#77766D]">(±{m.cv_r2_std.toFixed(3)})</span>
                      </td>
                      <td className="px-4 py-4 text-[#292923]">
                        {m.cv_rmse_mean ? formatINR(m.cv_rmse_mean) : '—'}
                      </td>
                      <td className="px-4 py-4 text-[#292923]">{formatINR(m.mae)}</td>
                      <td className="px-4 py-4 text-[#292923]">{formatINR(m.rmse)}</td>
                      <td className="px-4 py-4 font-semibold text-[#292923]">
                        {m.selection_score ? m.selection_score.toFixed(3) : '—'}
                      </td>
                      <td className="px-4 py-4">
                        {isBest ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF5F0] px-2.5 py-1 text-xs font-semibold text-[#2E6F52]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Selected
                          </span>
                        ) : (
                          <span className="text-xs text-[#77766D]">Evaluated</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Diagnostic Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* R2 Score Comparison */}
          <div className="rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
            <h3 className="font-serif text-xl font-semibold text-[#292923]">
              Test R² Score by Model
            </h3>
            <p className="mb-4 text-xs text-[#77766D]">
              Higher R² indicates stronger variance explained on unseen vehicles
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={models} layout="vertical" margin={{ left: 45 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis type="number" domain={[0.7, 1.0]} tick={{ fontSize: 11, fill: '#77766D' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    tick={{ fontSize: 11, fill: '#292923' }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [v.toFixed(4), 'Test R²']} />
                  <Bar dataKey="r2" radius={[0, 5, 5, 0]}>
                    {models.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.name === data.best_model ? '#B96743' : '#D9CBB9'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RMSE & MAE Comparison */}
          <div className="rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
            <h3 className="font-serif text-xl font-semibold text-[#292923]">
              Test RMSE &amp; MAE Comparison (₹)
            </h3>
            <p className="mb-4 text-xs text-[#77766D]">
              Lower error bars indicate tighter resale predictions
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={models}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#77766D' }}
                    interval={0}
                    angle={-12}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [formatINR(v)]} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="rmse" name="RMSE" fill="#B96743" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="mae" name="MAE" fill="#292923" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Actual vs Predicted */}
          <div className="rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
            <h3 className="font-serif text-xl font-semibold text-[#292923]">
              Actual vs Predicted Price ({data.best_model})
            </h3>
            <p className="mb-4 text-xs text-[#77766D]">
              Held-out test sample points (₹ Lakhs) against ideal y = x line
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis
                    type="number"
                    dataKey="actualLakhs"
                    name="Actual"
                    unit="L"
                    domain={[0, maxAxis]}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <YAxis
                    type="number"
                    dataKey="predictedLakhs"
                    name="Predicted"
                    unit="L"
                    domain={[0, maxAxis]}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(v, name) => [`₹${v} Lakh`, name]}
                  />
                  <Scatter
                    name="Test Vehicles"
                    data={scatterPoints}
                    fill="#B96743"
                    fillOpacity={0.6}
                  />
                  <Scatter
                    name="Ideal Fit (y = x)"
                    data={diagonalLine}
                    line={{ stroke: '#292923', strokeWidth: 2, strokeDasharray: '5 5' }}
                    fill="none"
                    legendType="line"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Residual Error Distribution */}
          <div className="rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
            <h3 className="font-serif text-xl font-semibold text-[#292923]">
              Residual Percentage Error Distribution
            </h3>
            <p className="mb-4 text-xs text-[#77766D]">
              Distribution of (Actual − Predicted) / Actual across held-out test vehicles
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.residual_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                  <XAxis
                    dataKey="midpoint"
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#77766D' }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#77766D' }} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={(v) => `Error Bin Midpoint: ${v}%`}
                    formatter={(v) => [v, 'Test Vehicles']}
                  />
                  <ReferenceLine x={0} stroke="#292923" strokeDasharray="4 4" />
                  <Bar dataKey="count" fill="#8C7A68" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
