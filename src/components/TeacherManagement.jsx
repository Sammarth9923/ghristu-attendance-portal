'use client';
import React, { useState } from 'react';
import { 
  UserPlus, 
  Trash2, 
  Edit3, 
  BookOpen, 
  Layers, 
  Check, 
  X, 
  LogIn, 
  Briefcase, 
  Mail, 
  Phone,
  Sparkles,
  ShieldCheck,
  KeyRound,
  Lock,
  UserCheck
} from 'lucide-react';

export default function TeacherManagement({ 
  teachers, 
  batches, 
  subjects, 
  onAddTeacher, 
  onUpdateTeacher, 
  onDeleteTeacher,
  onSwitchToTeacher
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('teacher@123');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [department, setDepartment] = useState('Computer Engineering');
  const [phone, setPhone] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState([subjects[0] || 'Database Management Systems (DBMS)']);
  const [selectedBatches, setSelectedBatches] = useState(['FA1', 'FA2']);

  const toggleSubject = (sub) => {
    if (selectedSubjects.includes(sub)) {
      if (selectedSubjects.length === 1) return; // Keep at least one
      setSelectedSubjects(selectedSubjects.filter(s => s !== sub));
    } else {
      setSelectedSubjects([...selectedSubjects, sub]);
    }
  };

  const toggleBatch = (b) => {
    if (selectedBatches.includes(b)) {
      if (selectedBatches.length === 1) return; // Keep at least one
      setSelectedBatches(selectedBatches.filter(item => item !== b));
    } else {
      setSelectedBatches([...selectedBatches, b]);
    }
  };

  const resetForm = () => {
    setName('');
    setUsername('');
    setPassword('teacher@123');
    setEmail('');
    setEmployeeId('');
    setDepartment('Computer Engineering');
    setPhone('');
    setSelectedSubjects([subjects[0] || 'Database Management Systems (DBMS)']);
    setSelectedBatches(['FA1', 'FA2']);
    setEditingTeacher(null);
  };

  const openEdit = (teacher) => {
    setEditingTeacher(teacher);
    setName(teacher.name);
    setUsername(teacher.username || '');
    setPassword('');
    setEmail(teacher.email);
    setEmployeeId(teacher.employeeId);
    setDepartment(teacher.department);
    setPhone(teacher.phone);
    setSelectedSubjects(teacher.subjects || []);
    setSelectedBatches(teacher.batches || []);
    setShowAddModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const teacherData = {
      name: name.trim(),
      username: username.trim() || name.trim().toLowerCase().split(' ')[0] + '1',
      email: email.trim(),
      employeeId: employeeId.trim() || `FAC-${Math.floor(1000 + Math.random() * 9000)}`,
      department,
      phone: phone.trim() || '+91 98000 00000',
      subjects: selectedSubjects,
      batches: selectedBatches
    };
    if (password.trim()) {
      teacherData.password = password.trim();
    } else if (!editingTeacher) {
      teacherData.password = 'teacher@123';
    }

    if (editingTeacher) {
      await onUpdateTeacher(editingTeacher.id, teacherData);
    } else {
      await onAddTeacher(teacherData);
    }

    setShowAddModal(false);
    resetForm();
  };

  return (
    <div className="space-y-6">

      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Faculty Management (Admin Section)</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-950 border border-purple-600/60 text-fuchsia-200">
              {teachers.length} Active Faculty
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Add teachers, set their login credentials, and assign one or more subjects and batches (<span className="text-amber-400 font-semibold">{batches.length} Active Batches</span>).
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold text-xs shadow-glow-purple transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Teacher</span>
        </button>
      </div>

      {/* Teachers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachers.map((teacher) => (
          <div 
            key={teacher.id}
            className="glass-panel p-5 rounded-2xl border border-purple-500/20 hover:border-purple-500/30 transition-all group"
          >
            {/* Teacher Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-dark-800 border border-purple-500/30 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                  {teacher.avatar || '👨‍🏫'}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm group-hover:text-amber-300 transition-colors">
                    {teacher.name}
                  </h3>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                    <span className="font-mono text-amber-400">{teacher.employeeId}</span>
                    <span>•</span>
                    <span>{teacher.department}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => onSwitchToTeacher(teacher)}
                  className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center space-x-1 transition-colors"
                  title="Switch to this teacher's view"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="text-[10px]">Switch</span>
                </button>
                <button
                  onClick={() => openEdit(teacher)}
                  className="p-1.5 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-slate-200 transition-colors"
                  title="Edit Teacher"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete ${teacher.name}?`)) {
                      onDeleteTeacher(teacher.id);
                    }
                  }}
                  className="p-1.5 rounded-lg hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 transition-colors"
                  title="Delete Teacher"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Login Credentials Box */}
            <div className="mt-3 p-2.5 rounded-xl bg-dark-900/90 border border-amber-900/40 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center space-x-2 text-slate-300">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span>User: <strong className="text-amber-300">{teacher.username || teacher.email.split('@')[0]}</strong></span>
              </div>
              <div className="flex items-center space-x-1 text-slate-400 text-[11px]">
                <Lock className="w-3 h-3 text-slate-500" />
                <span>Pass: <span className="text-emerald-300">•••••••• (encrypted)</span></span>
              </div>
            </div>

            {/* Contact Details */}
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-400">
              <div className="flex items-center space-x-1.5 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span className="truncate">{teacher.email}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>{teacher.phone}</span>
              </div>
            </div>

            {/* Subjects Taught */}
            <div className="mt-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center space-x-1">
                <BookOpen className="w-3 h-3 text-amber-400" />
                <span>Assigned Subjects ({teacher.subjects?.length || 0})</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {teacher.subjects?.map((sub) => (
                  <span 
                    key={sub}
                    className="px-2 py-0.5 rounded-md bg-dark-900 border border-purple-500/30 text-[11px] text-amber-300 font-medium"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>

            {/* Batches Taught */}
            <div className="mt-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center space-x-1">
                <Layers className="w-3 h-3 text-fuchsia-400" />
                <span>Assigned Batches ({teacher.batches?.length || 0})</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {teacher.batches?.map((b) => (
                  <span 
                    key={b}
                    className="px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-600/60 text-[11px] font-bold text-fuchsia-200 font-mono"
                  >
                    Batch {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Teacher Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-xl glass-panel p-6 rounded-2xl border border-purple-500/40 shadow-glow-purple my-auto max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-fuchsia-400" />
                <span>{editingTeacher ? 'Edit Teacher Profile' : 'Add New Faculty Member'}</span>
              </h2>
              <button 
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="p-1 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Teacher Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ramesh Gupta"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editingTeacher && !username) {
                        setUsername(e.target.value.toLowerCase().split(' ')[0] + '1');
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="ramesh.gupta@ghristu.edu.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Login Credentials Setting */}
              <div className="p-3 rounded-xl bg-dark-900/90 border border-amber-500/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-amber-300 mb-1 flex items-center space-x-1">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Login Username *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ramesh1"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-950 border border-purple-500/30 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-300 mb-1 flex items-center space-x-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{editingTeacher ? 'New Password (optional)' : 'Login Password *'}</span>
                  </label>
                  <input
                    type="password"
                    required={!editingTeacher}
                    placeholder={editingTeacher ? 'Leave blank to keep current' : 'e.g. ramesh@123'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-950 border border-purple-500/30 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Employee / Faculty ID</label>
                  <input
                    type="text"
                    placeholder="FAC-8810"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-[34px] px-3 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Computer Engineering">Computer Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Cloud & Network Systems">Cloud & Network Systems</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98000 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-900 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Multi-Subject Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Assigned Subjects (Can select one or more) *</span>
                  <span className="text-[10px] text-amber-400 font-semibold">{selectedSubjects.length} selected</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 rounded-xl bg-dark-900/80 border border-purple-500/20">
                  {subjects.map((sub) => {
                    const isChecked = selectedSubjects.includes(sub);
                    return (
                      <button
                        type="button"
                        key={sub}
                        onClick={() => toggleSubject(sub)}
                        className={`text-left p-2 rounded-lg text-xs font-medium transition-all flex items-start space-x-2 border ${
                          isChecked
                            ? 'bg-amber-950/80 border-amber-500/60 text-amber-200'
                            : 'bg-dark-850 border-purple-500/20 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                          isChecked ? 'bg-amber-500 border-amber-400 text-dark-950' : 'border-slate-600'
                        }`}>
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="leading-tight text-[11px]">{sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Batch Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Assigned Batches (Select one or more from {batches.length} active batches) *</span>
                  <span className="text-[10px] text-fuchsia-400 font-semibold">{selectedBatches.length} selected</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {batches.map((b) => {
                    const isChecked = selectedBatches.includes(b);
                    return (
                      <button
                        type="button"
                        key={b}
                        onClick={() => toggleBatch(b)}
                        className={`min-w-[52px] px-3 py-2 rounded-xl text-xs font-bold font-mono transition-all border ${
                          isChecked
                            ? 'bg-purple-600 border-purple-400 text-white shadow-glow-purple scale-105'
                            : 'bg-dark-850 border-purple-500/20 text-slate-400 hover:border-purple-500/30'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-purple-500/20">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 rounded-xl bg-dark-800 text-xs text-slate-300 hover:bg-dark-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 font-bold text-xs text-white shadow-glow-purple"
                >
                  {editingTeacher ? 'Update Teacher' : 'Create Teacher Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
