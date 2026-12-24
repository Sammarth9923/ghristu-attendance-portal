'use client';
import React, { useState, useMemo } from 'react';
import { 
  Download, 
  Printer, 
  Filter, 
  Layers, 
  BookOpen, 
  Calendar, 
  FileSpreadsheet, 
  AlertCircle, 
  CheckCircle,
  TrendingUp,
  Users
} from 'lucide-react';

import GhristuLogo from './GhristuLogo';

export default function AttendanceReports({ 
  students, 
  teachers, 
  batches, 
  subjects, 
  attendanceHistory,
  currentTeacher,
  currentRole,
  initialBatch
}) {
  const allowedBatches = currentRole === 'teacher' && currentTeacher?.batches?.length 
    ? currentTeacher.batches 
    : batches;

  const allowedSubjects = currentRole === 'teacher' && currentTeacher?.subjects?.length 
    ? currentTeacher.subjects 
    : subjects;

  const [selectedBatch, setSelectedBatch] = useState(
    initialBatch && batches.includes(initialBatch) ? initialBatch : allowedBatches[0] || 'FA1'
  );
  const [selectedSubject, setSelectedSubject] = useState('ALL');

  React.useEffect(() => {
    if (initialBatch && batches.includes(initialBatch)) {
      setSelectedBatch(initialBatch);
    }
  }, [initialBatch, batches]);

  // Filter students by selected batch
  const batchStudents = useMemo(() => {
    return students.filter(s => s.batch === selectedBatch);
  }, [students, selectedBatch]);

  // Relevant attendance sessions
  const relevantSessions = useMemo(() => {
    return attendanceHistory.filter(session => {
      const matchBatch = session.batch === selectedBatch;
      const matchSubject = selectedSubject === 'ALL' || session.subject === selectedSubject;
      return matchBatch && matchSubject;
    });
  }, [attendanceHistory, selectedBatch, selectedSubject]);

  // Aggregate stats per student in this batch
  const reportData = useMemo(() => {
    return batchStudents.map(student => {
      let attended = 0;
      let absent = 0;
      let late = 0;
      let total = 0;

      relevantSessions.forEach(session => {
        if (session.records && session.records[student.id] !== undefined) {
          total++;
          const status = session.records[student.id];
          if (status === 'P') attended++;
          else if (status === 'A') absent++;
          else if (status === 'L') {
            late++;
            attended++; // counts partially or present depending on college policy
          }
        }
      });

      const percentage = total > 0 ? Math.round((attended / total) * 100) : 100;
      return {
        ...student,
        totalClasses: total,
        attended,
        absent,
        late,
        percentage
      };
    });
  }, [batchStudents, relevantSessions]);

  // Overall statistics for this report
  const summaryStats = useMemo(() => {
    if (reportData.length === 0) return { avg: 0, defaulters: 0, top: 0 };
    const totalPct = reportData.reduce((acc, curr) => acc + curr.percentage, 0);
    const avg = Math.round(totalPct / reportData.length);
    const defaulters = reportData.filter(s => s.totalClasses > 0 && s.percentage < 75).length;
    const top = reportData.filter(s => s.percentage >= 90).length;
    return { avg, defaulters, top };
  }, [reportData]);

  // Export to CSV
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += `G H Raisoni International Skill Tech University (GHRISTU) - Attendance Register Report\n`;
    csvContent += `Batch: ${selectedBatch}, Subject: ${selectedSubject}, Total Lectures: ${relevantSessions.length}\n\n`;
    csvContent += `Roll No,Student Name,ISTU No,Batch,Total Lectures,Attended,Absent,Percentage %,Status\n`;

    reportData.forEach((s, idx) => {
      const status = s.percentage >= 75 ? 'ELIGIBLE' : s.percentage >= 65 ? 'WARNING' : 'DEFAULTER';
      csvContent += `"${s.rollNo || String(idx + 1).padStart(2, '0')}","${s.name}","${s.collegeId}","${s.batch}",${s.totalClasses},${s.attended},${s.absent},${s.percentage}%,${status}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Attendance_Report_${selectedBatch}_${selectedSubject.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">

      {/* Header and Print/Export Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Attendance Reports & Register</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-950 border border-amber-500/40 text-amber-400">
              Batch {selectedBatch}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Official attendance analytics, 75% eligibility check, and exportable registers for Batch {selectedBatch}.
          </p>
        </div>

        <div className="flex items-center space-x-3 no-print">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-dark-800 hover:bg-dark-750 border border-purple-500/30 text-xs font-semibold text-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-xs shadow-glow-gold transition-all active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Print Register</span>
          </button>
        </div>
      </div>

      {/* Filter Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
        <div className="glass-panel p-4 rounded-xl border border-purple-500/20">
          <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center space-x-1.5">
            <Layers className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Filter by Batch ({batches.length} Active)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {batches.map(b => (
              <button
                key={b}
                onClick={() => setSelectedBatch(b)}
                className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all border ${
                  selectedBatch === b
                    ? 'bg-purple-600 border-purple-400 text-white shadow-glow-purple'
                    : 'bg-dark-900 border-purple-500/20 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-purple-500/20">
          <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center space-x-1.5">
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Filter by Subject</span>
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Subjects Combined</option>
            {allowedSubjects.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
        <div className="glass-panel p-4 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Batch Average</p>
            <p className="text-2xl font-black text-amber-400 mt-1">{summaryStats.avg}%</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{relevantSessions.length} sessions logged</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Low Attendance Defaulters</p>
            <p className="text-2xl font-black text-rose-400 mt-1">{summaryStats.defaulters}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Below 75% threshold</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">High Performers</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{summaryStats.top}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Above 90% attendance</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Printable GHRISTU University Letterhead (only appears during printing) */}
      <div className="hidden print:block text-black p-5 border-b-2 border-[#5C0F8B] mb-4">
        <div className="flex items-center justify-between gap-4">
          <GhristuLogo size={58} variant="full" printMode={true} />
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#5C0F8B]">
              Raisoni Education • “A Vision Beyond”
            </p>
            <h2 className="text-sm font-bold mt-0.5 text-gray-900">
              OFFICIAL ATTENDANCE REGISTER
            </h2>
            <p className="text-xs font-semibold text-gray-700">
              Batch {selectedBatch} • Subject: {selectedSubject}
            </p>
            <p className="text-[11px] mt-1 text-gray-600">Generated on: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Register Table */}
      <div className="glass-panel rounded-2xl border border-purple-500/20 overflow-hidden">
        <div className="p-4 bg-dark-900/80 border-b border-purple-500/20 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200">
            Attendance Register ({reportData.length} Students in Batch {selectedBatch})
          </span>
          <span className="text-[11px] text-slate-400">
            Criterion: <span className="text-emerald-400 font-semibold">&gt;= 75% Eligible</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-950/90 border-b border-purple-500/20 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">ISTU No</th>
                <th className="py-3 px-4 text-center">Conducted</th>
                <th className="py-3 px-4 text-center">Attended</th>
                <th className="py-3 px-4 text-center">Absent</th>
                <th className="py-3 px-4 text-center">Attendance %</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/15">
              {reportData.map((s, idx) => {
                const isSafe = s.percentage >= 75;
                const isWarning = s.percentage >= 65 && s.percentage < 75;

                return (
                  <tr key={s.id} className="hover:bg-dark-850/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-fuchsia-200">
                      {s.rollNo || String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      {s.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-amber-300">
                      {s.collegeId}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-300">
                      {s.totalClasses}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-emerald-400 font-bold">
                      {s.attended}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-rose-400 font-bold">
                      {s.absent}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-xs ${
                        isSafe 
                          ? 'bg-emerald-950 border border-emerald-800 text-emerald-300'
                          : isWarning
                          ? 'bg-amber-950 border border-amber-800 text-amber-300'
                          : 'bg-rose-950 border border-rose-800 text-rose-300'
                      }`}>
                        {s.percentage}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        isSafe 
                          ? 'text-emerald-400 bg-emerald-950/40' 
                          : isWarning 
                          ? 'text-amber-400 bg-amber-950/40' 
                          : 'text-rose-400 bg-rose-950/60 border border-rose-800 animate-pulse'
                      }`}>
                        {isSafe ? 'Eligible' : isWarning ? 'Warning' : 'Defaulter'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
