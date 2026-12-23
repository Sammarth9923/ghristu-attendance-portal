'use client';
import React from 'react';
import { 
  ShieldCheck, 
  GraduationCap, 
  UserCheck, 
  X, 
  Check, 
  ArrowRight,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';

export default function RoleSwitcherModal({ 
  isOpen, 
  onClose, 
  currentRole, 
  currentTeacher, 
  teachers, 
  onSelectRole 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl glass-panel p-6 rounded-3xl border border-amber-400/30 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-purple-500/20">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-extrabold text-white">Switch Active Portal Role</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 border border-amber-500/40 text-amber-400 uppercase">
                Separated Sections
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Select whether you want to manage faculty as Administrator or mark attendance as a Teacher.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-dark-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto py-4 space-y-5 pr-1">

          {/* Section 1: Administrator Role */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-400 mb-2 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Administrative Section</span>
            </p>

            <button
              onClick={() => {
                onSelectRole('admin');
                onClose();
              }}
              className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start justify-between ${
                currentRole === 'admin'
                  ? 'bg-purple-950/40 border-purple-500/80 shadow-glow-purple'
                  : 'bg-dark-900/60 border-purple-500/20 hover:border-purple-500/30 hover:bg-dark-850'
              }`}
            >
              <div className="flex items-start space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-600/60 flex items-center justify-center text-fuchsia-400 shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-white text-sm">College Administrator (Dean / HOD)</h3>
                    {currentRole === 'admin' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-600 text-white">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage all teachers, assign multiple subjects and batches (FA1 to FA7), view college attendance reports and 75% defaulter metrics.
                  </p>
                </div>
              </div>

              {currentRole === 'admin' ? (
                <div className="w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
              ) : (
                <div className="text-slate-500 hover:text-white">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </button>
          </div>

          {/* Section 2: Teacher Roles */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>Teacher Section ({teachers.length} Faculty Members)</span>
              </p>
              <span className="text-[11px] text-slate-500">Each teaches 1+ subjects & batches</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {teachers.map((teacher) => {
                const isSelected = currentRole === 'teacher' && currentTeacher?.id === teacher.id;

                return (
                  <button
                    key={teacher.id}
                    onClick={() => {
                      onSelectRole('teacher', teacher);
                      onClose();
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-400/80 shadow-glow-gold'
                        : 'bg-dark-900/60 border-purple-500/20 hover:border-purple-500/30 hover:bg-dark-850'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{teacher.avatar || '👨‍🏫'}</span>
                          <div>
                            <h4 className="font-bold text-white text-xs">{teacher.name}</h4>
                            <p className="text-[10px] text-slate-400">{teacher.employeeId}</p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-amber-500 text-dark-950 flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      {/* Subjects */}
                      <div className="mt-2 text-[10px] text-slate-400">
                        <div className="flex items-center space-x-1 text-amber-400 font-semibold mb-1">
                          <BookOpen className="w-3 h-3" />
                          <span>{teacher.subjects?.length || 0} Subject(s):</span>
                        </div>
                        <p className="truncate text-slate-300">
                          {teacher.subjects?.join(', ') || 'General'}
                        </p>
                      </div>

                      {/* Batches */}
                      <div className="mt-2 text-[10px] text-slate-400">
                        <div className="flex items-center space-x-1 text-fuchsia-400 font-semibold mb-1">
                          <Layers className="w-3 h-3" />
                          <span>Batches:</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {teacher.batches?.map(b => (
                            <span key={b} className="px-1.5 py-0.2 rounded bg-purple-950/80 border border-purple-600/60 text-fuchsia-200 font-mono">
                              {b}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-purple-500/20 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Take Attendance</span>
                      <span className="text-amber-400 font-medium flex items-center gap-0.5">
                        Select <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-purple-500/20 flex items-center justify-between text-xs text-slate-400">
          <span>Active mode persists across sessions.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-dark-800 hover:bg-dark-750 text-slate-200 font-semibold"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
