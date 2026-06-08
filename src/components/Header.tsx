import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogOut, LayoutDashboard } from 'lucide-react';

export const Header: React.FC = () => {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!profile) return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/dashboard" className="flex items-center space-x-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">SafeGate</span>
            <span className="ml-1 text-xs font-semibold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">LITE</span>
          </div>
        </Link>

        {/* User Actions */}
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex flex-col items-end text-right">
            <span className="text-sm font-medium text-slate-800">{profile.email}</span>
            <span className="text-xs text-slate-500 capitalize">{profile.role} Portal</span>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <LayoutDashboard className="mr-2 h-4 w-4 text-slate-500" />
            Dashboard
          </Link>

          <button
            onClick={handleLogout}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-rose-50 px-3 text-sm font-medium text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors border border-rose-100"
            title="Log out"
          >
            <LogOut className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
