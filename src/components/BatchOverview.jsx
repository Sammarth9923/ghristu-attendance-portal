'use client';
import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  ArrowRight,
  Plus,
  Trash2,
  X,
  Layers,
  AlertCircle
} from 'lucide-react';

export default function BatchOverview({
  batches,
  students,
  teachers,
  attendanceHistory,
  onSelectBatch,
  onAddBatch,
  onDeleteBatch
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBatchCode, setNewBatchCode] = useState('');
  const [newBatchDesc, setNewBatchDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const batchRangeLabel =
    batches.length > 0
      ? batches.length === 1
        ? batches[0]
        : `${batches[0]} to ${batches[batches.length - 1]}`
      : 'No Batches';

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleaned = newBatchCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9_-]{2,20}$/.test(cleaned)) {
      setFormError('Use 2–20 letters, numbers, - or _ only (e.g. FA8, FB1, SY-A).');
      return;
    }
    if (batches.some((b) => b.toUpperCase() === cleaned)) {
      setFormError(`Batch "${cleaned}" already exists.`);
      return;
    }

    setSubmitting(true);
    try {
      await onAddBatch({ batchCode: cleaned, description: newBatchDesc.trim() });
      setNewBatchCode('');
      setNewBatchDesc('');
      setShowAddModal(false);
    } catch (err) {
      setFormError(err.message || 'Failed to add batch.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveBatch = async (batchCode, studentCount, sessionCount) => {
    if (studentCount > 0 || sessionCount > 0) {
      alert(
        `Cannot delete Batch ${batchCode} because it has ${studentCount} student(s) and ${sessionCount} attendance session(s).\n\nMove or remove them first so no university data is lost.`
      );
      return;
    }
    if (!confirm(`Delete empty Batch "${batchCode}" from the database?`)) return;
    await onDeleteBatch(batchCode);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex flex-wrap items-center gap-2">
            <span>Batch Ecosystem ({batchRangeLabel})</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-950 border border-amber-500/40 text-amber-400">
              All {batches.length} {batches.length === 1 ? 'Division' : 'Divisions'} Active
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Add new university batches anytime, view enrollment, assigned faculty mentors, and live attendance analytics.
          </p>
        </div>

        {onAddBatch && (
          <button
            onClick={() => {
              setFormError('');
              setShowAddModal(true);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-dark-950 font-extrabold text-xs shadow-glow-gold transition-all active:scale-95 self-start md:self-auto shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add New Batch</span>
          </button>
        )}
      </div>

      {/* Batches Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {batches.map((batchCode, idx) => {
          const batchStudents = students.filter(s => s.batch === batchCode);
          const batchTeachers = teachers.filter(t => t.batches && t.batches.includes(batchCode));
          const batchSessions = attendanceHistory.filter(a => a.batch === batchCode);
          const isEmpty = batchStudents.length === 0 && batchSessions.length === 0;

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
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="min-w-[40px] h-10 px-2 rounded-xl bg-dark-850 border border-purple-500/30 flex items-center justify-center font-mono font-extrabold text-sm text-amber-400 group-hover:bg-amber-950 group-hover:border-amber-500/60 transition-colors shrink-0">
                    {batchCode}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-white text-sm truncate">Batch {batchCode}</h3>
                    <p className="text-[10px] text-slate-400">Division #{idx + 1}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                    avgRate === null
                      ? 'bg-dark-900 text-purple-200/70 border border-purple-500/30'
                      : avgRate >= 75
                      ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                      : 'bg-rose-950/80 text-rose-400 border border-rose-800'
                  }`}>
                    {avgRate === null ? 'No data' : `${avgRate}% Avg`}
                  </span>

                  {onDeleteBatch && (
                    <button
                      onClick={() => handleRemoveBatch(batchCode, batchStudents.length, batchSessions.length)}
                      title={
                        isEmpty
                          ? `Delete empty Batch ${batchCode}`
                          : `Has ${batchStudents.length} student(s) — cannot delete`
                      }
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isEmpty
                          ? 'border-purple-500/20 text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 hover:border-rose-700/60'
                          : 'border-transparent text-slate-600 hover:text-amber-300 cursor-not-allowed'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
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

        {/* Quick "+ Add Batch" Card */}
        {onAddBatch && (
          <button
            onClick={() => {
              setFormError('');
              setShowAddModal(true);
            }}
            className="p-5 rounded-2xl border-2 border-dashed border-purple-500/35 hover:border-amber-400/60 bg-dark-900/40 hover:bg-dark-850/60 transition-all flex flex-col items-center justify-center text-center min-h-[210px] group"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-950/70 group-hover:bg-amber-950/70 border border-purple-500/40 group-hover:border-amber-400/60 flex items-center justify-center text-amber-400 mb-3 transition-colors">
              <Plus className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
              Add New Batch
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              e.g. FA8, FA9, FB1, SY-A
            </p>
          </button>
        )}
      </div>

      {/* Add New Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl border border-amber-400/40 shadow-glow-gold my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                <Layers className="w-5 h-5 text-amber-400" />
                <span>Add New Batch</span>
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-amber-300 mb-1">
                  Batch Code *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  maxLength={20}
                  placeholder="e.g. FA8, FB1, SY-CS1"
                  value={newBatchCode}
                  onChange={(e) => setNewBatchCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dark-900 border border-amber-500/40 text-sm text-white uppercase font-mono focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-purple-200/60 mt-1">
                  Saved live in Turso Cloud SQLite — immediately appears in Faculty Assignment, Student Registry, Attendance Marker, Reports & Defaulters.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  placeholder="e.g. First Year Division FA8"
                  value={newBatchDesc}
                  onChange={(e) => setNewBatchDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-purple-500/20">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-dark-800 hover:bg-dark-750 text-xs text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-xs font-extrabold text-dark-950 shadow-glow-gold disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Create Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
