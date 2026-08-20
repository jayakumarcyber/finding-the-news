import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HistoryItem } from '../types/verification';
import { fetchHistory, deleteHistoryItem } from '../services/api';
import { HistoryCard } from '../components/HistoryCard';
import {
  Clock,
  Search,
  Filter,
  Trash2,
  AlertTriangle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();

  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVerdict, setSelectedVerdict] = useState<string>('ALL');
  const [selectedInputType, setSelectedInputType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [page, setPage] = useState<number>(1);
  const limit = 12;

  // Delete Modal State
  const [itemToDelete, setItemToDelete] = useState<HistoryItem | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const loadHistoryData = async () => {
    setLoading(true);
    setError(null);
    const offset = (page - 1) * limit;

    const { data, error: err } = await fetchHistory(
      limit,
      offset,
      searchQuery,
      selectedVerdict,
      selectedInputType,
      sortBy
    );

    if (err) {
      setError(err);
      setItems([]);
      setTotal(0);
    } else if (data) {
      setItems(data.items);
      setTotal(data.total);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadHistoryData();
  }, [page, selectedVerdict, selectedInputType, sortBy]);

  // Debouncing search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
      loadHistoryData();
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleOpenResult = (id: string) => {
    navigate(`/history/${id}`);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    const { success, error: delErr } = await deleteHistoryItem(itemToDelete.id);
    if (success) {
      setItemToDelete(null);
      await loadHistoryData();
    } else {
      setError(delErr || 'Failed to delete history item.');
    }
    setDeleting(false);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  const verdictOptions: { label: string; value: string }[] = [
    { label: 'ALL', value: 'ALL' },
    { label: 'REAL', value: 'REAL' },
    { label: 'FAKE', value: 'FAKE' },
    { label: 'MISLEADING', value: 'MISLEADING' },
    { label: 'UNVERIFIED', value: 'UNVERIFIED' },
  ];

  const inputTypeOptions = ['ALL', 'TEXT', 'VOICE', 'IMAGE', 'PDF', 'DOCX', 'PPTX', 'TXT'];

  return (
    <div className="space-y-6 max-w-5xl mx-auto my-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide uppercase font-mono">
              VERIFICATION HISTORY
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Auditable, persistent log of processed news verifications. Total: <span className="text-cyan-300 font-bold">{total}</span> record(s).
          </p>
        </div>

        <button
          onClick={loadHistoryData}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 text-xs font-mono font-bold transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          <span>REFRESH</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search history by claim text..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs font-mono focus:outline-none focus:border-cyan-500/50 transition-all"
          />
        </div>

        {/* Filters Grid */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Verdict Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1 flex items-center gap-1 font-bold">
              <Filter className="w-3 h-3 text-cyan-400" /> Verdict:
            </span>
            {verdictOptions.map((v) => (
              <button
                key={v.value}
                onClick={() => {
                  setSelectedVerdict(v.value);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
                  selectedVerdict === v.value
                    ? 'bg-cyan-950 border-cyan-500/40 text-cyan-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Input Type & Sort Dropdowns */}
          <div className="flex items-center gap-3">
            
            {/* Input Type Selector */}
            <select
              value={selectedInputType}
              onChange={(e) => {
                setSelectedInputType(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 text-xs font-mono focus:outline-none focus:border-cyan-500/50 cursor-pointer"
            >
              {inputTypeOptions.map((type) => (
                <option key={type} value={type}>
                  Input: {type}
                </option>
              ))}
            </select>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 text-xs font-mono focus:outline-none focus:border-cyan-500/50 cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>

          </div>

        </div>

      </div>

      {/* History Items Grid / Skeleton / Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-800 rounded w-1/3"></div>
              <div className="h-6 bg-slate-800 rounded w-3/4"></div>
              <div className="h-4 bg-slate-800 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="glass-panel p-8 rounded-3xl border border-rose-500/40 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-sm font-mono font-bold text-rose-300 uppercase">History Load Error</h3>
          <p className="text-xs text-slate-400 font-mono">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
          <Clock className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-mono font-bold text-slate-300 uppercase">
            {searchQuery || selectedVerdict !== 'ALL' || selectedInputType !== 'ALL'
              ? 'No matching verifications found.'
              : 'Your verification history will appear here.'}
          </h3>
          <p className="text-xs text-slate-400 font-mono">
            {searchQuery || selectedVerdict !== 'ALL' || selectedInputType !== 'ALL'
              ? 'Try adjusting your search keywords or active filters.'
              : 'Submit news claims on the main page to begin building history.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <HistoryCard
              key={item.id}
              item={item}
              onOpen={handleOpenResult}
              onDeleteRequest={(target) => setItemToDelete(target)}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 font-mono text-xs text-slate-400">
          <span>
            Page <strong className="text-cyan-300">{page}</strong> of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 disabled:opacity-40 text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 disabled:opacity-40 text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Dialog */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="glass-panel p-6 rounded-3xl border border-rose-500/40 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <Trash2 className="w-6 h-6" />
              <h3 className="text-base font-mono font-bold uppercase tracking-wider text-white">
                Delete this verification?
              </h3>
            </div>

            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              Are you sure you want to permanently delete history for:
              <strong className="text-white block mt-1">"{itemToDelete.claim}"</strong>
              This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                disabled={deleting}
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono font-bold hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-950 border border-rose-500/50 text-rose-200 text-xs font-mono font-bold hover:bg-rose-900 cursor-pointer flex items-center gap-1.5"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
