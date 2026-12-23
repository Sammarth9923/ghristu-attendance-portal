'use client';
import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Terminal, 
  Play, 
  Table, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Layers, 
  BookOpen,
  Code2,
  Users,
  GraduationCap,
  ClipboardList,
  Shield,
  Search,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';

import { api } from '../services/api';

export default function SqlDatabaseConsole() {
  const [activeTable, setActiveTable] = useState('students');
  const [query, setQuery] = useState("SELECT id, roll_no, name, college_id AS istu_no, batch_code, email, phone FROM students ORDER BY batch_code ASC, CAST(roll_no AS INTEGER) ASC, roll_no ASC;");
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [backupNotice, setBackupNotice] = useState(null);

  // Download full portable JSON backup (for migrating to Railway or safe keeping)
  const handleDownloadBackup = async () => {
    try {
      const res = await fetch('/api/backup/export', { headers: api.getAuthHeaders() });
      if (!res.ok) throw new Error('Backup export failed');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ghristu_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupNotice({ ok: true, text: `Exported ${data.tables.students.length} students & ${data.tables.teachers.length} teachers!` });
    } catch (err) {
      setBackupNotice({ ok: false, text: err.message });
    }
  };

  // Restore full portable JSON backup
  const handleRestoreBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!confirm(`Restore entire database from "${file.name}"? This replaces current student, teacher, and attendance records.`)) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/backup/import', {
        method: 'POST',
        headers: api.getAuthHeaders(),
        body: JSON.stringify(parsed)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Restore failed');
      setBackupNotice({ ok: true, text: `Restored ${json.restored.students} students, ${json.restored.teachers} teachers & ${json.restored.attendance_sessions} sessions!` });
      handleRunQuery();
    } catch (err) {
      setBackupNotice({ ok: false, text: err.message });
    }
  };

  // Table options
  const tables = [
    { id: 'students', label: 'students (Roll No & ISTU No)', icon: Users, sql: 'SELECT id, roll_no, name, college_id AS istu_no, batch_code, email, phone FROM students ORDER BY batch_code ASC, CAST(roll_no AS INTEGER) ASC, roll_no ASC;' },
    { id: 'teachers', label: 'teachers (Faculty Credentials)', icon: GraduationCap, sql: 'SELECT id, name, username, password, email, employee_id, department FROM teachers;' },
    { id: 'attendance_records', label: 'attendance_records (Marks P/A/L/E)', icon: ClipboardList, sql: 'SELECT r.id, s.name, s.college_id, s.batch_code, a.date, a.subject_name, r.status FROM attendance_records r JOIN attendance_sessions a ON r.session_id = a.id JOIN students s ON r.student_id = s.id ORDER BY a.date DESC LIMIT 50;' },
    { id: 'attendance_sessions', label: 'attendance_sessions (Lectures)', icon: Layers, sql: 'SELECT * FROM attendance_sessions ORDER BY date DESC;' },
    { id: 'admins', label: 'admins (Samarth1 & SHITAL001)', icon: Shield, sql: 'SELECT id, username, password, name, role, role_title, badge FROM admins;' },
    { id: 'batches', label: 'batches (FA1 to FA7)', icon: Layers, sql: 'SELECT * FROM batches;' },
  ];

  const presets = [
    {
      title: "Batch FA1 Students",
      sql: "SELECT name, college_id, batch_code, email FROM students WHERE batch_code = 'FA1';"
    },
    {
      title: "Faculty & Assigned Batches (JOIN)",
      sql: "SELECT t.name, t.employee_id, tb.batch_code, t.department FROM teachers t JOIN teacher_batches tb ON t.id = tb.teacher_id ORDER BY tb.batch_code;"
    },
    {
      title: "Student Count per Batch (GROUP BY)",
      sql: "SELECT batch_code, COUNT(*) AS student_count FROM students GROUP BY batch_code ORDER BY batch_code;"
    },
    {
      title: "Defaulters (< 75% Attendance SQL)",
      sql: "SELECT s.name, s.college_id, s.batch_code, ROUND(AVG(CASE WHEN r.status IN ('P', 'L') THEN 100.0 ELSE 0.0 END), 1) as attendance_pct FROM students s JOIN attendance_records r ON s.id = r.student_id GROUP BY s.id HAVING attendance_pct < 75 ORDER BY attendance_pct ASC;"
    }
  ];

  // Execute SQL
  const handleRunQuery = async (queryToRun = query) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/sql/query', {
        method: 'POST',
        headers: api.getAuthHeaders(),
        body: JSON.stringify({ query: queryToRun })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'SQL execution failed');
      }

      setResults(data.rows);
    } catch (err) {
      setError(err.message);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  // Switch table tab
  const handleSelectTable = (tbl) => {
    setActiveTable(tbl.id);
    setQuery(tbl.sql);
    handleRunQuery(tbl.sql);
  };

  // Run initial query on mount
  useEffect(() => {
    handleRunQuery(query);
  }, []);

  // Filtered rows
  const displayedResults = results ? results.filter(row => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return Object.values(row).some(val => String(val).toLowerCase().includes(q));
  }) : [];

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <Database className="w-4 h-4" />
              <span>Native SQLite 3 Relational Database Explorer</span>
            </div>
            <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
              <span>Your Database Tables & Live Records</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 font-bold">
                SQLite 3 Live
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Every table below is loaded directly from your database file: <span className="font-mono text-amber-300">server/college_attendance.sqlite</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadBackup}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-all active:scale-95"
              title="Download full portable backup (for Railway / safe keeping)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Backup</span>
            </button>

            <label className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-purple-950/70 hover:bg-purple-900/80 text-fuchsia-200 border border-purple-500/40 text-xs font-semibold transition-all cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Restore Backup</span>
              <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
            </label>

            <button
              onClick={() => handleRunQuery()}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-dark-850 hover:bg-dark-800 text-slate-300 hover:text-white border border-purple-500/30 text-xs font-semibold transition-all active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
        {backupNotice && (
          <div className={`mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold border ${
            backupNotice.ok
              ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
              : 'bg-rose-950/70 border-rose-700 text-rose-300'
          }`}>
            {backupNotice.text}
          </div>
        )}
      </div>

      {/* 1-CLICK TABLE BUTTONS (The easiest way to view any table) */}
      <div className="glass-panel p-4 rounded-2xl border border-amber-400/30 bg-amber-950/10 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-white flex items-center space-x-1.5">
            <Table className="w-4 h-4 text-amber-400" />
            <span>Click any table below to view its records:</span>
          </p>
          <span className="text-[11px] text-amber-400 font-semibold">1-Click Visual Browser</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {tables.map((tbl) => {
            const Icon = tbl.icon;
            const isSelected = activeTable === tbl.id;

            return (
              <button
                key={tbl.id}
                onClick={() => handleSelectTable(tbl)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-dark-950 font-bold shadow-glow-gold scale-102 border-amber-300'
                    : 'bg-dark-900/80 hover:bg-dark-850 border-purple-500/20 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-dark-950' : 'text-amber-400'}`} />
                  {isSelected && <span className="text-[10px] uppercase font-bold tracking-wider">VIEWING</span>}
                </div>
                <div>
                  <p className="text-[11px] font-bold leading-tight break-all">{tbl.id}</p>
                  <p className={`text-[10px] truncate mt-0.5 ${isSelected ? 'text-slate-900' : 'text-slate-500'}`}>
                    {tbl.label.split('(')[1]?.replace(')', '') || 'Table'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Table Rows Viewer */}
      <div className="glass-panel rounded-2xl border border-purple-500/20 overflow-hidden space-y-0">
        
        {/* Table Search & Stats Top Bar */}
        <div className="p-4 bg-dark-900/90 border-b border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Table: {activeTable}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono font-bold">
              {displayedResults.length} Rows Shown
            </span>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder={`Filter rows in ${activeTable}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-dark-950 border border-purple-500/30 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Rows Render */}
        {loading ? (
          <div className="p-12 text-center text-xs text-amber-400 animate-pulse">
            Querying SQLite Database...
          </div>
        ) : displayedResults.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No rows found in table {activeTable}.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-dark-950 border-b border-purple-500/20 text-slate-400 uppercase text-[10px] font-mono sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  {Object.keys(displayedResults[0]).map((col) => (
                    <th key={col} className="py-2.5 px-3 whitespace-nowrap text-amber-300">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/15 font-mono text-[11px]">
                {displayedResults.map((row, idx) => (
                  <tr key={idx} className="hover:bg-dark-850/60 transition-colors">
                    <td className="py-2.5 px-3 text-slate-500 font-sans text-[10px]">
                      {idx + 1}
                    </td>
                    {Object.entries(row).map(([col, val], colIdx) => (
                      <td key={colIdx} className="py-2.5 px-3 text-slate-200 whitespace-nowrap">
                        {val === null ? (
                          <span className="text-slate-600 italic">NULL</span>
                        ) : col === 'batch_code' || col === 'batch' ? (
                          <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-600/60 text-fuchsia-200 font-bold">
                            {val}
                          </span>
                        ) : col === 'status' ? (
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            val === 'P' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                            val === 'A' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                            'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}>
                            {val}
                          </span>
                        ) : col === 'college_id' || col === 'istu_no' ? (
                          <span className="text-amber-400 font-bold">{val}</span>
                        ) : col === 'roll_no' ? (
                          <span className="px-2 py-0.5 rounded bg-purple-950 border border-fuchsia-500/40 text-fuchsia-200 font-bold">{val || '—'}</span>
                        ) : (
                          String(val)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Advanced Custom SQL Query Box (For Power Users) */}
      <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
            <Terminal className="w-4 h-4 text-amber-400" />
            <span>Custom SQL Query Terminal</span>
          </div>

          <button
            onClick={() => handleRunQuery()}
            disabled={loading}
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold text-xs shadow-glow-purple transition-all active:scale-95 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Running...' : 'Run Custom SQL'}</span>
          </button>
        </div>

        <textarea
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="SELECT * FROM students WHERE batch_code = 'FA1'..."
          className="w-full p-3 rounded-xl bg-dark-950 border border-purple-500/30 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400 shadow-inner"
        />

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-mono">{error}</span>
          </div>
        )}

        <div className="pt-2 flex flex-wrap gap-1.5">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(preset.sql);
                handleRunQuery(preset.sql);
              }}
              className="px-2.5 py-1 rounded-lg bg-dark-900 hover:bg-dark-850 border border-purple-500/20 text-[10px] text-slate-400 hover:text-amber-300 transition-colors"
            >
              {preset.title}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
