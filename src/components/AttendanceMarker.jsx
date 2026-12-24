'use client';
import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  HelpCircle, 
  Save, 
  Sparkles, 
  UserPlus, 
  Search, 
  Filter,
  CheckCheck,
  X,
  Calendar,
  BookOpen,
  Layers,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function AttendanceMarker({ 
  currentTeacher, 
  students, 
  subjects, 
  batches, 
  onSaveAttendance, 
  onAddStudent 
}) {
  // Teacher's allowed subjects and batches
  const teacherSubjects = currentTeacher?.subjects?.length ? currentTeacher.subjects : subjects;
  const teacherBatches = currentTeacher?.batches?.length ? currentTeacher.batches : batches;

  const [selectedSubject, setSelectedSubject] = useState(teacherSubjects[0] || subjects[0]);
  const [selectedBatch, setSelectedBatch] = useState(teacherBatches[0] || 'FA1');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState('Lecture 1 (09:00 - 10:00 AM)');
  const [topic, setTopic] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Attendance records state: { studentId: 'P' | 'A' | 'L' | 'E' }
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Quick Add Student Modal State
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRollNo, setNewStudentRollNo] = useState('');
  const [newStudentCollegeId, setNewStudentCollegeId] = useState('');

  // Filter students for the selected batch
  const batchStudents = useMemo(() => {
    return students.filter(s => s.batch === selectedBatch);
  }, [students, selectedBatch]);

  // Filtered by search
  const displayedStudents = useMemo(() => {
    if (!searchQuery.trim()) return batchStudents;
    const q = searchQuery.toLowerCase();
    return batchStudents.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.rollNo || '').toLowerCase().includes(q) ||
      s.collegeId.toLowerCase().includes(q)
    );
  }, [batchStudents, searchQuery]);

  // Initialize or maintain attendance state for newly loaded batch students
  // Default unselected students to 'P' (Present)
  const getStudentStatus = (studentId) => {
    return attendanceRecords[studentId] || 'P';
  };

  const setStudentStatus = (studentId, status) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  // Bulk actions
  const markAll = (status) => {
    const updated = {};
    batchStudents.forEach(s => {
      updated[s.id] = status;
    });
    setAttendanceRecords(updated);
    showToast(`Marked all ${batchStudents.length} students as ${status === 'P' ? 'Present' : 'Absent'}`);
  };

  // Live statistics
  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    batchStudents.forEach(s => {
      const status = getStudentStatus(s.id);
      if (status === 'P') present++;
      else if (status === 'A') absent++;
      else if (status === 'L') late++;
      else if (status === 'E') excused++;
    });

    const total = batchStudents.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, present, absent, late, excused, rate };
  }, [batchStudents, attendanceRecords]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (batchStudents.length === 0) {
      alert(`There are no students in batch ${selectedBatch} yet. Please add students first!`);
      return;
    }

    setIsSubmitting(true);

    // Build finalized records map
    const finalizedRecords = {};
    batchStudents.forEach(s => {
      finalizedRecords[s.id] = getStudentStatus(s.id);
    });

    const payload = {
      date: selectedDate,
      batch: selectedBatch,
      subject: selectedSubject,
      teacherId: currentTeacher?.id || 'TCH-DEFAULT',
      teacherName: currentTeacher?.name || 'Faculty Member',
      slot: selectedSlot,
      topic: topic || 'Regular Attendance Session',
      records: finalizedRecords
    };

    try {
      await onSaveAttendance(payload);

      // Trigger Confetti effect
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#9333EA', '#D946EF', '#F59E0B']
      });

      showToast(`🎉 Attendance for Batch ${selectedBatch} saved successfully!`);
    } catch (err) {
      showToast('❌ Failed to save attendance. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Quick Add Student
  const handleQuickAddStudent = async (e) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentRollNo.trim() || !newStudentCollegeId.trim()) return;

    await onAddStudent({
      name: newStudentName.trim(),
      rollNo: newStudentRollNo.trim().toUpperCase(),
      collegeId: newStudentCollegeId.trim().toUpperCase(),
      batch: selectedBatch
    });

    setNewStudentName('');
    setNewStudentRollNo('');
    setNewStudentCollegeId('');
    setShowAddStudentModal(false);
    showToast(`✅ Student added to Batch ${selectedBatch}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 border border-amber-400 shadow-glow-gold text-sm font-medium text-slate-100 flex items-center space-x-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Controls Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
              <span>Mark Batch Attendance</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-950 border border-amber-500/40 text-amber-400">
                Live Register
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Select your subject and batch ({batches.length} active batches), verify student roll call, and submit attendance.
            </p>
          </div>

          {/* Quick Add Student Button */}
          <button
            onClick={() => setShowAddStudentModal(true)}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-dark-800 hover:bg-dark-750 border border-purple-500/30 hover:border-amber-400/50 text-xs font-semibold text-slate-200 transition-all active:scale-95 self-start lg:self-auto"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>Add Student to {selectedBatch}</span>
          </button>
        </div>

        {/* Form Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Subject Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Teaching Subject</span>
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-slate-200 focus:outline-none focus:border-amber-400 transition-colors"
            >
              {teacherSubjects.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {/* Batch Selector (FA1 to FA7) */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Target Batch</span>
            </label>
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-slate-200 font-semibold focus:outline-none focus:border-purple-500 transition-colors"
            >
              {batches.map((b) => (
                <option key={b} value={b}>Batch {b}</option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>Attendance Date</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Lecture Slot */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Lecture Time Slot</span>
            </label>
            <select
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
            >
              <option value="Lecture 1 (09:00 - 10:00 AM)">Lecture 1 (09:00 - 10:00 AM)</option>
              <option value="Lecture 2 (10:15 - 11:15 AM)">Lecture 2 (10:15 - 11:15 AM)</option>
              <option value="Lecture 3 (11:30 - 12:30 PM)">Lecture 3 (11:30 - 12:30 PM)</option>
              <option value="Lecture 4 (01:30 - 02:30 PM)">Lecture 4 (01:30 - 02:30 PM)</option>
              <option value="Lecture 5 (02:45 - 03:45 PM)">Lecture 5 (02:45 - 03:45 PM)</option>
              <option value="Practical Lab (2 Hours)">Practical Lab (2 Hours)</option>
            </select>
          </div>

        </div>

        {/* Optional Topic Field */}
        <div className="mt-4 pt-4 border-t border-purple-500/20">
          <input
            type="text"
            placeholder="Lecture Topic / Notes (e.g. B-Trees and Hash Indexing)..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-dark-900/60 border border-purple-500/20 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400/60"
          />
        </div>
      </div>

      {/* Live Counter & Quick Actions Widget */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="glass-panel p-3.5 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400">Total Enrolled</p>
            <p className="text-xl font-bold text-white mt-0.5">{stats.total}</p>
          </div>
          <div className="p-2 rounded-lg bg-purple-950/60 border border-purple-600/50 text-fuchsia-200">
            <Layers className="w-4 h-4" />
          </div>
        </div>

        <div className="glass-panel p-3.5 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-emerald-400">Present (P)</p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">{stats.present}</p>
          </div>
          <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="glass-panel p-3.5 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-rose-400">Absent (A)</p>
            <p className="text-xl font-bold text-rose-400 mt-0.5">{stats.absent}</p>
          </div>
          <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-400">
            <XCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="glass-panel p-3.5 rounded-xl border border-purple-500/20 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-amber-400">Late / Excused</p>
            <p className="text-xl font-bold text-amber-400 mt-0.5">{stats.late + stats.excused}</p>
          </div>
          <div className="p-2 rounded-lg bg-amber-950/60 border border-amber-800 text-amber-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 glass-panel p-3.5 rounded-xl border border-amber-400/30 bg-amber-950/20 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-amber-300 font-semibold">Today's Ratio</p>
            <p className="text-xl font-extrabold text-amber-400 mt-0.5">{stats.rate}%</p>
          </div>
          <div className="w-9 h-9 rounded-full border-2 border-amber-400 flex items-center justify-center font-bold text-xs text-amber-300">
            {stats.rate}%
          </div>
        </div>
      </div>

      {/* Roster Controls & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder={`Search ${selectedBatch} by name, Roll No, or ISTU No...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-dark-900 border border-purple-500/20 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Quick batch toggle shortcuts */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => markAll('P')}
            className="px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-800/80 text-[11px] font-semibold text-emerald-300 transition-colors flex items-center space-x-1"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark All Present</span>
          </button>
          <button
            onClick={() => markAll('A')}
            className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/80 text-[11px] font-semibold text-rose-300 transition-colors flex items-center space-x-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Mark All Absent</span>
          </button>
        </div>
      </div>

      {/* Student Attendance List */}
      <div className="glass-panel rounded-2xl border border-purple-500/20 overflow-hidden">
        {displayedStudents.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-dark-800 border border-purple-500/30 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Layers className="w-6 h-6 text-amber-400" />
            </div>
            <p className="text-sm font-semibold text-slate-200">No students found in Batch {selectedBatch}</p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Click the button below to add students with their Name, College ID, and Batch {selectedBatch}.
            </p>
            <button
              onClick={() => setShowAddStudentModal(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-xs font-semibold text-slate-950 shadow-glow-gold hover:brightness-110 transition-all inline-flex items-center space-x-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add First Student to {selectedBatch}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-dark-900/80 border-b border-purple-500/20 text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">ISTU No</th>
                  <th className="py-3 px-4">Batch</th>
                  <th className="py-3 px-4 text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/15">
                {displayedStudents.map((student, index) => {
                  const currentStatus = getStudentStatus(student.id);

                  return (
                    <tr 
                      key={student.id} 
                      className="hover:bg-dark-850/50 transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold">
                        <span className="px-2 py-0.5 rounded bg-purple-950/90 border border-fuchsia-500/40 text-fuchsia-200">
                          {student.rollNo || String(index + 1).padStart(2, '0')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-200 group-hover:text-amber-300 transition-colors">
                          {student.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {student.email || 'student@ghristu.edu.in'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-300">
                        <span className="px-2 py-0.5 rounded bg-dark-900 border border-purple-500/30">
                          {student.collegeId}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-purple-950/70 border border-purple-600/60 text-[10px] font-bold text-fuchsia-200">
                          {student.batch}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center justify-center space-x-1.5">

                          {/* Present (P) */}
                          <button
                            type="button"
                            onClick={() => setStudentStatus(student.id, 'P')}
                            title="Present"
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1 whitespace-nowrap ${
                              currentStatus === 'P'
                                ? 'bg-emerald-600 text-white shadow-glow-emerald scale-105'
                                : 'bg-dark-850 text-slate-400 hover:text-emerald-400 border border-purple-500/20'
                            }`}
                          >
                            <span>P</span>
                            <span className="hidden xl:inline text-[10px] font-normal">Present</span>
                          </button>

                          {/* Absent (A) */}
                          <button
                            type="button"
                            onClick={() => setStudentStatus(student.id, 'A')}
                            title="Absent"
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1 whitespace-nowrap ${
                              currentStatus === 'A'
                                ? 'bg-rose-600 text-white shadow-glow-rose scale-105'
                                : 'bg-dark-850 text-slate-400 hover:text-rose-400 border border-purple-500/20'
                            }`}
                          >
                            <span>A</span>
                            <span className="hidden xl:inline text-[10px] font-normal">Absent</span>
                          </button>

                          {/* Late (L) */}
                          <button
                            type="button"
                            onClick={() => setStudentStatus(student.id, 'L')}
                            title="Late"
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1 whitespace-nowrap ${
                              currentStatus === 'L'
                                ? 'bg-amber-600 text-white scale-105'
                                : 'bg-dark-850 text-slate-400 hover:text-amber-400 border border-purple-500/20'
                            }`}
                          >
                            <span>L</span>
                            <span className="hidden xl:inline text-[10px] font-normal">Late</span>
                          </button>

                          {/* Excused (E) */}
                          <button
                            type="button"
                            onClick={() => setStudentStatus(student.id, 'E')}
                            title="Excused"
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1 whitespace-nowrap ${
                              currentStatus === 'E'
                                ? 'bg-purple-600 text-white scale-105'
                                : 'bg-dark-850 text-slate-400 hover:text-fuchsia-400 border border-purple-500/20'
                            }`}
                          >
                            <span>E</span>
                            <span className="hidden xl:inline text-[10px] font-normal">Excused</span>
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

        {/* Footer Submit Button */}
        {displayedStudents.length > 0 && (
          <div className="p-4 bg-dark-900/90 border-t border-purple-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Marked <span className="text-white font-bold">{stats.present}</span> Present,{' '}
              <span className="text-white font-bold">{stats.absent}</span> Absent out of{' '}
              <span className="text-white font-bold">{stats.total}</span> students in Batch {selectedBatch}.
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs shadow-glow-gold transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving Attendance...' : 'Save & Lock Attendance'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl border border-amber-400/40 shadow-glow-gold my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-amber-400" />
                <span>Add Student to Batch {selectedBatch}</span>
              </h2>
              <button 
                onClick={() => setShowAddStudentModal(false)}
                className="p-1 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickAddStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Student Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sahil Kumar"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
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
                    value={newStudentRollNo}
                    onChange={(e) => setNewStudentRollNo(e.target.value)}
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
                    placeholder={`e.g. GHR2025-${selectedBatch}-099`}
                    value={newStudentCollegeId}
                    onChange={(e) => setNewStudentCollegeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-amber-500/40 text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <p className="text-[10px] text-purple-200/60 -mt-2">
                Roll No and ISTU No are totally separate fields.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Assigned Batch</label>
                <input
                  type="text"
                  readOnly
                  value={`Batch ${selectedBatch}`}
                  className="w-full px-3 py-2 rounded-xl bg-dark-950 border border-purple-500/20 text-xs text-fuchsia-400 font-bold"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-3 py-2 rounded-xl bg-dark-800 text-xs text-slate-300 hover:bg-dark-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-dark-950 transition-colors"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
