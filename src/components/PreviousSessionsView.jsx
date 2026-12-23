'use client';
import React, { useState } from 'react';
import { 
  History, 
  Calendar, 
  Clock, 
  BookOpen, 
  Layers, 
  CheckCircle, 
  XCircle, 
  Search,
  Filter
} from 'lucide-react';

export default function PreviousSessionsView({ 
  attendanceHistory, 
  students, 
  currentRole, 
  currentTeacher 
}) {
  const [search, setSearch] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('ALL');

  // Filter sessions if teacher
  const filteredSessions = attendanceHistory.filter(session => {
    if (currentRole === 'teacher' && currentTeacher) {
      if (session.teacherId && session.teacherId !== currentTeacher.id && !currentTeacher.batches.includes(session.batch)) {
        return false;
      }
    }
    if (selectedBatch !== 'ALL' && session.batch !== selectedBatch) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchSubject = session.subject.toLowerCase().includes(q);
      const matchTeacher = session.teacherName?.toLowerCase().includes(q);
      const matchBatch = session.batch.toLowerCase().includes(q);
      if (!matchSubject && !matchTeacher && !matchBatch) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <History className="w-6 h-6 text-amber-400" />
            <span>Attendance Log & History</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse through previous lecture sessions, roll call verification, and attendance totals.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="text"
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSessions.length === 0 ? (
          <div className="col-span-2 glass-panel p-12 text-center rounded-2xl border border-purple-500/20">
            <History className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">No previous sessions found</p>
            <p className="text-xs text-slate-500 mt-1">Mark attendance to see entries logged here.</p>
          </div>
        ) : (
          filteredSessions.map((session) => {
            const records = session.records || {};
            const total = Object.keys(records).length;
            const present = Object.values(records).filter(s => s === 'P' || s === 'L').length;
            const absent = total - present;
            const pct = total > 0 ? Math.round((present / total) * 100) : 0;

            return (
              <div 
                key={session.id}
                className="glass-panel p-5 rounded-2xl border border-purple-500/20 hover:border-purple-500/30 transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-purple-950 border border-purple-600/60 text-fuchsia-200 font-bold">
                      Batch {session.batch}
                    </span>
                    <h3 className="font-bold text-white text-sm mt-1.5">{session.subject}</h3>
                    <p className="text-xs text-slate-400 flex items-center space-x-1.5 mt-0.5">
                      <span>Faculty: {session.teacherName}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      pct >= 75 
                        ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' 
                        : 'bg-rose-950/80 text-rose-400 border border-rose-800'
                    }`}>
                      {pct}% Present
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-dark-900/80 border border-purple-500/20 text-xs text-slate-300">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      <span>{session.date}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{session.slot}</span>
                    </span>
                  </div>
                  {session.topic && (
                    <p className="text-[11px] text-slate-400 italic mt-1 border-t border-purple-500/20 pt-1">
                      Topic: {session.topic}
                    </p>
                  )}
                </div>

                {/* Mini student pills */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center space-x-3 text-[11px]">
                    <span className="text-emerald-400 font-bold">{present} Present</span>
                    <span className="text-rose-400 font-bold">{absent} Absent</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Total: {total}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
