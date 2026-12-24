'use client';
import React from 'react';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  ClipboardCheck,
  BarChart3,
  AlertTriangle,
  Layers,
  History,
  Shield,
  GraduationCap,
  Database
} from 'lucide-react';

export default function Sidebar({ currentRole, activeTab, onSelectTab, currentTeacher, batches = ['FA1', 'FA2', 'FA3', 'FA4', 'FA5', 'FA6', 'FA7'] }) {
  const batchRangeLabel =
    batches.length > 1 ? `${batches[0]} – ${batches[batches.length - 1]}` : batches[0] || 'None';

  const adminMenuItems = [
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { id: 'teacher-management', label: 'Faculty Management', icon: UserPlus, badge: 'Add' },
    { id: 'student-directory', label: 'Student Directory', icon: Users },
    { id: 'batch-overview', label: `Batches (${batches.length})`, icon: Layers, badge: 'Add' },
    { id: 'attendance-reports', label: 'University Reports', icon: BarChart3 },
    { id: 'defaulters', label: 'Attendance Defaulters', icon: AlertTriangle, alertBadge: '< 75%' },
    { id: 'sql-console', label: 'SQL Database Engine', icon: Database, badge: 'SQL' },
  ];

  const teacherMenuItems = [
    { id: 'mark-attendance', label: 'Take Attendance', icon: ClipboardCheck, highlight: true },
    { id: 'my-students', label: 'Add & Manage Students', icon: Users, badge: 'Add' },
    { id: 'attendance-reports', label: 'Attendance Reports', icon: BarChart3 },
    { id: 'history', label: 'Previous Sessions', icon: History },
  ];

  const menuItems = currentRole === 'admin' ? adminMenuItems : teacherMenuItems;

  return (
    <aside className="w-full md:w-64 glass-panel border-b md:border-b-0 md:border-r border-purple-500/20 md:min-h-[calc(100vh-70px)] p-4 flex flex-col justify-between">
      <div>
        {/* Role Header Banner */}
        <div className="mb-5 p-3 rounded-xl bg-gradient-to-br from-purple-950/80 to-dark-950/90 border border-purple-500/30">
          <div className="flex items-center space-x-2 mb-1">
            {currentRole === 'admin' ? (
              <Shield className="w-4 h-4 text-fuchsia-400" />
            ) : (
              <GraduationCap className="w-4 h-4 text-amber-400" />
            )}
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-100">
              {currentRole === 'admin' ? 'Admin Control Panel' : 'Faculty Portal'}
            </span>
          </div>
          <p className="text-[10px] text-amber-300/80 font-medium">
            GHRISTU • Academic Year 2026-27
          </p>

          {currentRole === 'teacher' && currentTeacher && (
            <div className="text-[11px] text-purple-200/70 space-y-1 mt-2 pt-2 border-t border-purple-500/20">
              <p className="font-semibold text-white truncate">{currentTeacher.name}</p>
              <p className="text-amber-400/90 text-[10px]">
                {currentTeacher.subjects?.length || 1} Subject(s) • {currentTeacher.batches?.join(', ') || 'FA1'}
              </p>
            </div>
          )}
        </div>

        {/* Navigation list */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-700/60 via-fuchsia-700/30 to-amber-500/15 text-white border border-amber-400/40 shadow-glow-purple'
                    : 'text-purple-200/70 hover:text-white hover:bg-dark-800/70 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-purple-300/60'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-amber-500/20 border border-amber-400/50 text-amber-300'
                      : 'bg-purple-950/90 border border-purple-600/50 text-purple-200'
                  }`}>
                    {item.badge}
                  </span>
                )}

                {item.alertBadge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-950/80 border border-rose-700/80 text-rose-300 font-bold whitespace-nowrap shrink-0">
                    {item.alertBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Batches Quick Reference footer */}
      <div className="pt-4 mt-4 border-t border-purple-500/20 hidden md:block">
        <div className="p-3 rounded-xl bg-dark-950/80 border border-purple-500/20">
          <p className="text-[11px] font-semibold text-purple-100 mb-2 flex items-center justify-between gap-2">
            <span>Skill Tech Batches</span>
            <span className="text-amber-400 font-mono text-[10px] truncate">{batchRangeLabel}</span>
          </p>
          <div className="flex flex-wrap gap-1">
            {batches.map((b) => (
              <span
                key={b}
                className="text-center px-2 py-1 rounded bg-dark-850 border border-purple-500/25 text-[10px] font-mono text-purple-200"
              >
                {b}
              </span>
            ))}
          </div>
          <p className="text-[9px] text-purple-300/50 text-center mt-2.5 tracking-widest uppercase">
            “A Vision Beyond”
          </p>
        </div>
      </div>
    </aside>
  );
}
