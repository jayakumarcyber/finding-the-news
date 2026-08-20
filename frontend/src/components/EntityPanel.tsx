import React, { useState } from 'react';
import { Entity } from '../types/verification';
import { Users, Building, MapPin, Smartphone, ShieldCheck } from 'lucide-react';

interface EntityPanelProps {
  entities: Entity[];
  onEntityClick?: (entity: Entity) => void;
}

export const EntityPanel: React.FC<EntityPanelProps> = ({ entities, onEntityClick }) => {
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);

  if (!entities || entities.length === 0) return null;

  const people = entities.filter((e) => e.type === 'PERSON');
  const orgs = entities.filter((e) => ['ORGANIZATION', 'GOVERNMENT_BODY', 'COMPANY'].includes(e.type));
  const locations = entities.filter((e) => ['LOCATION', 'COUNTRY', 'CITY'].includes(e.type));
  const platforms = entities.filter((e) => ['PLATFORM', 'PRODUCT', 'POLICY', 'LAW'].includes(e.type));

  const handleSelect = (entity: Entity) => {
    setSelectedEntityId(entity.id === selectedEntityId ? null : entity.id);
    if (onEntityClick) {
      onEntityClick(entity);
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" /> Extracted Evidence Entities ({entities.length})
        </h4>
        <span className="text-[11px] font-mono text-slate-400">
          Normalized & Grounded
        </span>
      </div>

      {/* Entity Category Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* People */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
            <Users className="w-3.5 h-3.5 text-cyan-400" /> People ({people.length})
          </span>
          <div className="space-y-1.5">
            {people.length === 0 ? (
              <span className="text-[11px] font-mono text-slate-500 italic block">None identified</span>
            ) : (
              people.map((ent) => (
                <button
                  key={ent.id}
                  onClick={() => handleSelect(ent)}
                  className={`w-full text-left p-2 rounded-xl text-xs font-mono transition-colors cursor-pointer border ${
                    selectedEntityId === ent.id
                      ? 'bg-cyan-950/80 border-cyan-500/40 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="font-bold truncate block">{ent.normalized_name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Organizations */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
            <Building className="w-3.5 h-3.5 text-cyan-400" /> Organizations ({orgs.length})
          </span>
          <div className="space-y-1.5">
            {orgs.length === 0 ? (
              <span className="text-[11px] font-mono text-slate-500 italic block">None identified</span>
            ) : (
              orgs.map((ent) => (
                <button
                  key={ent.id}
                  onClick={() => handleSelect(ent)}
                  className={`w-full text-left p-2 rounded-xl text-xs font-mono transition-colors cursor-pointer border ${
                    selectedEntityId === ent.id
                      ? 'bg-cyan-950/80 border-cyan-500/40 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="font-bold truncate block">{ent.normalized_name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Locations */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Locations ({locations.length})
          </span>
          <div className="space-y-1.5">
            {locations.length === 0 ? (
              <span className="text-[11px] font-mono text-slate-500 italic block">None identified</span>
            ) : (
              locations.map((ent) => (
                <button
                  key={ent.id}
                  onClick={() => handleSelect(ent)}
                  className={`w-full text-left p-2 rounded-xl text-xs font-mono transition-colors cursor-pointer border ${
                    selectedEntityId === ent.id
                      ? 'bg-cyan-950/80 border-cyan-500/40 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="font-bold truncate block">{ent.normalized_name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Platforms & Products */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" /> Platforms ({platforms.length})
          </span>
          <div className="space-y-1.5">
            {platforms.length === 0 ? (
              <span className="text-[11px] font-mono text-slate-500 italic block">None identified</span>
            ) : (
              platforms.map((ent) => (
                <button
                  key={ent.id}
                  onClick={() => handleSelect(ent)}
                  className={`w-full text-left p-2 rounded-xl text-xs font-mono transition-colors cursor-pointer border ${
                    selectedEntityId === ent.id
                      ? 'bg-cyan-950/80 border-cyan-500/40 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="font-bold truncate block">{ent.normalized_name}</span>
                </button>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
