import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  History,
  Loader2,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  compareOwners,
  deleteHistoryItem,
  fetchHistory,
  formatDateTime,
  formatINR,
  formatLakhs,
} from '../services/api';

const OWNER_CODES = {
  'First Owner': 0,
  'Second Owner': 1,
  'Third Owner': 2,
  'Fourth & Above Owner': 3,
};

function resolveOwnerCode(item) {
  if (item.owner_code !== undefined && item.owner_code !== null) {
    return Number(item.owner_code);
  }
  return OWNER_CODES[item.owner] ?? 0;
}

export function HistoryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [comparisons, setComparisons] = useState({});
  const [comparingId, setComparingId] = useState(null);

  const loadHistory = () => {
    setLoading(true);
    fetchHistory(200)
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message || 'Failed to fetch prediction history'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.year} ${item.brand} ${item.model} ${item.fuel} ${item.transmission} ${item.owner}`
        .toLowerCase()
        .includes(q)
    );
  }, [items, query]);

  const handleOpenDetails = (item) => {
    if (!item.details?.result) return;
    const payload = {
      id: item.id,
      request: item.details.request,
      ...item.details.result,
    };
    sessionStorage.setItem('latestPrediction', JSON.stringify(payload));
    navigate('/results', { state: { prediction: payload } });
  };

  const handleToggleCompare = async (item) => {
    if (expandedId === item.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(item.id);
    if (comparisons[item.id]) return;

    setComparingId(item.id);
    try {
      const reqPayload = item.details?.request || {
        brand: item.brand,
        model: item.model,
        year: Number(item.year),
        km_driven: Number(item.km_driven),
        fuel: item.fuel,
        transmission: item.transmission,
        owner: item.owner,
        seller_type: item.seller_type,
        mileage_kmpl: item.mileage_kmpl ?? undefined,
        engine_cc: item.engine_cc ?? undefined,
        max_power_bhp: item.max_power_bhp ?? undefined,
        seats: item.seats ?? undefined,
      };
      const res = await compareOwners(reqPayload);
      setComparisons((prev) => ({
        ...prev,
        [item.id]: res.ownership_insights || null,
      }));
    } catch (err) {
      const storedOi = item.details?.result?.ownership_insights;
      if (storedOi) {
        setComparisons((prev) => ({ ...prev, [item.id]: storedOi }));
      } else {
        setError(err.message || 'Failed to compare ownership scenarios');
      }
    } finally {
      setComparingId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      setError(err.message || 'Failed to delete record');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
            <History className="h-3.5 w-3.5" />
            SQLite Persistence Log
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Stored vehicle valuations with ownership encoding (0–3), depreciation impact, and
            one-click ownership scenario comparison.
          </p>
        </div>

        <Link
          to="/predict"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-500"
        >
          <Calculator className="h-4 w-4" />
          New Prediction
        </Link>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by brand, model, year, fuel, or owner..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center text-slate-300">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-sky-400" />
          Loading prediction history...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center text-slate-900 shadow-xl">
          <History className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-bold">No Predictions Recorded Yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Run a car valuation in the predictor to store and compare predictions here.
          </p>
          <Link
            to="/predict"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Predict Your Car&apos;s Price
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-xl shadow-black/25">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Vehicle &amp; Variant</th>
                  <th className="px-4 py-3.5">Usage &amp; Ownership</th>
                  <th className="px-4 py-3.5">Predicted Price</th>
                  <th className="px-4 py-3.5">Estimated Price Range</th>
                  <th className="px-4 py-3.5">Ownership Impact</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const ownerCode = resolveOwnerCode(item);
                  const oi = item.details?.result?.ownership_insights;
                  const dedInr = Number(
                    item.owner_deduction_inr ?? oi?.deduction_from_first_inr ?? 0
                  );
                  const dedPct = Number(
                    item.owner_deduction_pct ?? oi?.deduction_from_first_pct ?? 0
                  );
                  const isExpanded = expandedId === item.id;
                  const cmp = comparisons[item.id];
                  const isLegacy = ownerCode > 0 && dedInr <= 0 && !oi;

                  return (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-slate-50/80">
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900">
                            {item.year} {item.brand} {item.model}
                          </div>
                          <div className="text-xs text-slate-500">
                            {item.fuel} · {item.transmission} · {item.seller_type}
                          </div>
                          {(item.engine_cc || item.mileage_kmpl) && (
                            <div className="text-[11px] text-slate-400">
                              {item.engine_cc ? `${Math.round(item.engine_cc)} CC` : ''}
                              {item.engine_cc && item.mileage_kmpl ? ' · ' : ''}
                              {item.mileage_kmpl ? `${item.mileage_kmpl} kmpl` : ''}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-700">
                          <div className="font-semibold text-slate-900">
                            {Number(item.km_driven).toLocaleString('en-IN')} km
                          </div>
                          <div className="mt-1 inline-flex items-center gap-1.5">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                              {item.owner}
                            </span>
                            <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-700">
                              Code {ownerCode}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-bold text-slate-900">
                            {formatINR(item.predicted_price)}
                          </div>
                          <div className="text-xs font-medium text-sky-600">
                            {formatLakhs(item.predicted_price)}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-600 whitespace-nowrap">
                          {formatINR(item.ci_low)} – {formatINR(item.ci_high)}
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap">
                          {ownerCode === 0 ? (
                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                              Baseline (0%)
                            </span>
                          ) : isLegacy ? (
                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                              Legacy model record
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                              -{formatINR(dedInr)} (-{dedPct}%) vs 1st
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(item.created_at)}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCompare(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                            >
                              <Users className="h-3.5 w-3.5 text-sky-600" />
                              Compare Owners
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                            {item.details?.result && (
                              <button
                                type="button"
                                onClick={() => handleOpenDetails(item)}
                                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                              >
                                View
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              aria-label="Delete prediction"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-50/90">
                          <td colSpan={7} className="px-6 py-4">
                            <div className="rounded-xl border border-sky-200/80 bg-white p-4 shadow-sm">
                              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                                    Live Ownership Scenario Comparison — {item.year} {item.brand}{' '}
                                    {item.model} ({Number(item.km_driven).toLocaleString('en-IN')}{' '}
                                    km · {item.fuel} · {item.transmission})
                                  </div>
                                  <p className="text-[11px] text-slate-500">
                                    Generated by the monotonic ML pipeline holding all non-owner
                                    vehicle attributes constant.
                                  </p>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  Strict Order: First &gt; Second &gt; Third &gt; Fourth
                                </span>
                              </div>

                              {comparingId === item.id ? (
                                <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
                                  <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                                  Computing counterfactual ownership valuations...
                                </div>
                              ) : cmp?.comparison_table ? (
                                <div className="overflow-x-auto rounded-lg border border-slate-200">
                                  <table className="min-w-full divide-y divide-slate-200 text-xs">
                                    <thead className="bg-slate-100 text-[11px] font-semibold uppercase text-slate-600">
                                      <tr>
                                        <th className="px-3.5 py-2">Ownership Category</th>
                                        <th className="px-3.5 py-2">Encoding</th>
                                        <th className="px-3.5 py-2 text-right">Predicted Price</th>
                                        <th className="px-3.5 py-2 text-right">
                                          Diff vs First Owner
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {cmp.comparison_table.map((row) => (
                                        <tr
                                          key={row.owner}
                                          className={
                                            row.owner === item.owner
                                              ? 'bg-sky-50/80 font-semibold text-slate-900'
                                              : 'text-slate-700'
                                          }
                                        >
                                          <td className="px-3.5 py-2">
                                            {row.owner}
                                            {row.owner === item.owner && (
                                              <span className="ml-2 rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                                Saved Record
                                              </span>
                                            )}
                                          </td>
                                          <td className="px-3.5 py-2 font-mono text-[11px] text-slate-500">
                                            {row.owner_code ?? OWNER_CODES[row.owner] ?? 0}
                                          </td>
                                          <td className="px-3.5 py-2 text-right font-semibold text-slate-900">
                                            {formatINR(row.predicted_price)}
                                          </td>
                                          <td className="px-3.5 py-2 text-right">
                                            {row.difference_from_first_inr === 0 ? (
                                              <span className="text-emerald-700">
                                                Baseline (₹0 / 0%)
                                              </span>
                                            ) : (
                                              <span className="text-amber-800">
                                                -{formatINR(Math.abs(row.difference_from_first_inr))}{' '}
                                                ({row.difference_from_first_pct}%)
                                              </span>
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <div className="text-xs text-slate-500">
                                  Unable to load comparison table for this record.
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
