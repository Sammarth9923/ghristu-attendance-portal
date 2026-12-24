'use client';
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Send,
  ShieldAlert,
  Edit3,
  RotateCcw,
  Save,
  X,
  Calendar,
  BookOpen,
  Clock
} from 'lucide-react';

export default function DefaultersView({
  students,
  attendanceHistory,
  batches,
  onUpdateStudentAttendance,
  onResetStudentAttendance,
  onResetAllAttendance
}) {
  const [selectedBatch, setSelectedBatch] = useState('ALL');
  const [alertSent, setAlertSent] = useState({});

  // Edit Attendance Modal state
  const [editingStudent, setEditingStudent] = useState(null);
  const [draftMarks, setDraftMarks] = useState({}); // { sessionId: 'P' | 'A' | 'L' | 'E' }
  const [saving, setSaving] = useState(false);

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

  // Sessions where the currently edited student has a record
  const editingSessions = useMemo(() => {
    if (!editingStudent) return [];
    return attendanceHistory.filter(
      (session) => session.records && session.records[editingStudent.id] !== undefined
    );
  }, [editingStudent, attendanceHistory]);

  // Live preview percentage inside modal
  const draftStats = useMemo(() => {
    const total = editingSessions.length;
    let attended = 0;
    editingSessions.forEach((sess) => {
      const st = draftMarks[sess.id] ?? sess.records[editingStudent.id];
      if (st === 'P' || st === 'L') attended++;
    });
    const pct = total > 0 ? Math.round((attended / total) * 100) : 100;
    return { attended, total, pct };
  }, [editingSessions, draftMarks, editingStudent]);

  const openEditModal = (student) => {
    const initial = {};
    attendanceHistory.forEach((sess) => {
      if (sess.records && sess.records[student.id] !== undefined) {
        initial[sess.id] = sess.records[student.id];
      }
    });
    setDraftMarks(initial);
    setEditingStudent(student);
  };

  const handleSaveChanges = async () => {
    if (!editingStudent || !onUpdateStudentAttendance) return;
    setSaving(true);
    try {
      const updates = Object.entries(draftMarks).map(([sessionId, status]) => ({
        sessionId,
        status,
      }));
      await onUpdateStudentAttendance(editingStudent.id, editingStudent.name, updates);
      setEditingStudent(null);
    } finally {
      setSaving(false);
    }
  };

  const handleResetStudent = async (student) => {
    if (!onResetStudentAttendance) return;
    if (
      !confirm(
        `Reset ALL attendance records (${student.total} lectures) for "${student.name}" (${student.rollNo || student.collegeId})?\n\nTheir student profile will stay safe — only their attendance marks will be cleared.`
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      await onResetStudentAttendance(student.id, student.name);
      setEditingStudent(null);
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    if (!onResetAllAttendance) return;
    if (
      !confirm(
        `Reset ALL attendance sessions and records across the entire university?\n\nThis will keep ALL ${students.length} students, teachers, Supreme Admins, batches (${batches.length}), and subjects safe.`
      )
    ) {
      return;
    }
    await onResetAllAttendance();
  };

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
              As Supreme Admin / Admin, you can <span className="text-amber-300 font-semibold">edit any defaulter&apos;s lecture marks</span> or <span className="text-rose-300 font-semibold">reset their attendance</span> directly into Turso Cloud SQLite.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-rose-950 border border-rose-800 text-rose-300 font-bold text-xs flex items-center space-x-1.5 whitespace-nowrap">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>{defaulterList.length} Students At Risk</span>
            </span>

            {onResetAllAttendance && attendanceHistory.length > 0 && (
              <button
                onClick={handleResetAll}
                className="px-3 py-1.5 rounded-xl bg-dark-900 hover:bg-rose-950/80 border border-rose-700/70 text-rose-300 font-semibold text-xs flex items-center space-x-1.5 transition-colors whitespace-nowrap"
                title="Clear all attendance sessions & records (keeps students, teachers & admins)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Attendance</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Batch filter tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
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
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-dark-900 text-slate-300">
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
                  <th className="py-3 px-3 whitespace-nowrap">Roll No</th>
                  <th className="py-3 px-3">Student</th>
                  <th className="py-3 px-3 whitespace-nowrap">ISTU No</th>
                  <th className="py-3 px-3 whitespace-nowrap">Batch</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Current %</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Attended / Total</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap hidden xl:table-cell">Needed</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/15">
                {filteredList.map((s) => {
                  const sent = alertSent[s.id];

                  return (
                    <tr key={s.id} className="hover:bg-dark-850/40 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-purple-950/90 border border-fuchsia-500/40 text-fuchsia-200 text-[11px]">
                          {s.rollNo || '—'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-200">{s.name}</div>
                        <div className="text-[10px] text-slate-500">{s.email || 'student@ghristu.edu.in'}</div>
                      </td>
                      <td className="py-3 px-3 font-mono font-medium text-amber-300 text-[11px] whitespace-nowrap">
                        {s.collegeId}
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-600/60 text-fuchsia-200 font-bold text-[11px]">
                          {s.batch}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-full bg-rose-950 border border-rose-800 text-rose-300 font-bold text-xs">
                          {s.percentage}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-slate-300 whitespace-nowrap">
                        {s.attended} / {s.total}
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-amber-400 font-bold whitespace-nowrap hidden xl:table-cell">
                        +{s.shortfall} to 75%
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1.5">
                          <button
                            onClick={() => openEditModal(s)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-950/70 hover:bg-amber-900/90 border border-amber-500/50 text-amber-300 text-[11px] font-semibold transition-all inline-flex items-center space-x-1"
                            title="Edit or reset this student's attendance"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit / Reset</span>
                          </button>

                          <button
                            onClick={() => handleSendNotice(s.id)}
                            disabled={sent}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all inline-flex items-center space-x-1 ${
                              sent
                                ? 'bg-emerald-950 border border-emerald-800 text-emerald-300'
                                : 'bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300'
                            }`}
                          >
                            <Send className="w-3 h-3" />
                            <span>{sent ? 'Sent' : 'Warn'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit / Reset Student Attendance Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-2xl glass-panel rounded-2xl border border-amber-400/40 shadow-glow-gold my-auto max-h-[92vh] overflow-y-auto">
            <div className="p-5 border-b border-purple-500/20 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                  <Edit3 className="w-4 h-4 text-amber-400" />
                  <span>Edit Attendance — {editingStudent.name}</span>
                </h2>
                <p className="text-[11px] text-purple-200/70 mt-1 font-mono">
                  Roll: <span className="text-fuchsia-200">{editingStudent.rollNo || '—'}</span> • ISTU: <span className="text-amber-300">{editingStudent.collegeId}</span> • Batch {editingStudent.batch}
                </p>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live New % Preview Bar */}
            <div className="px-5 py-3 bg-dark-950/70 border-b border-purple-500/20 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center space-x-3">
                <span className="text-slate-400">
                  Old: <strong className="text-rose-400 font-mono">{editingStudent.percentage}%</strong>
                </span>
                <span className="text-slate-500">→</span>
                <span className="text-slate-200">
                  New:{' '}
                  <strong className={`font-mono ${draftStats.pct >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {draftStats.pct}% ({draftStats.attended}/{draftStats.total})
                  </strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const allP = {};
                  editingSessions.forEach((sess) => { allP[sess.id] = 'P'; });
                  setDraftMarks(allP);
                }}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-700 text-emerald-300 font-semibold"
              >
                Mark All Present
              </button>
            </div>

            {/* Session list with P / A / L / E toggles */}
            <div className="p-5 space-y-2.5">
              {editingSessions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No lecture sessions recorded for this student.</p>
              ) : (
                editingSessions.map((sess) => {
                  const current = draftMarks[sess.id] ?? sess.records[editingStudent.id];
                  return (
                    <div
                      key={sess.id}
                      className="p-3 rounded-xl bg-dark-900/80 border border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white flex items-center space-x-1.5 truncate">
                          <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{sess.subject}</span>
                        </div>
                        <div className="text-[11px] text-purple-200/60 flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 font-mono">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{sess.date}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{sess.slot}</span>
                          </span>
                          <span>{sess.teacherName}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        {[
                          { code: 'P', label: 'P', cls: 'bg-emerald-600 text-white shadow-glow-emerald' },
                          { code: 'A', label: 'A', cls: 'bg-rose-600 text-white shadow-glow-rose' },
                          { code: 'L', label: 'L', cls: 'bg-amber-600 text-white' },
                          { code: 'E', label: 'E', cls: 'bg-purple-600 text-white' }
                        ].map((opt) => (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => setDraftMarks((prev) => ({ ...prev, [sess.id]: opt.code }))}
                            className={`w-9 h-8 rounded-lg text-xs font-bold transition-all ${
                              current === opt.code
                                ? `${opt.cls} scale-105`
                                : 'bg-dark-850 text-slate-400 hover:text-white border border-purple-500/20'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-5 bg-dark-950/80 border-t border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleResetStudent(editingStudent)}
                className="px-3.5 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-700 text-rose-200 text-xs font-semibold flex items-center justify-center space-x-1.5 disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset This Student&apos;s Attendance</span>
              </button>

              <div className="flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-xl bg-dark-800 hover:bg-dark-750 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveChanges}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-dark-950 font-extrabold text-xs shadow-glow-gold flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
