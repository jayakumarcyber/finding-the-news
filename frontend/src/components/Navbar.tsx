import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Menu, X, Clock, User, LogOut, LogIn, UserPlus } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors font-mono ${
      isActive
        ? 'text-cyan-400 border-b-2 border-cyan-400 py-1'
        : 'text-slate-300 hover:text-cyan-400 py-1'
    }`;

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-slate-800/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-linear-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)] group-hover:border-cyan-400 transition-colors">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-wider text-transparent bg-clip-text bg-linear-to-r from-white via-slate-100 to-cyan-400 text-lg">
                  FINDING THE NEWS
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-widest bg-cyan-950/80 text-cyan-400 border border-cyan-500/30 rounded">
                  Phase 11
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                AI-Powered Real-Time News Verification System
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links & Status */}
          <div className="hidden md:flex items-center gap-8">
            <nav className="flex items-center gap-6">
              <NavLink to="/" className={navLinkClass} end>
                Home
              </NavLink>
              <NavLink to="/verify" className={navLinkClass}>
                Verify
              </NavLink>
              {isAuthenticated && (
                <NavLink to="/history" className={navLinkClass}>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" /> History
                  </span>
                </NavLink>
              )}
              <NavLink to="/privacy" className={navLinkClass}>
                Privacy
              </NavLink>
              <NavLink to="/how-it-works" className={navLinkClass}>
                How It Works
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
            </nav>

            <div className="flex items-center gap-3">
              <StatusBadge />

              {/* Authentication Controls */}
              {isAuthenticated && user ? (
                <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 font-bold">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{user.display_name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                    title="Log Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                  <Link
                    to="/login"
                    className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5 text-cyan-400" /> Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/80 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-cyan-400" /> Register
                  </Link>
                </div>
              )}

            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-3">
            <StatusBadge />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-fadeIn">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-mono font-semibold text-slate-200 hover:bg-slate-900 hover:text-cyan-400"
            end
          >
            Home
          </NavLink>
          <NavLink
            to="/verify"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-mono font-semibold text-slate-200 hover:bg-slate-900 hover:text-cyan-400"
          >
            Verify Claim
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to="/history"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-mono font-semibold text-slate-200 hover:bg-slate-900 hover:text-cyan-400 flex items-center gap-2"
            >
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Verification History</span>
            </NavLink>
          )}
          <NavLink
            to="/privacy"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-mono font-semibold text-slate-200 hover:bg-slate-900 hover:text-cyan-400"
          >
            Privacy Controls
          </NavLink>
          <NavLink
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-mono font-semibold text-slate-200 hover:bg-slate-900 hover:text-cyan-400"
          >
            How It Works
          </NavLink>

          {isAuthenticated ? (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-mono text-cyan-300 font-bold px-3 py-1">
                Signed in as: {user?.display_name}
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-rose-300 hover:bg-rose-950/40 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4 text-rose-400" /> Log Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-xs font-mono text-cyan-400 hover:bg-slate-900"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-xs font-mono text-cyan-300 hover:bg-slate-900"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
