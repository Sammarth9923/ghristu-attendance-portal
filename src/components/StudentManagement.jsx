'use client';
import React, { useState, useMemo } from 'react';
import { 
  UserPlus, 
  Search, 
  Trash2, 
  Layers, 
  FileSpreadsheet, 
  Sparkles, 
  Check, 
  X,
  Phone,
  Mail,
  Filter,
  Users
} from 'lucide-react';

export default function StudentManagement({ 
  students, 
  batches, 
  attendanceHistory, 
  onAddStudent, 
  onDeleteStudent,
  currentTeacher
}) {
  const [activeBatchFilter, setActiveBatchFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Single Add Form
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [batch, setBatch] = useState(batches[0] || 'FA1');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Bulk Add Form
  const [bulkText, setBulkText] = useState('');
  const [bulkBatch, setBulkBatch] = useState('FA1');

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchBatch = activeBatchFilter === 'ALL' || s.batch === activeBatchFilter;
      const q = searchQuery.toLowerCase();
      const matchQuery = !q ||
        s.name.toLowerCase().includes(q) ||
        (s.rollNo || '').toLowerCase().includes(q) ||
        s.collegeId.toLowerCase().includes(q);
      return matchBatch && matchQuery;
    });
  }, [students, activeBatchFilter, searchQuery]);

  // Calculate attendance percentage per student
  const getStudentStats = (studentId) => {
    let attended = 0;
    let total = 0;

    attendanceHistory.forEach(session => {
      if (session.records && session.records[studentId] !== undefined) {
        total++;
        const stat = session.records[studentId];
        if (stat === 'P' || stat === 'L') {
          attended++;
        }
      }
    });

    const percent = total > 0 ? Math.round((attended / total) * 100) : 100;
    return { attended, total, percent };
  };

  const openAddModal = () => {
    setBatch(activeBatchFilter !== 'ALL' ? activeBatchFilter : (batches[0] || 'FA1'));
    setShowAddModal(true);
  };

  const openBulkModal = () => {
    setBulkBatch(activeBatchFilter !== 'ALL' ? activeBatchFilter : (batches[0] || 'FA1'));
    setShowBulkModal(true);
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !rollNo.trim() || !collegeId.trim()) return;

    await onAddStudent({
      name: name.trim(),
      rollNo: rollNo.trim().toUpperCase(),
      collegeId: collegeId.trim().toUpperCase(),
      batch,
      email: email.trim(),
      phone: phone.trim()
    });

    setName('');
    setRollNo('');
    setCollegeId('');
    setEmail('');
    setPhone('');
    setShowAddModal(false);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!bulkText.trim()) return;

    // Parses lines of: "Name, Roll No, ISTU No" (or "Name, ISTU No" or just "Name")
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const parts = line.split(',').map(p => p.trim());
      const studentName = parts[0];
      let studentRoll = '';
      let studentIstu = '';

      if (parts.length >= 3) {
        studentRoll = parts[1];
        studentIstu = parts[2];
      } else if (parts.length === 2) {
        studentRoll = String(i + 1).padStart(2, '0');
        studentIstu = parts[1];
      } else {
        studentRoll = String(i + 1).padStart(2, '0');
        studentIstu = `GHR2026-${bulkBatch}-${String(i + 1).padStart(3, '0')}`;
      }

      if (studentName) {
        await onAddStudent({
          name: studentName,
          rollNo: studentRoll.toUpperCase(),
          collegeId: studentIstu.toUpperCase(),
          batch: bulkBatch,
        });
      }
    }

    setBulkText('');
    setShowBulkModal(false);
  };

  return (
    <div className="space-y-6">

      {/* Top Banner & Actions */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Student Registry & Attendance Profiles</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-950 border border-amber-500/40 text-amber-400">
              {students.length} Total
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Register students into any active batch (<span className="text-amber-400 font-semibold">{batches.length} Active Batches</span>) with separate <strong>Roll No</strong> and <strong>ISTU No</strong>.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={openBulkModal}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-dark-800 hover:bg-dark-750 border border-purple-500/30 text-xs font-semibold text-slate-300 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-fuchsia-400" />
            <span>Bulk Import</span>
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs shadow-glow-gold transition-all active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>{activeBatchFilter !== 'ALL' ? `Add to ${activeBatchFilter}` : 'Add Student'}</span>
          </button>
        </div>
      </div>

      {/* Batch Filter Tabs (FA1 to FA7) */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
        <button
          onClick={() => setActiveBatchFilter('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeBatchFilter === 'ALL'
              ? 'bg-amber-500 text-dark-950 shadow-glow-gold font-bold'
              : 'bg-dark-850 hover:bg-dark-800 text-slate-400 border border-purple-500/20'
          }`}
        >
          All Batches ({students.length})
        </button>

        {batches.map(b => {
          const count = students.filter(s => s.batch === b).length;
          const isActive = activeBatchFilter === b;

          return (
            <button
              key={b}
              onClick={() => setActiveBatchFilter(b)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                isActive
                  ? 'bg-purple-600 text-white shadow-glow-purple font-bold'
                  : 'bg-dark-850 hover:bg-dark-800 text-slate-400 border border-purple-500/20'
              }`}
            >
              <span>Batch {b}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                isActive ? 'bg-purple-900 text-purple-200' : 'bg-dark-800 text-slate-500'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
        <input
          type="text"
          placeholder="Search by student name, Roll No, or ISTU No..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-900 border border-purple-500/20 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Students Table / Grid */}
      <div className="glass-panel rounded-2xl border border-purple-500/20 overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">No students found matching your criteria</p>
            <p className="text-xs text-slate-500 mt-1">Try changing the batch tab or add a new student.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-dark-900/80 border-b border-purple-500/20 text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-3 whitespace-nowrap">Roll No</th>
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3 whitespace-nowrap">ISTU No</th>
                  <th className="py-3 px-3 whitespace-nowrap">Batch</th>
                  <th className="py-3 px-3 hidden xl:table-cell">Contact</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Attendance</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/15">
                {filteredStudents.map((student) => {
                  const stat = getStudentStats(student.id);
                  const isDefaulter = stat.total > 0 && stat.percent < 75;

                  return (
                    <tr key={student.id} className="hover:bg-dark-850/50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-purple-950/90 border border-fuchsia-500/40 text-fuchsia-200 text-[11px]">
                          {student.rollNo || '—'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-200">{student.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{student.email || student.id}</div>
                      </td>
                      <td className="py-3 px-3 font-mono font-medium whitespace-nowrap">
                        <span className="px-2 py-1 rounded-lg bg-dark-900 border border-purple-500/30 text-amber-300 text-[11px]">
                          {student.collegeId}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-600/60 text-[11px] font-bold text-fuchsia-200">
                          {student.batch}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400 space-y-0.5 text-[11px] hidden xl:table-cell">
                        <div className="flex items-center space-x-1.5">
                          <Mail className="w-3 h-3 text-slate-500" />
                          <span className="truncate max-w-[160px]">{student.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Phone className="w-3 h-3 text-slate-500" />
                          <span>{student.phone || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex flex-col items-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            stat.percent >= 75
                              ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300'
                              : stat.percent >= 65
                              ? 'bg-amber-950/80 border border-amber-800 text-amber-300'
                              : 'bg-rose-950/80 border border-rose-800 text-rose-300 shadow-glow-rose/40'
                          }`}>
                            {stat.percent}%
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5">
                            {stat.attended}/{stat.total} classes
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${student.name} from the portal?`)) {
                              onDeleteStudent(student.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Single Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl border border-amber-400/40 shadow-glow-gold my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-amber-400" />
                <span>Add Student for Attendance</span>
              </h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aryan Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-fuchsia-200 mb-1">
                    Roll No *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 01 or 15"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-fuchsia-500/40 text-xs text-white uppercase font-mono focus:outline-none focus:border-fuchsia-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-300 mb-1">
                    ISTU No *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. GHR2025-FA1-088"
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-amber-500/40 text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <p className="text-[10px] text-purple-200/60 -mt-2">
                Roll No and ISTU No are stored separately in the database.
              </p>

              <div>
                <label className="block text-xs font-medium text-amber-300 mb-1">
                  Target Batch ({batches.length} Active Batches) *
                </label>
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-dark-900 border border-amber-500/50 text-xs text-amber-200 font-bold focus:outline-none focus:border-amber-400"
                >
                  {batches.map(b => (
                    <option key={b} value={b}>Batch {b}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="student@ghristu.edu.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98000 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 rounded-xl bg-dark-800 text-xs text-slate-300 hover:bg-dark-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 font-bold text-xs text-dark-950 shadow-glow-gold"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-purple-500/40 shadow-glow-purple my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <FileSpreadsheet className="w-5 h-5 text-fuchsia-400" />
                <span>Bulk Student Import</span>
              </h2>
              <button 
                onClick={() => setShowBulkModal(false)}
                className="p-1 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Target Batch for these Students *
                </label>
                <select
                  value={bulkBatch}
                  onChange={(e) => setBulkBatch(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white font-semibold focus:outline-none focus:border-purple-500"
                >
                  {batches.map(b => (
                    <option key={b} value={b}>Batch {b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Paste Student Details (one per line: "Name, Roll No, ISTU No")
                </label>
                <textarea
                  rows={6}
                  required
                  placeholder={"Rajesh Kumar, 01, GHR2025-FA1-101\nSimran Kaur, 02, GHR2025-FA1-102\nAniket Patel, 03, GHR2025-FA1-103"}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  className="w-full p-3 rounded-xl bg-dark-900 border border-purple-500/30 font-mono text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-3 py-2 rounded-xl bg-dark-800 text-xs text-slate-300 hover:bg-dark-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white shadow-glow-purple"
                >
                  Import All Students
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
