'use client';
import React from 'react';
import {
  ShieldCheck,
  UserCheck,
  LogOut,
  Crown,
  Calendar
} from 'lucide-react';
import GhristuLogo from './GhristuLogo';

export default function Navbar({
  currentRole,
  currentAdmin,
  currentTeacher,
  batches = ['FA1', 'FA2', 'FA3', 'FA4', 'FA5', 'FA6', 'FA7'],
  onLogout
}) {
  const batchLabel =
    batches.length > 1 ? `Batches ${batches[0]} – ${batches[batches.length - 1]}` : `Batch ${batches[0] || ''}`;
  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date());

  const isSupreme = currentRole === 'admin' && currentAdmin?.role === 'supreme_admin';

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-purple-500/20 no-print">
      {/* Top Signature Raisoni Ribbon */}
      <div className="h-1 raisoni-ribbon w-full"></div>

      <div className="px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
        {/* Brand / Official GHRISTU Logo */}
        <div className="flex items-center space-x-3 min-w-0">
          <GhristuLogo size={46} variant="full" className="shrink-0" />
          <div className="hidden sm:block min-w-0 pl-2 border-l border-purple-500/30">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-950/90 border border-[#C49A6C]/50 text-amber-200 uppercase tracking-wider shrink-0">
                ATTENDANCE PORTAL
              </span>
            </div>
            <p className="text-[11px] text-purple-200/70 truncate mt-0.5">
              <span>{batchLabel} ({batches.length})</span>
              <span className="text-amber-400/90 font-semibold"> • A Vision Beyond</span>
            </p>
          </div>
        </div>

        {/* Center / Status */}
        <div className="hidden xl:flex items-center space-x-5 text-sm text-purple-200/70 shrink-0">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-dark-950/70 border border-purple-500/20">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span className="text-purple-100 text-xs font-medium">{todayFormatted}</span>
          </div>

          <div className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-700/40">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs text-emerald-300 font-medium">SQL Live</span>
          </div>
        </div>

        {/* Right Active User & Logout */}
        <div className="flex items-center space-x-2.5 shrink-0">
          {/* Active User Pill */}
          <div className={`flex items-center space-x-2.5 px-3 py-1.5 rounded-xl border ${
            currentRole === 'admin'
              ? isSupreme
                ? 'bg-amber-950/35 border-amber-500/50 text-amber-100'
                : 'bg-purple-950/60 border-fuchsia-500/40 text-purple-100'
              : 'bg-amber-950/30 border-amber-500/40 text-amber-100'
          }`}>
            <div className={`p-1.5 rounded-lg ${
              currentRole === 'admin'
                ? isSupreme
                  ? 'bg-amber-500/25'
                  : 'bg-fuchsia-500/25'
                : 'bg-amber-500/20'
            }`}>
              {currentRole === 'admin' ? (
                isSupreme ? (
                  <Crown className="w-4 h-4 text-amber-400" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-fuchsia-300" />
                )
              ) : (
                <UserCheck className="w-4 h-4 text-amber-400" />
              )}
            </div>

            <div className="text-left text-xs leading-tight hidden sm:block">
              <p className="font-semibold text-white flex items-center gap-1">
                <span>
                  {currentRole === 'admin'
                    ? currentAdmin?.name || currentAdmin?.username || 'Administrator'
                    : currentTeacher?.name}
                </span>
                {isSupreme && <span className="text-[10px] text-amber-400 font-bold">👑</span>}
              </p>
              <p className="text-[11px] text-purple-200/70 font-mono">
                {currentRole === 'admin'
                  ? isSupreme
                    ? `Supreme Admin (${currentAdmin?.username || 'Admin'})`
                    : 'Administrator'
                  : `User: ${currentTeacher?.username || 'teacher'}`}
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-700/70 text-rose-200 text-xs font-semibold transition-all active:scale-95"
            title="Log out and return to Login Screen"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
