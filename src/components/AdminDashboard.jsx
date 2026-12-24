'use client';
import React, { useMemo } from 'react';
import { 
  Users, 
  GraduationCap, 
  CheckCircle2, 
  AlertTriangle, 
  UserPlus, 
  FileText, 
  Layers, 
  Sparkles,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

export default function AdminDashboard({ 
  teachers, 
  students, 
  batches, 
  attendanceHistory,
  onNavigate,
  onResetData
}) {
  // Aggregate stats
  const totalStudents = students.length;
  const totalTeachers = teachers.length;

  // Calculate overall college attendance percentage
  let totalMarks = 0;
  let attendedMarks = 0;
  attendanceHistory.forEach(session => {
    if (session.records) {
      Object.values(session.records).forEach(status => {
        totalMarks++;
        if (status === 'P' || status === 'L') attendedMarks++;
      });
    }
  });
  const collegeRate = totalMarks > 0 ? `${Math.round((attendedMarks / totalMarks) * 100)}%` : '—';

  // Defaulters calculation (< 75%)
  const defaultersCount = useMemo(() => {
    let count = 0;
    students.forEach(student => {
      let attended = 0;
      let total = 0;
      attendanceHistory.forEach(session => {
        if (session.records && session.records[student.id]) {
          total++;
          if (session.records[student.id] === 'P' || session.records[student.id] === 'L') {
            attended++;
          }
        }
      });
      if (total > 0 && (attended / total) < 0.75) {
        count++;
      }
    });
    return count;
  }, [students, attendanceHistory]);

  return (
    <div className="space-y-6">

      {/* Hero Welcome Banner */}
      <div className="glass-panel rounded-2xl border border-purple-500/30 relative overflow-hidden">
        <div className="h-1 raisoni-ribbon w-full"></div>
        <div className="p-6 relative">
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-purple-600/15 via-fuchsia-600/10 to-transparent pointer-events-none"></div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>GHRISTU • Administrative Overview</span>
              </div>
              <h1 className="text-2xl font-black text-white">
                University Attendance Command Center
              </h1>
              <p className="text-xs text-purple-200/70 mt-1 max-w-xl">
                G H Raisoni International Skill Tech University, Pune — Centralized monitoring across <span className="text-amber-400 font-semibold">{batches.length} Active Batches</span>, faculty assignments, and attendance compliance.
              </p>
            </div>

            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => onNavigate('teacher-management')}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 text-white font-bold text-xs shadow-glow-purple hover:brightness-110 transition-all active:scale-95"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Faculty</span>
              </button>
              <button
                onClick={onResetData}
                className="p-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-purple-200/70 hover:text-amber-400 border border-purple-500/30 transition-colors"
                title="Reset Sample Data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Total Students */}
        <div className="glass-panel glass-panel-hover p-5 rounded-2xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-purple-200/70">Total Enrolled</p>
            <p className="text-2xl font-black text-white mt-1">{totalStudents}</p>
            <p className="text-[11px] text-amber-400 mt-1">Across {batches.length} Active Batches</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow-glow-gold">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Total Teachers */}
        <div className="glass-panel glass-panel-hover p-5 rounded-2xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-purple-200/70">Faculty Members</p>
            <p className="text-2xl font-black text-white mt-1">{totalTeachers}</p>
            <p className="text-[11px] text-fuchsia-300 mt-1">Active Professors</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-950/80 border border-fuchsia-500/50 flex items-center justify-center text-fuchsia-300 shadow-glow-purple">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Overall Attendance */}
        <div className="glass-panel glass-panel-hover p-5 rounded-2xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-purple-200/70">University Attendance</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{collegeRate}</p>
            <p className="text-[11px] text-emerald-400/90 mt-1">
              {totalMarks > 0 ? 'Compliance Target Met' : 'No sessions logged yet'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-700 flex items-center justify-center text-emerald-400 shadow-glow-emerald">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Low Attendance Alerts */}
        <div 
          onClick={() => onNavigate('defaulters')}
          className="glass-panel p-5 rounded-2xl border border-rose-900/50 hover:border-rose-500/50 cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <p className="text-xs font-medium text-rose-300">Defaulters (&lt; 75%)</p>
            <p className="text-2xl font-black text-rose-400 mt-1">{defaultersCount}</p>
            <p className="text-[11px] text-rose-400/80 mt-1 group-hover:underline flex items-center gap-1">
              <span>View List</span>
              <ArrowUpRight className="w-3 h-3" />
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-800 flex items-center justify-center text-rose-400 shadow-glow-rose">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Two Column Section: Batch Distribution & Recent Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Cols: Batches FA1 to FA7 Attendance Performance */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-purple-500/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>Division Attendance ({batches.length > 1 ? `${batches[0]} – ${batches[batches.length - 1]}` : batches[0] || 'Batches'})</span>
              </h2>
              <p className="text-xs text-purple-200/60 mt-0.5">Average attendance performance comparison by batch.</p>
            </div>
            <button
              onClick={() => onNavigate('batch-overview')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {batches.map((batchCode) => {
              const bStudents = students.filter(s => s.batch === batchCode);
              const bSessions = attendanceHistory.filter(s => s.batch === batchCode);

              let t = 0;
              let p = 0;
              bSessions.forEach(session => {
                if (session.records) {
                  Object.values(session.records).forEach(status => {
                    t++;
                    if (status === 'P' || status === 'L') p++;
                  });
                }
              });
              const rate = t > 0 ? Math.round((p / t) * 100) : null;

              return (
                <div key={batchCode} className="p-3 rounded-xl bg-dark-950/60 border border-purple-500/20">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-amber-300 px-2 py-0.5 rounded bg-dark-850 border border-purple-500/30">
                        {batchCode}
                      </span>
                      <span className="text-purple-100 font-medium">Batch {batchCode}</span>
                      <span className="text-purple-300/50 text-[11px]">({bStudents.length} Students)</span>
                    </div>
                    <span className={`font-mono font-bold ${
                      rate === null ? 'text-purple-300/50' : rate >= 75 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {rate === null ? 'No sessions' : `${rate}%`}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-dark-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        rate === null
                          ? 'bg-purple-500/20'
                          : rate >= 80
                          ? 'bg-gradient-to-r from-purple-500 via-fuchsia-500 to-amber-400 shadow-glow-purple'
                          : rate >= 75
                          ? 'bg-emerald-500'
                          : 'bg-rose-500 shadow-glow-rose'
                      }`}
                      style={{ width: `${rate === null ? 0 : rate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Recent Attendance Submissions */}
        <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Clock className="w-4 h-4 text-fuchsia-400" />
                <span>Recent Submissions</span>
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 border border-fuchsia-500/40 text-fuchsia-200 font-semibold">
                Live
              </span>
            </div>

            <div className="space-y-3">
              {attendanceHistory.slice(0, 5).map((session) => {
                const total = session.records ? Object.keys(session.records).length : 0;
                const present = session.records ? Object.values(session.records).filter(s => s === 'P' || s === 'L').length : 0;
                const pct = total > 0 ? Math.round((present / total) * 100) : 0;

                return (
                  <div key={session.id} className="p-3 rounded-xl bg-dark-950/60 border border-purple-500/20 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white truncate max-w-[140px]">
                        {session.subject.split('(')[0]}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-fuchsia-200 border border-purple-600/50">
                        Batch {session.batch}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-purple-200/70 mt-1">
                      <span>{session.teacherName}</span>
                      <span className="text-amber-400 font-mono font-bold">{pct}% ({present}/{total})</span>
                    </div>
                    <div className="text-[10px] text-purple-300/50 mt-1 font-mono">
                      {session.date} • {session.slot?.split('(')[0] || 'Lecture'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Action Footer */}
          <div className="mt-4 pt-4 border-t border-purple-500/20">
            <button
              onClick={() => onNavigate('attendance-reports')}
              className="w-full py-2.5 rounded-xl bg-dark-850 hover:bg-dark-800 text-xs font-semibold text-amber-300 border border-purple-500/30 hover:border-amber-400/50 transition-colors flex items-center justify-center space-x-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Generate University Register</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
