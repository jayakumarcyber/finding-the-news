import React from 'react';
import { SourceCategory } from '../types/verification';
import { Filter, ArrowUpDown } from 'lucide-react';

interface SourceFilterBarProps {
  selectedCategory: SourceCategory;
  onSelectCategory: (category: SourceCategory) => void;
  sortBy: 'relevance' | 'publisher';
  onSelectSort: (sort: 'relevance' | 'publisher') => void;
  counts: Record<string, number>;
}

export const SourceFilterBar: React.FC<SourceFilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSelectSort,
  counts,
}) => {
  const categories: { id: SourceCategory; label: string }[] = [
    { id: 'ALL', label: 'All' },
    { id: 'OFFICIAL', label: 'Official' },
    { id: 'MAJOR_NEWS', label: 'Major News' },
    { id: 'FACT_CHECK', label: 'Fact Check' },
    { id: 'SPECIALIZED', label: 'Specialized' },
    { id: 'SECONDARY', label: 'Secondary' },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 mb-6">
      
      {/* Category Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-mono text-slate-500 mr-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-cyan-400" /> Filter:
        </span>
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = counts[cat.id] || 0;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white hover:border-slate-700'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isSelected ? 'bg-cyan-900 text-cyan-200' : 'bg-slate-800 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sort Control */}
      <div className="flex items-center gap-2 self-start sm:self-auto">
        <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
          <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" /> Sort:
        </span>
        <select
          value={sortBy}
          onChange={(e) => onSelectSort(e.target.value as 'relevance' | 'publisher')}
          className="bg-slate-900 text-slate-200 text-xs font-mono px-3 py-1.5 rounded-xl border border-slate-800 outline-none focus:border-cyan-500/40 cursor-pointer"
        >
          <option value="relevance">Highest Relevance</option>
          <option value="publisher">Publisher Name</option>
        </select>
      </div>

    </div>
  );
};
