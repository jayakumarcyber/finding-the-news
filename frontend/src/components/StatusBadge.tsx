import React, { useEffect, useState } from 'react';
import { checkBackendHealth } from '../services/api';
import { ApiStatusState } from '../types/api';
import { Activity, RefreshCw } from 'lucide-react';

export const StatusBadge: React.FC = () => {
  const [status, setStatus] = useState<ApiStatusState>({
    isConnected: false,
    health: null,
    error: null,
    latencyMs: null,
  });
  const [isChecking, setIsChecking] = useState<boolean>(false);

  const fetchHealth = async () => {
    setIsChecking(true);
    const result = await checkBackendHealth();
    if (result.data) {
      setStatus({
        isConnected: true,
        health: result.data,
        error: null,
        latencyMs: result.latencyMs,
      });
    } else {
      setStatus({
        isConnected: false,
        health: null,
        error: result.error,
        latencyMs: result.latencyMs,
      });
    }
    setIsChecking(false);
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      onClick={fetchHealth}
      title="Click to re-check API connection"
      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full text-xs font-mono border backdrop-blur-md cursor-pointer transition-all duration-300 ${
        status.isConnected
          ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300 hover:border-cyan-400/50'
          : 'bg-rose-950/40 border-rose-500/30 text-rose-300 hover:border-rose-400/50'
      }`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
            status.isConnected ? 'bg-cyan-400' : 'bg-rose-400'
          }`}
        ></span>
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            status.isConnected ? 'bg-cyan-500' : 'bg-rose-500'
          }`}
        ></span>
      </span>

      <Activity className="w-3.5 h-3.5 opacity-80" />

      <span>
        {status.isConnected ? (
          <>
            API Connected <span className="text-slate-400">v{status.health?.version}</span>
            {status.latencyMs !== null && (
              <span className="text-cyan-400/80 ml-1.5">({status.latencyMs}ms)</span>
            )}
          </>
        ) : (
          <>API Offline — <span className="text-slate-400">Disconnected</span></>
        )}
      </span>

      <RefreshCw
        className={`w-3 h-3 text-slate-400 ml-0.5 ${isChecking ? 'animate-spin' : ''}`}
      />
    </div>
  );
};
