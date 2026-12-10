import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  History,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import {
  deleteHistoryItem,
  fetchHistory,
  formatDateTime,
  formatINR,
  formatLakhs,
} from '../services/api';

export function HistoryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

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
      `${item.year} ${item.brand} ${item.model} ${item.fuel} ${item.transmission}`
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

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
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
            All past valuations stored locally in SQLite. Click any record to inspect its full
            depreciation and factor breakdown.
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
            placeholder="Filter by brand, model, year, or fuel..."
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
                  <th className="px-6 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5">Specs &amp; Usage</th>
                  <th className="px-4 py-3.5">Predicted Price</th>
                  <th className="px-4 py-3.5">80% Conformal Range</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">
                        {item.year} {item.brand} {item.model}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.owner} · {item.seller_type}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      <div>
                        {item.fuel} · {item.transmission}
                      </div>
                      <div className="text-slate-400">
                        {Number(item.km_driven).toLocaleString('en-IN')} km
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
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {formatINR(item.ci_low)} – {formatINR(item.ci_high)}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatDateTime(item.created_at)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
