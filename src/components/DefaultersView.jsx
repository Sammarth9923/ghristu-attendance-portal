'use client';
import React, { useMemo, useState } from 'react';
import { 
  AlertTriangle, 
  Send, 
  Filter, 
  Layers, 
  Download, 
  PhoneCall, 
  Mail,
  ShieldAlert
} from 'lucide-react';

export default function DefaultersView({ students, attendanceHistory, batches }) {
  const [selectedBatch, setSelectedBatch] = useState('ALL');
  const [alertSent, setAlertSent] = useState({});

  // Compute defaulters (< 75%)
  const defaulterList = useMemo(() => {
    const list = [];
    students.forEach(student => {
      let attended = 0;
      let total = 0;

      attendanceHistory.forEach(session => {
        if (session.records && session.records[student.id] !== undefined) {
          total++;
          const st = session.records[student.id];
          if (st === 'P' || st === 'L') attended++;
        }
      });

      const percentage = total > 0 ? Math.round((attended / total) * 100) : 100;

      if (total > 0 && percentage < 75) {
        list.push({
          ...student,
          total,
          attended,
          shortfall: Math.max(0, Math.ceil((0.75 * total) - attended)),
          percentage
        });
      }
    });

    return list.sort((a, b) => a.percentage - b.percentage);
  }, [students, attendanceHistory]);

  const filteredList = useMemo(() => {
    if (selectedBatch === 'ALL') return defaulterList;
    return defaulterList.filter(s => s.batch === selectedBatch);
  }, [defaulterList, selectedBatch]);

  const handleSendNotice = (studentId) => {
    setAlertSent(prev => ({ ...prev, [studentId]: true }));
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-rose-900/60 bg-rose-950/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
              <span>Attendance Defaulters (&lt; 75% Requirement)</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Students identified below are failing to meet the university minimum 75% attendance criterion and are at risk of exam debarment.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3 py-1.5 rounded-xl bg-rose-950 border border-rose-800 text-rose-300 font-bold text-xs flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>{defaulterList.length} Students At Risk</span>
            </span>
          </div>
        </div>
      </div>

      {/* Batch filter tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedBatch('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            selectedBatch === 'ALL'
              ? 'bg-rose-600 text-white shadow-glow-rose font-bold'
              : 'bg-dark-850 hover:bg-dark-800 text-slate-400 border border-purple-500/20'
          }`}
        >
          All Batches ({defaulterList.length})
        </button>

        {batches.map(b => {
          const count = defaulterList.filter(s => s.batch === b).length;
          return (
            <button
              key={b}
              onClick={() => setSelectedBatch(b)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                selectedBatch === b
                  ? 'bg-rose-600 text-white shadow-glow-rose font-bold'
                  : 'bg-dark-850 hover:bg-dark-800 text-slate-400 border border-purple-500/20'
              }`}
            >
              <span>Batch {b}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-dark-900 text-slate-300">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Defaulter Table */}
      <div className="glass-panel rounded-2xl border border-purple-500/20 overflow-hidden">
        {filteredList.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 border border-emerald-800 flex items-center justify-center mx-auto mb-3 text-emerald-400">
              ✓
            </div>
            <p className="text-sm font-semibold text-white">No attendance defaulters in this batch!</p>
            <p className="text-xs text-slate-400 mt-1">All enrolled students have maintained 75% or above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-dark-900/80 border-b border-purple-500/20 text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">ISTU No</th>
                  <th className="py-3 px-4">Batch</th>
                  <th className="py-3 px-4 text-center">Current %</th>
                  <th className="py-3 px-4 text-center">Attended / Total</th>
                  <th className="py-3 px-4 text-center">Lectures Needed</th>
                  <th className="py-3 px-4 text-right">Intervention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/15">
                {filteredList.map((s) => {
                  const sent = alertSent[s.id];

                  return (
                    <tr key={s.id} className="hover:bg-dark-850/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold">
                        <span className="px-2 py-0.5 rounded bg-purple-950/90 border border-fuchsia-500/40 text-fuchsia-200">
                          {s.rollNo || '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-200">{s.name}</div>
                        <div className="text-[11px] text-slate-500">{s.email || 'student@ghristu.edu.in'}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-amber-300">
                        {s.collegeId}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-600/60 text-fuchsia-200 font-bold text-[11px]">
                          {s.batch}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-rose-950 border border-rose-800 text-rose-300 font-bold text-xs shadow-glow-rose/40">
                          {s.percentage}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-300">
                        {s.attended} / {s.total}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-amber-400 font-bold">
                        +{s.shortfall} to reach 75%
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleSendNotice(s.id)}
                          disabled={sent}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all inline-flex items-center space-x-1.5 ${
                            sent
                              ? 'bg-emerald-950 border border-emerald-800 text-emerald-300'
                              : 'bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300'
                          }`}
                        >
                          <Send className="w-3 h-3" />
                          <span>{sent ? 'Notice Sent' : 'Send Warning'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
