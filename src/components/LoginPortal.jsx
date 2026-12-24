'use client';
import React, { useState } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import GhristuLogo from './GhristuLogo';

export default function LoginPortal({ onLoginSuccess, teachers }) {
  // Portal Tab: 'admin' | 'teacher'
  const [activePortal, setActivePortal] = useState('admin');

  // Admin form state (no pre-filled credentials exposed)
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  // Teacher form state
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showTeacherPass, setShowTeacherPass] = useState(false);
  const [teacherError, setTeacherError] = useState('');
  const [teacherLoading, setTeacherLoading] = useState(false);

  // Submit Admin Login against backend SQLite database
  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);

    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: adminUsername.trim(),
          password: adminPassword.trim()
        })
      });
      const data = await res.json();

      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Invalid Admin Username or Password. Please check your credentials.');
      }

      onLoginSuccess({
        type: 'admin',
        token: data.token,
        user: data.user
      });
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setAdminLoading(false);
    }
  };

  // Submit Teacher Login against backend SQLite database
  const handleTeacherSubmit = async (e) => {
    e.preventDefault();
    setTeacherError('');
    setTeacherLoading(true);

    try {
      const res = await fetch('/api/auth/teacher-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: teacherUsername.trim(),
          password: teacherPassword.trim()
        })
      });
      const data = await res.json();

      if (!res.ok || !data.teacher) {
        throw new Error(data.error || 'Invalid Teacher Username/Email or Password. Please verify your credentials.');
      }

      onLoginSuccess({
        type: 'teacher',
        token: data.token,
        teacher: data.teacher
      });
    } catch (err) {
      setTeacherError(err.message);
    } finally {
      setTeacherLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 bg-raisoni-grid flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Top Signature Raisoni Brand Ribbon */}
      <div className="fixed top-0 left-0 right-0 h-1.5 raisoni-ribbon z-30 shadow-glow-purple"></div>

      {/* Royal Purple, Magenta & Gold Ambient Orbs */}
      <div className="absolute -top-24 left-1/4 w-[28rem] h-[28rem] bg-purple-700/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[26rem] h-[26rem] bg-fuchsia-700/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container */}
      <div className="w-full max-w-xl z-10 space-y-6 my-8">

        {/* Official University Identity Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center relative">
            <div className="absolute inset-0 bg-[#5C0F8B]/60 rounded-2xl blur-2xl scale-110 pointer-events-none"></div>
            <GhristuLogo size={108} variant="full" className="relative shadow-2xl border-[#C49A6C]/50 px-4 py-2 rounded-2xl" />
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-[#C49A6C]/45 text-amber-200 text-[10px] font-bold tracking-[0.2em] uppercase">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Raisoni Education • A Vision Beyond</span>
            </div>

            <p className="text-xs text-purple-200/75 max-w-md mx-auto">
              Smart Attendance & Academic Portal • <span className="text-amber-300 font-semibold">All Active University Batches</span>
            </p>
          </div>
        </div>

        {/* Separate Portal Selectors */}
        <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-dark-900/90 border border-purple-500/25 shadow-lg">

          {/* Admin Tab */}
          <button
            type="button"
            onClick={() => {
              setActivePortal('admin');
              setAdminError('');
            }}
            className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
              activePortal === 'admin'
                ? 'bg-gradient-to-r from-purple-700 to-fuchsia-700 text-white shadow-glow-purple border border-fuchsia-400/30'
                : 'text-purple-200/60 hover:text-white hover:bg-dark-850'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Administrator Login</span>
          </button>

          {/* Teacher Tab */}
          <button
            type="button"
            onClick={() => {
              setActivePortal('teacher');
              setTeacherError('');
            }}
            className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
              activePortal === 'teacher'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-dark-950 shadow-glow-gold border border-amber-300/50'
                : 'text-purple-200/60 hover:text-white hover:bg-dark-850'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Faculty / Teacher Login</span>
          </button>
        </div>

        {/* ========================================================= */}
        {/* SECTION 1: SEPARATE ADMIN LOGIN FORM                      */}
        {/* ========================================================= */}
        {activePortal === 'admin' && (
          <div className="glass-panel rounded-3xl border border-purple-500/40 shadow-glow-purple overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="h-1 bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-400"></div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-purple-500/20">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-600/60 flex items-center justify-center text-fuchsia-300">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">University Admin Portal</h2>
                    <p className="text-[11px] text-purple-200/60">Restricted to GHRISTU Authorized Administrators</p>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-950 border border-fuchsia-500/40 text-fuchsia-200 whitespace-nowrap shrink-0">
                  ADMIN ACCESS
                </span>
              </div>

              {/* Error Banner */}
              {adminError && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{adminError}</span>
                </div>
              )}

              <form onSubmit={handleAdminSubmit} className="space-y-4">
                {/* Username Input */}
                <div>
                  <label className="block text-xs font-semibold text-purple-100 mb-1.5 flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>Admin Username</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Enter Admin Username"
                    className="w-full px-4 py-3 rounded-xl bg-dark-950/90 border border-purple-500/30 text-xs text-white placeholder-purple-300/30 focus:outline-none focus:border-fuchsia-400 font-mono transition-colors"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-xs font-semibold text-purple-100 mb-1.5 flex items-center space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>Admin Password</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showAdminPass ? 'text' : 'password'}
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Enter Password"
                      className="w-full pl-4 pr-10 py-3 rounded-xl bg-dark-950/90 border border-purple-500/30 text-xs text-white placeholder-purple-300/30 focus:outline-none focus:border-fuchsia-400 font-mono transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass(!showAdminPass)}
                      className="absolute right-3 top-3 text-purple-300/60 hover:text-white"
                    >
                      {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={adminLoading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-700 hover:from-purple-500 hover:via-fuchsia-500 hover:to-purple-600 text-white font-bold text-xs shadow-glow-purple transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{adminLoading ? 'Authenticating...' : 'Sign In to Admin Portal'}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 2: SEPARATE TEACHER LOGIN FORM                    */}
        {/* ========================================================= */}
        {activePortal === 'teacher' && (
          <div className="glass-panel rounded-3xl border border-amber-500/40 shadow-glow-gold overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="h-1 bg-gradient-to-r from-amber-400 via-yellow-500 to-purple-600"></div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-500/50 flex items-center justify-center text-amber-400">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Faculty & Teacher Portal</h2>
                    <p className="text-[11px] text-purple-200/60">Roll-call & student registry for all assigned batches</p>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 whitespace-nowrap shrink-0">
                  FACULTY ACCESS
                </span>
              </div>

              {/* Error Banner */}
              {teacherError && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{teacherError}</span>
                </div>
              )}

              <form onSubmit={handleTeacherSubmit} className="space-y-4">
                {/* Teacher Username or Email */}
                <div>
                  <label className="block text-xs font-semibold text-purple-100 mb-1.5 flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Faculty Username or Email</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={teacherUsername}
                    onChange={(e) => setTeacherUsername(e.target.value)}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Enter Faculty Username or Email"
                    className="w-full px-4 py-3 rounded-xl bg-dark-950/90 border border-amber-500/30 text-xs text-white placeholder-purple-300/30 focus:outline-none focus:border-amber-400 font-mono transition-colors"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-purple-100 mb-1.5 flex items-center space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Faculty Password</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showTeacherPass ? 'text' : 'password'}
                      required
                      value={teacherPassword}
                      onChange={(e) => setTeacherPassword(e.target.value)}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Enter Faculty Password"
                      className="w-full pl-4 pr-10 py-3 rounded-xl bg-dark-950/90 border border-amber-500/30 text-xs text-white placeholder-purple-300/30 focus:outline-none focus:border-amber-400 font-mono transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowTeacherPass(!showTeacherPass)}
                      className="absolute right-3 top-3 text-purple-300/60 hover:text-white"
                    >
                      {showTeacherPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={teacherLoading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-300 hover:to-amber-400 text-dark-950 font-extrabold text-xs shadow-glow-gold transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{teacherLoading ? 'Logging In...' : 'Sign In to Faculty Portal'}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Institutional Footer */}
        <p className="text-center text-[11px] text-purple-300/50">
          © {new Date().getFullYear()} G H Raisoni International Skill Tech University, Pune • Powered by SQLite 3
        </p>
      </div>
    </div>
  );
}
