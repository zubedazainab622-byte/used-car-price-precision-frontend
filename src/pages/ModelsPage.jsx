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
import { Award, Cpu, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { fetchModels, formatINR } from '../services/api';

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
      <div className="flex min-h-[60vh] items-center justify-center text-slate-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-sky-400" />
        Loading model evaluation metrics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex items-center gap-2 rounded-2xl bg-rose-50 p-6 text-rose-700">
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
          <Cpu className="h-3.5 w-3.5" />
          Model Benchmarking &amp; Diagnostics
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          Model Performance &amp; Validation
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Evaluated on {data.test_samples?.toLocaleString('en-IN')} held-out test records after
          80/20 stratified split and 5-fold cross-validation on{' '}
          {data.train_samples?.toLocaleString('en-IN')} training records.
        </p>
      </div>

      {/* Best Model Banner */}
      <div className="mb-8 rounded-3xl border border-sky-500/30 bg-gradient-to-r from-[#0f1c36] via-[#0b1324] to-[#081020] p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <Award className="h-3.5 w-3.5" />
              Selected Production Model
            </div>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              {data.best_model}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Log-target (`log1p`) pipeline with hierarchical vehicle spec imputation and
              cross-fitted target encoding.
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
                className="rounded-2xl border border-slate-700/70 bg-slate-900/80 px-4 py-3 text-center"
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {m.label}
                </div>
                <div className="mt-1 text-lg font-bold text-sky-300">{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Model Comparison Table */}
      <div className="mb-8 overflow-hidden rounded-2xl bg-white text-slate-900 shadow-xl shadow-black/25">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">Regression Algorithm Leaderboard</h3>
          <p className="text-xs text-slate-500">
            Selected via composite validation score across 5-Fold CV RMSE/MAE/R² and Test RMSE/MAE
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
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
            <tbody className="divide-y divide-slate-100">
              {models.map((m) => {
                const isBest = m.name === data.best_model;
                return (
                  <tr
                    key={m.name}
                    className={isBest ? 'bg-sky-50/60 font-medium' : 'hover:bg-slate-50/70'}
                  >
                    <td className="px-6 py-4 font-semibold text-slate-900">{m.name}</td>
                    <td className="px-4 py-4 font-bold text-sky-700">{m.r2.toFixed(4)}</td>
                    <td className="px-4 py-4 text-slate-700">
                      {m.cv_r2_mean.toFixed(4)}{' '}
                      <span className="text-xs text-slate-400">(±{m.cv_r2_std.toFixed(3)})</span>
                    </td>
                    <td className="px-4 py-4 text-slate-800">
                      {m.cv_rmse_mean ? formatINR(m.cv_rmse_mean) : '—'}
                    </td>
                    <td className="px-4 py-4 text-slate-800">{formatINR(m.mae)}</td>
                    <td className="px-4 py-4 text-slate-800">{formatINR(m.rmse)}</td>
                    <td className="px-4 py-4 font-semibold text-slate-700">
                      {m.selection_score ? m.selection_score.toFixed(3) : '—'}
                    </td>
                    <td className="px-4 py-4">
                      {isBest ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Best Model
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Evaluated</span>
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
        <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
          <h3 className="text-base font-bold text-slate-900">Test R² Score by Model</h3>
          <p className="mb-4 text-xs text-slate-500">Higher R² indicates stronger variance explained</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={models} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0.7, 1.0]} tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={135}
                  tick={{ fontSize: 11, fill: '#1e293b' }}
                />
                <Tooltip formatter={(v) => [v.toFixed(4), 'Test R²']} />
                <Bar dataKey="r2" radius={[0, 6, 6, 0]}>
                  {models.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.name === data.best_model ? '#0284c7' : '#94a3b8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RMSE Comparison */}
        <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
          <h3 className="text-base font-bold text-slate-900">Test RMSE &amp; MAE Comparison (₹)</h3>
          <p className="mb-4 text-xs text-slate-500">Lower error bars indicate tighter price predictions</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={models}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} interval={0} angle={-12} textAnchor="end" height={55} />
                <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip formatter={(v) => [formatINR(v)]} />
                <Legend />
                <Bar dataKey="rmse" name="RMSE" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="mae" name="MAE" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actual vs Predicted */}
        <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
          <h3 className="text-base font-bold text-slate-900">
            Actual vs Predicted Price ({data.best_model})
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Held-out test sample points (₹ Lakhs) vs ideal y = x line
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="actualLakhs"
                  name="Actual"
                  unit="L"
                  domain={[0, maxAxis]}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  type="number"
                  dataKey="predictedLakhs"
                  name="Predicted"
                  unit="L"
                  domain={[0, maxAxis]}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(v, name) => [`₹${v} Lakh`, name]}
                />
                <Scatter name="Test Vehicles" data={scatterPoints} fill="#0ea5e9" fillOpacity={0.65} />
                <Scatter
                  name="Ideal Fit (y = x)"
                  data={diagonalLine}
                  line={{ stroke: '#f97316', strokeWidth: 2, strokeDasharray: '5 5' }}
                  fill="none"
                  legendType="line"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Residual Error Distribution */}
        <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25">
          <h3 className="text-base font-bold text-slate-900">
            Residual Percentage Error Distribution
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Distribution of (Actual − Predicted) / Actual across held-out test vehicles
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.residual_distribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="midpoint"
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  labelFormatter={(v) => `Error Bin Midpoint: ${v}%`}
                  formatter={(v) => [v, 'Test Vehicles']}
                />
                <ReferenceLine x={0} stroke="#f97316" strokeDasharray="4 4" />
                <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
