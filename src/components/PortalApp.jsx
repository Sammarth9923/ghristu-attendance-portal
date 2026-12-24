'use client';
import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import AdminDashboard from './AdminDashboard';
import TeacherManagement from './TeacherManagement';
import AttendanceMarker from './AttendanceMarker';
import StudentManagement from './StudentManagement';
import AttendanceReports from './AttendanceReports';
import BatchOverview from './BatchOverview';
import DefaultersView from './DefaultersView';
import PreviousSessionsView from './PreviousSessionsView';
import LoginPortal from './LoginPortal';
import SqlDatabaseConsole from './SqlDatabaseConsole';
import GhristuLogo from './GhristuLogo';
import { api } from '../services/api';
import { Database, RefreshCw } from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [sqlToast, setSqlToast] = useState(null);

  // Auth state: null | { type: 'admin', user: {...} } | { type: 'teacher', teacher: {...} }
  const [authSession, setAuthSession] = useState(null);
  const [activeTab, setActiveTab] = useState('admin-dashboard');
  const [selectedReportBatch, setSelectedReportBatch] = useState(null);

  // Core Relational Data from SQLite
  const [batches, setBatches] = useState(['FA1', 'FA2', 'FA3', 'FA4', 'FA5', 'FA6', 'FA7']);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  // Toast notification helper
  const showSqlNotice = (msg, isSuccess = true) => {
    setSqlToast({ message: msg, isSuccess });
    setTimeout(() => {
      setSqlToast(null);
    }, 4000);
  };

  // Synchronize state from SQLite DB
  const refreshFromSql = async (silent = false) => {
    if (!silent) setSyncing(true);
    try {
      const data = await api.fetchState();
      if (data) {
        setBatches(data.batches || ['FA1', 'FA2', 'FA3', 'FA4', 'FA5', 'FA6', 'FA7']);
        setSubjects(data.subjects || []);
        setTeachers(data.teachers || []);
        setStudents(data.students || []);
        setAttendanceHistory(data.attendance || []);
      }
    } catch (err) {
      if (err.status === 401) {
        api.saveSession(null);
        setAuthSession(null);
        showSqlNotice('Session expired — please sign in again.', false);
      } else {
        console.error('Error refreshing from SQL database:', err);
      }
    } finally {
      if (!silent) setSyncing(false);
    }
  };

  // Load saved session & state on mount (never fetches protected data before login)
  useEffect(() => {
    async function init() {
      try {
        const saved = api.getSavedSession();
        if (saved?.token) {
          setAuthSession(saved);
          await refreshFromSql(true);
          if (saved.type === 'admin') {
            setActiveTab('admin-dashboard');
          } else {
            setActiveTab('mark-attendance');
          }
        }
      } catch (err) {
        console.error('Error initializing:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Handle Login Success from LoginPortal
  const handleLoginSuccess = async (session) => {
    setAuthSession(session);
    api.saveSession(session);
    showSqlNotice(`✅ Logged in as ${session.type === 'admin' ? session.user.username : session.teacher.name}`);
    if (session.type === 'admin') {
      setActiveTab('admin-dashboard');
    } else {
      setActiveTab('mark-attendance');
    }
    await refreshFromSql(true);
  };

  // Handle Logout
  const handleLogout = () => {
    setAuthSession(null);
    api.saveSession(null);
    showSqlNotice('Logged out of GHRISTU portal session');
  };

  // ==============================================================
  // MUTATION HANDLERS (AUTOMATICALLY COMMIT TO SQLITE DATABASE)
  // ==============================================================

  const handleAddTeacher = async (teacherData) => {
    try {
      setSyncing(true);
      await api.addTeacher(teacherData);
      await refreshFromSql(true);
      showSqlNotice(`💾 Committed new teacher "${teacherData.name}" directly to SQLite database (table: teachers)`);
    } catch (err) {
      alert('SQL Error: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdateTeacher = async (id, teacherData) => {
    try {
      setSyncing(true);
      const updated = await api.updateTeacher(id, teacherData);
      await refreshFromSql(true);
      if (authSession?.type === 'teacher' && authSession.teacher.id === id) {
        const newSession = { type: 'teacher', teacher: updated };
        setAuthSession(newSession);
        api.saveSession(newSession);
      }
      showSqlNotice(`💾 Updated teacher in SQLite database (table: teachers)`);
    } catch (err) {
      alert('SQL Error: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteTeacher = async (id) => {
    try {
      setSyncing(true);
      await api.deleteTeacher(id);
      await refreshFromSql(true);
      showSqlNotice(`🗑️ Deleted teacher from SQLite database`);
    } catch (err) {
      alert('SQL Error: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleAddStudent = async (studentData) => {
    try {
      setSyncing(true);
      const newS = await api.addStudent(studentData);
      await refreshFromSql(true);
      showSqlNotice(`💾 Auto-committed "${newS.name}" (Roll: ${newS.rollNo || '—'}, ISTU: ${newS.collegeId}) to SQLite`);
      return newS;
    } catch (err) {
      alert('SQL Error: ' + err.message);
      throw err;
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    try {
      setSyncing(true);
      await api.deleteStudent(id);
      await refreshFromSql(true);
      showSqlNotice(`🗑️ Removed student from SQLite database (table: students)`);
    } catch (err) {
      alert('SQL Error: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveAttendance = async (sessionData) => {
    try {
      setSyncing(true);
      const saved = await api.saveAttendance(sessionData);
      await refreshFromSql(true);
      showSqlNotice(`💾 Attendance for Batch ${sessionData.batch} auto-committed to SQLite tables!`);
      return saved;
    } catch (err) {
      alert('SQL Error: ' + err.message);
      throw err;
    } finally {
      setSyncing(false);
    }
  };

  const handleAddBatch = async (batchData) => {
    try {
      setSyncing(true);
      const created = await api.addBatch(batchData);
      await refreshFromSql(true);
      showSqlNotice(`💾 Added new Batch "${created.code}" directly to Turso SQLite database!`);
      return created;
    } catch (err) {
      throw err;
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteBatch = async (batchCode) => {
    try {
      setSyncing(true);
      await api.deleteBatch(batchCode);
      await refreshFromSql(true);
      showSqlNotice(`🗑️ Deleted empty Batch "${batchCode}" from database`);
    } catch (err) {
      alert('SQL Error: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleResetData = async () => {
    if (confirm('Reset entire SQL database (SQLite 3) to fresh relational seed data?')) {
      try {
        setSyncing(true);
        const fresh = await api.resetData();
        setBatches(fresh.batches);
        setSubjects(fresh.subjects);
        setTeachers(fresh.teachers);
        setStudents(fresh.students);
        setAttendanceHistory(fresh.attendance);
        showSqlNotice(`🔄 SQLite database re-seeded with fresh relational schema & records!`);
      } catch (err) {
        alert('SQL Error: ' + err.message);
      } finally {
        setSyncing(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 bg-raisoni-grid flex flex-col items-center justify-center space-y-5">
        <div className="relative">
          <div className="absolute inset-0 bg-[#5C0F8B]/60 rounded-2xl blur-2xl animate-pulse"></div>
          <GhristuLogo size={88} variant="full" className="relative px-4 py-2 rounded-2xl" />
        </div>
        <p className="text-xs font-medium text-amber-300 animate-pulse">
          Connecting to SQLite Relational Database Engine...
        </p>
      </div>
    );
  }

  // If user is not logged in, display the Separate Login Portal
  if (!authSession) {
    return (
      <LoginPortal
        teachers={teachers}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const currentRole = authSession.type;
  const currentAdmin = authSession.type === 'admin' ? authSession.user : null;
  const currentTeacher = authSession.type === 'teacher' ? authSession.teacher : null;

  return (
    <div className="min-h-screen flex flex-col bg-dark-950 bg-raisoni-grid text-slate-100 relative">

      {/* Live Floating SQL Auto-Commit Toast */}
      {sqlToast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl glass-panel border border-amber-500/50 shadow-glow-gold text-xs font-semibold text-white flex items-center space-x-2.5 animate-in slide-in-from-bottom-4 duration-200 max-w-md">
          <Database className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{sqlToast.message}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        currentRole={currentRole}
        currentAdmin={currentAdmin}
        currentTeacher={currentTeacher}
        batches={batches}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row">

        {/* Left Sidebar */}
        <div className="no-print">
          <Sidebar
            currentRole={currentRole}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            currentTeacher={currentTeacher}
            batches={batches}
          />
        </div>

        {/* Content Workspace */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto">

          {/* Active Session Status & Live SQL Sync Bar */}
          <div className="mb-6 p-3 rounded-2xl bg-gradient-to-r from-purple-950/60 via-dark-900/90 to-dark-850/80 border border-purple-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div className="flex items-center space-x-3 text-xs">
              <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] ${
                currentRole === 'admin'
                  ? currentAdmin?.role === 'supreme_admin'
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-600/70'
                    : 'bg-purple-950 text-fuchsia-200 border border-fuchsia-500/50'
                  : 'bg-amber-950/60 text-amber-300 border border-amber-500/50'
              }`}>
                {currentRole === 'admin'
                  ? currentAdmin?.role === 'supreme_admin'
                    ? 'SUPREME ADMIN SECTION'
                    : 'ADMIN SECTION'
                  : 'FACULTY SECTION'}
              </span>

              <span className="text-purple-200/70 hidden sm:inline">
                {currentRole === 'admin'
                  ? `Authenticated as ${currentAdmin?.username} (${currentAdmin?.roleTitle})`
                  : `Authenticated as ${currentTeacher?.name} • Batches: ${currentTeacher?.batches?.join(', ') || 'FA1'}`}
              </span>
            </div>

            {/* SQL Auto-Sync Status Badge */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-dark-950 border border-purple-500/30 text-[11px] font-mono text-amber-300">
                <span className={`w-2 h-2 rounded-full ${syncing ? 'bg-amber-400 animate-spin' : 'bg-emerald-400 animate-pulse'}`}></span>
                <span>{syncing ? 'Committing to SQLite...' : 'SQLite Auto-Sync Active'}</span>
              </div>

              <button
                onClick={() => refreshFromSql()}
                title="Refresh from SQLite database"
                className="p-1.5 rounded-lg bg-dark-800 hover:bg-dark-750 text-purple-200 hover:text-amber-300 border border-purple-500/30 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              </button>

              <button
                onClick={handleLogout}
                className="text-xs font-semibold px-3 py-1 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 text-rose-200 border border-rose-700/60 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>

          {/* ADMIN TABS */}
          {currentRole === 'admin' && activeTab === 'admin-dashboard' && (
            <AdminDashboard
              teachers={teachers}
              students={students}
              batches={batches}
              attendanceHistory={attendanceHistory}
              onNavigate={setActiveTab}
              onResetData={handleResetData}
            />
          )}

          {currentRole === 'admin' && activeTab === 'teacher-management' && (
            <TeacherManagement
              teachers={teachers}
              batches={batches}
              subjects={subjects}
              onAddTeacher={handleAddTeacher}
              onUpdateTeacher={handleUpdateTeacher}
              onDeleteTeacher={handleDeleteTeacher}
              onSwitchToTeacher={async (teacher) => {
                try {
                  const res = await fetch('/api/auth/switch-teacher', {
                    method: 'POST',
                    headers: api.getAuthHeaders(),
                    body: JSON.stringify({ teacherId: teacher.id })
                  });
                  const data = await res.json();
                  if (!res.ok || !data.token) throw new Error(data.error || 'Could not switch view');
                  const session = { type: 'teacher', token: data.token, teacher: data.teacher };
                  setAuthSession(session);
                  api.saveSession(session);
                  setActiveTab('mark-attendance');
                  showSqlNotice(`Switched to faculty ${teacher.name}`);
                } catch (err) {
                  alert('Auth Error: ' + err.message);
                }
              }}
            />
          )}

          {currentRole === 'admin' && activeTab === 'student-directory' && (
            <StudentManagement
              students={students}
              batches={batches}
              attendanceHistory={attendanceHistory}
              onAddStudent={handleAddStudent}
              onDeleteStudent={handleDeleteStudent}
              currentTeacher={currentTeacher}
            />
          )}

          {currentRole === 'admin' && activeTab === 'batch-overview' && (
            <BatchOverview
              batches={batches}
              students={students}
              teachers={teachers}
              attendanceHistory={attendanceHistory}
              onSelectBatch={(batchCode) => {
                setSelectedReportBatch(batchCode);
                setActiveTab('attendance-reports');
              }}
              onAddBatch={handleAddBatch}
              onDeleteBatch={handleDeleteBatch}
            />
          )}

          {currentRole === 'admin' && activeTab === 'defaulters' && (
            <DefaultersView
              students={students}
              attendanceHistory={attendanceHistory}
              batches={batches}
              onUpdateStudentAttendance={async (studentId, studentName, updates) => {
                try {
                  setSyncing(true);
                  await api.updateStudentAttendance(studentId, updates);
                  await refreshFromSql(true);
                  showSqlNotice(`✅ Updated attendance for "${studentName}" in Turso database!`);
                } catch (err) {
                  alert('Update Error: ' + err.message);
                } finally {
                  setSyncing(false);
                }
              }}
              onResetStudentAttendance={async (studentId, studentName) => {
                try {
                  setSyncing(true);
                  await api.resetStudentAttendance(studentId);
                  await refreshFromSql(true);
                  showSqlNotice(`🔄 Reset attendance for "${studentName}" (profile kept safe)!`);
                } catch (err) {
                  alert('Reset Error: ' + err.message);
                } finally {
                  setSyncing(false);
                }
              }}
              onResetAllAttendance={async () => {
                try {
                  setSyncing(true);
                  await api.resetAllAttendance();
                  await refreshFromSql(true);
                  showSqlNotice(`🔄 All attendance sessions & records reset (students & teachers kept safe)!`);
                } catch (err) {
                  alert('Reset Error: ' + err.message);
                } finally {
                  setSyncing(false);
                }
              }}
            />
          )}

          {currentRole === 'admin' && activeTab === 'sql-console' && (
            <SqlDatabaseConsole />
          )}

          {/* TEACHER TABS */}
          {currentRole === 'teacher' && activeTab === 'mark-attendance' && (
            <AttendanceMarker
              currentTeacher={currentTeacher}
              students={students}
              subjects={subjects}
              batches={batches}
              onSaveAttendance={handleSaveAttendance}
              onAddStudent={handleAddStudent}
            />
          )}

          {currentRole === 'teacher' && activeTab === 'my-students' && (
            <StudentManagement
              students={students}
              batches={batches}
              attendanceHistory={attendanceHistory}
              onAddStudent={handleAddStudent}
              onDeleteStudent={handleDeleteStudent}
              currentTeacher={currentTeacher}
            />
          )}

          {/* SHARED TABS */}
          {activeTab === 'attendance-reports' && (
            <AttendanceReports
              students={students}
              teachers={teachers}
              batches={batches}
              subjects={subjects}
              attendanceHistory={attendanceHistory}
              currentTeacher={currentTeacher}
              currentRole={currentRole}
              initialBatch={selectedReportBatch}
            />
          )}

          {activeTab === 'history' && (
            <PreviousSessionsView
              attendanceHistory={attendanceHistory}
              students={students}
              currentRole={currentRole}
              currentTeacher={currentTeacher}
            />
          )}

          {/* Subtle Portal Footer */}
          <footer className="mt-10 pt-4 border-t border-purple-500/15 text-center text-[11px] text-purple-300/45 no-print">
            G H Raisoni International Skill Tech University, Pune • “A Vision Beyond” • Attendance Management System
          </footer>
        </main>
      </div>
    </div>
  );
}
