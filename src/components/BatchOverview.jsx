'use client';
import React from 'react';
import { 
  Layers, 
  Users, 
  UserCheck, 
  AlertTriangle, 
  ArrowRight,
  TrendingUp,
  GraduationCap
} from 'lucide-react';

export default function BatchOverview({ 
  batches, 
  students, 
  teachers, 
  attendanceHistory,
  onSelectBatch 
}) {
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20">
        <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
          <span>Batch Ecosystem (Batches FA1 to FA7)</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-950 border border-amber-500/40 text-amber-400">
            All 7 Divisions Active
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time enrollment, assigned faculty mentors, and attendance analytics across every engineering batch.
        </p>
      </div>

      {/* Batches 7-Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {batches.map((batchCode, idx) => {
          const batchStudents = students.filter(s => s.batch === batchCode);
          const batchTeachers = teachers.filter(t => t.batches && t.batches.includes(batchCode));
          const batchSessions = attendanceHistory.filter(a => a.batch === batchCode);

          // Calculate average attendance for this batch
          let totalMarks = 0;
          let attendedMarks = 0;
          batchSessions.forEach(session => {
            if (session.records) {
              Object.values(session.records).forEach(status => {
                totalMarks++;
                if (status === 'P' || status === 'L') attendedMarks++;
              });
            }
          });
          const avgRate = totalMarks > 0 ? Math.round((attendedMarks / totalMarks) * 100) : null;

          return (
            <div 
              key={batchCode}
              className="glass-panel p-5 rounded-2xl border border-purple-500/20 hover:border-amber-400/40 transition-all hover:-translate-y-1 group relative overflow-hidden"
            >
              {/* Top Accent Gradient */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-400"></div>

              {/* Batch Title & Badge */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 rounded-xl bg-dark-850 border border-purple-500/30 flex items-center justify-center font-mono font-extrabold text-base text-amber-400 group-hover:bg-amber-950 group-hover:border-amber-500/60 transition-colors">
                    {batchCode}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-sm">Batch {batchCode}</h3>
                    <p className="text-[10px] text-slate-400">Division #{idx + 1}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${
                    avgRate === null
                      ? 'bg-dark-900 text-purple-200/70 border border-purple-500/30'
                      : avgRate >= 75 
                      ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' 
                      : 'bg-rose-950/80 text-rose-400 border border-rose-800'
                  }`}>
                    {avgRate === null ? 'No data' : `${avgRate}% Avg`}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-xl bg-dark-900/80 border border-purple-500/20 text-xs">
                <div>
                  <p className="text-[10px] text-slate-500">Students</p>
                  <p className="font-bold text-white text-sm mt-0.5 flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5 text-amber-400" />
                    <span>{batchStudents.length}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Faculty Assigned</p>
                  <p className="font-bold text-white text-sm mt-0.5 flex items-center space-x-1">
                    <UserCheck className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>{batchTeachers.length}</span>
                  </p>
                </div>
              </div>

              {/* Assigned Teachers Tags */}
              <div className="mb-4">
                <p className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">Teachers</p>
                <div className="flex flex-wrap gap-1">
                  {batchTeachers.length > 0 ? (
                    batchTeachers.map(t => (
                      <span key={t.id} className="text-[10px] px-2 py-0.5 rounded bg-dark-850 border border-purple-500/20 text-slate-300">
                        {t.name.split(' ')[0]} {t.name.split(' ')[1] || ''}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-500 italic">No faculty assigned</span>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectBatch(batchCode)}
                className="w-full py-2 px-3 rounded-xl bg-dark-800 hover:bg-dark-750 text-amber-300 text-xs font-semibold border border-purple-500/30 hover:border-amber-400/50 flex items-center justify-center space-x-1.5 transition-all active:scale-95"
              >
                <span>View {batchCode} Attendance</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
}
